<!--
	Dot-matrix circuit board that grows as you scroll (in the style of the reference video):
	  1. a small chip outline appears in the middle of a dot grid
	  2. circuit traces grow outward from it, turning at 45° and branching, until they reach the edges
	  3. the grid fills up with dots
	  4. it all dissolves into scattered pixels near the end of the page

	`progress` (0 → 1) comes from the page's scroll position. The layout of the traces is generated
	once per screen size (seeded, so it is the same every time) and only redrawn when progress
	changes, so it costs nothing while you are not scrolling.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		progress: number;
		/** Dot colour, as "r g b". */
		color?: string;
	}

	let { progress, color = '59 123 240' }: Props = $props();

	let canvas: HTMLCanvasElement;
	/** Draws the current progress; set once the canvas is ready. */
	let draw: ((p: number) => void) | undefined;

	// Redraw when the scroll progress or the colour (theme) changes. Read both first, so they are
	// tracked even before the canvas is ready.
	$effect(() => {
		const p = progress;
		void color;
		draw?.(p);
	});

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const CELL = 16; // grid pitch in CSS px
		let cols = 0;
		let rows = 0;
		let dpr = 1;
		/** Moment (0–1) at which each cell lights up as part of a trace; 2 = never. */
		let traceAt = new Float32Array(0);
		/** Moment at which each remaining cell fills in, and at which each cell dissolves. */
		let fillAt = new Float32Array(0);
		let fadeAt = new Float32Array(0);
		let chip: [number, number, number, number] = [0, 0, 0, 0];

		// Small seeded random generator, so the pattern is stable
		let seed = 7;
		const rand = () => {
			seed = (seed * 16807) % 2147483647;
			return (seed - 1) / 2147483646;
		};

		const DIRS = [
			[1, 0],
			[1, 1],
			[0, 1],
			[-1, 1],
			[-1, 0],
			[-1, -1],
			[0, -1],
			[1, -1]
		];

		function build() {
			const w = canvas.clientWidth;
			const h = canvas.clientHeight;
			dpr = Math.min(devicePixelRatio || 1, 2);
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
			cols = Math.ceil(w / CELL);
			rows = Math.ceil(h / CELL);
			const n = cols * rows;
			traceAt = new Float32Array(n).fill(2);
			fillAt = new Float32Array(n);
			fadeAt = new Float32Array(n);
			seed = 7;

			// Chip in the middle: a square outline
			const size = 6;
			const cx = Math.floor(cols / 2);
			const cy = Math.floor(rows / 2);
			chip = [cx - size / 2, cy - size / 2, cx + size / 2, cy + size / 2];

			const maxSteps = Math.max(cols, rows);
			type Walker = { x: number; y: number; dir: number; t: number; life: number };
			const walkers: Walker[] = [];
			// Traces leave the chip from every side
			for (let i = chip[0]; i <= chip[2]; i += 1) {
				walkers.push({ x: i, y: chip[1] - 1, dir: 6, t: 0, life: maxSteps });
				walkers.push({ x: i, y: chip[3] + 1, dir: 2, t: 0, life: maxSteps });
			}
			for (let j = chip[1]; j <= chip[3]; j += 1) {
				walkers.push({ x: chip[0] - 1, y: j, dir: 4, t: 0, life: maxSteps });
				walkers.push({ x: chip[2] + 1, y: j, dir: 0, t: 0, life: maxSteps });
			}

			const speed = 1 / (maxSteps * 0.9); // progress per step
			let guard = 0;
			while (walkers.length && guard++ < 200000) {
				const wk = walkers.pop()!;
				for (let s = 0; s < wk.life; s++) {
					if (wk.x < 0 || wk.y < 0 || wk.x >= cols || wk.y >= rows) break;
					const i = wk.y * cols + wk.x;
					if (traceAt[i] <= 1 && s > 0) break; // ran into another trace
					traceAt[i] = Math.min(traceAt[i], wk.t);
					// Occasionally turn 45°, or branch off
					const r = rand();
					if (r < 0.12) wk.dir = (wk.dir + (rand() < 0.5 ? 1 : 7)) % 8;
					else if (r < 0.16 && walkers.length < 400)
						walkers.push({
							x: wk.x,
							y: wk.y,
							dir: (wk.dir + (rand() < 0.5 ? 1 : 7)) % 8,
							t: wk.t,
							life: Math.floor(wk.life * 0.6)
						});
					// Gaps between traces: some just stop
					if (rand() < 0.012) break;
					wk.x += DIRS[wk.dir][0];
					wk.y += DIRS[wk.dir][1];
					wk.t += speed * (0.8 + rand() * 0.4);
				}
			}

			// Stretch the trace timings so the longest trace reaches its end exactly at grow = 1
			// (otherwise the traces finish early and the picture stands still for a while)
			let maxT = 0;
			for (let i = 0; i < n; i++) if (traceAt[i] <= 1 && traceAt[i] > maxT) maxT = traceAt[i];
			if (maxT > 0) for (let i = 0; i < n; i++) if (traceAt[i] <= 1) traceAt[i] /= maxT;

			// Then the grid fills in, spreading out from the chip, and finally everything dissolves.
			// The stages overlap so something is always changing while you scroll.
			const reach = Math.hypot(cols / 2, rows / 2);
			for (let y = 0; y < rows; y++)
				for (let x = 0; x < cols; x++) {
					const i = y * cols + x;
					const dist = Math.hypot(x - cx, y - cy) / reach;
					// Faint fill starts right after the traces leave the chip, so the About section moves too
					fillAt[i] = 0.1 + dist * 0.62 + rand() * 0.12;
					fadeAt[i] = 0.78 + rand() * 0.22;
				}
		}

		/** What each cell currently shows on the canvas: 0 nothing, 1 fill dot, 2 trace dot. */
		let shown = new Uint8Array(0);
		let shownColor = '';

		// Only the dots that change are repainted, so a scroll step costs a few dozen dots instead
		// of redrawing the whole grid
		function render(p: number) {
			const c = ctx!;
			c.setTransform(dpr, 0, 0, dpr, 0, 0);
			const n = cols * rows;
			if (shown.length !== n || shownColor !== color) {
				// New size or colour: start from an empty canvas
				shown = new Uint8Array(n);
				shownColor = color;
				c.clearRect(0, 0, cols * CELL, rows * CELL);
			}

			// Traces grow during the first half of the page
			const grow = Math.min(1, p / 0.5);
			const fills = new Path2D();
			const traces = new Path2D();
			for (let y = 0; y < rows; y++) {
				for (let x = 0; x < cols; x++) {
					const i = y * cols + x;
					let state = 0;
					if (p > 0) {
						const onChip =
							x >= chip[0] &&
							x <= chip[2] &&
							y >= chip[1] &&
							y <= chip[3] &&
							(x === chip[0] || x === chip[2] || y === chip[1] || y === chip[3]);
						if (onChip || traceAt[i] <= grow) state = 2;
						else if (fillAt[i] <= p) state = 1;
						// Dissolve: dots blink out, leaving scattered pixels
						if (state && fadeAt[i] <= p && (i * 2654435761) % 5 !== 0) state = 0;
					}
					if (state === shown[i]) continue;
					shown[i] = state;
					c.clearRect(x * CELL, y * CELL, CELL, CELL);
					if (!state) continue;
					const px = x * CELL + CELL / 2;
					const py = y * CELL + CELL / 2;
					// The chip and traces in full strength, the filled-in grid softer behind them
					const r = CELL * (state === 2 ? 0.2 : 0.15);
					const path = state === 2 ? traces : fills;
					path.moveTo(px + r, py);
					path.arc(px, py, r, 0, Math.PI * 2);
				}
			}
			c.fillStyle = `rgb(${color})`;
			c.globalAlpha = 0.5;
			c.fill(fills);
			c.globalAlpha = 1;
			c.fill(traces);
		}

		build();
		let frame = 0;
		let pending = 0;
		draw = (p) => {
			pending = p;
			if (!frame)
				frame = requestAnimationFrame(() => {
					frame = 0;
					render(pending);
				});
		};
		draw(progress);

		let timer = 0;
		const ro = new ResizeObserver(() => {
			clearTimeout(timer);
			timer = window.setTimeout(() => {
				build();
				shown = new Uint8Array(0);
				draw?.(pending);
			}, 150);
		});
		ro.observe(canvas);

		return () => {
			draw = undefined;
			cancelAnimationFrame(frame);
			clearTimeout(timer);
			ro.disconnect();
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
