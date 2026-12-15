<!--
	Falling columns of code: mostly binary, mixed with hexadecimal and random letters.
	Characters keep changing as they fall. Near columns are bigger, brighter and faster.

	Performance: every glyph is drawn once into a sprite sheet (with its glow baked in) and then
	copied with drawImage, which is far cheaper than drawing text with shadows every frame.
	Phones and low-power devices get fewer columns, a lower resolution and 30 frames per second.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		/** Extra speed (0–1), e.g. while the camera pushes in. */
		boost?: number;
		/** Main colour of the trails, as "r g b". */
		color?: string;
		/** Colour of the bright leading character. */
		head?: string;
		/** Stop drawing (e.g. while something covers it). */
		paused?: boolean;
	}

	let { boost = 0, color = '91 147 247', head = '#ebf3ff', paused = false }: Props = $props();

	let canvas: HTMLCanvasElement;
	/** Redraws the glyph sprites; set once the canvas is ready. */
	let recolor: (() => void) | undefined;

	// Rebuild the sprites when the colours change (light/dark toggle)
	$effect(() => {
		void color;
		void head;
		recolor?.();
	});

	const BINARY = '01';
	const HEX = '0123456789ABCDEF';
	const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
	const GLYPHS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
	const INDEX: Record<string, number> = Object.fromEntries([...GLYPHS].map((c, i) => [c, i]));

	/** Glyph index: 65% binary, 25% hexadecimal, 10% letters */
	function randomGlyph() {
		const r = Math.random();
		const set = r < 0.65 ? BINARY : r < 0.9 ? HEX : LETTERS;
		return INDEX[set[Math.floor(Math.random() * set.length)]];
	}

	/** Three depth layers: far, middle, near */
	const LAYERS = [
		{ depth: 0.1, size: 12, gap: 13 },
		{ depth: 0.5, size: 18, gap: 22 },
		{ depth: 1, size: 26, gap: 40 }
	];

	interface Sheet {
		image: HTMLCanvasElement;
		cell: number; // cell width/height in device pixels
		pad: number; // glow padding in CSS pixels
	}

	interface Column {
		x: number;
		layer: number;
		speed: number; // rows per second
		head: number; // row of the leading character
		length: number; // trail length in rows
		glyphs: Uint8Array;
	}

	onMount(() => {
		const ctx = canvas.getContext('2d', { alpha: true });
		if (!ctx) return;

		const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const lite = document.documentElement.dataset.perf === 'lite';

		let width = 0;
		let height = 0;
		let dpr = 1;
		let sheets: Sheet[] = [];
		let columns: Column[] = [];

		/** Row 0: trail glyphs in the accent colour. Row 1: bright leading glyphs with a glow. */
		function buildSheet(size: number): Sheet {
			const pad = Math.ceil(size * 0.45);
			const cellCss = size + pad * 2;
			const cell = Math.ceil(cellCss * dpr);
			const image = document.createElement('canvas');
			image.width = cell * GLYPHS.length;
			image.height = cell * 2;
			const g = image.getContext('2d')!;
			g.scale(dpr, dpr);
			g.font = `600 ${size}px "JetBrains Mono", Consolas, ui-monospace, monospace`;
			g.textAlign = 'center';
			g.textBaseline = 'middle';
			for (let i = 0; i < GLYPHS.length; i++) {
				const cx = (i * cell) / dpr + cellCss / 2;
				g.fillStyle = `rgb(${color})`;
				g.fillText(GLYPHS[i], cx, cellCss / 2);
				g.shadowColor = `rgb(${color})`;
				g.shadowBlur = size * 0.5;
				g.fillStyle = head;
				g.fillText(GLYPHS[i], cx, cell / dpr + cellCss / 2);
				g.shadowBlur = 0;
			}
			return { image, cell, pad };
		}

		function newColumn(x: number, layer: number, scatter: boolean): Column {
			const { depth, size } = LAYERS[layer];
			const rows = Math.ceil(height / size) + 2;
			const length = Math.round(10 + Math.random() * 26);
			return {
				x,
				layer,
				speed: 6 + depth * 14 + Math.random() * 6,
				head: scatter ? Math.random() * (rows + length) : -Math.random() * rows * 0.6,
				length,
				glyphs: Uint8Array.from({ length: rows }, randomGlyph)
			};
		}

		function setup() {
			// Drawn at (at most) 1.25× resolution: the code is soft and faded anyway, and a full-screen
			// canvas at 2× means uploading four times the pixels every frame while scrolling
			dpr = Math.min(devicePixelRatio || 1, lite ? 1 : 1.25);
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
			sheets = LAYERS.map((l) => buildSheet(l.size));

			// Fewer columns on phones and slow devices
			const density = lite ? 0.55 : width < 768 ? 0.75 : 0.9;
			columns = [];
			LAYERS.forEach(({ gap }, layer) => {
				for (let x = Math.random() * gap; x < width; x += gap * (0.8 + Math.random() * 0.5)) {
					if (Math.random() < density) columns.push(newColumn(x, layer, true));
				}
			});
			columns.sort((a, b) => a.layer - b.layer);
		}

		function measure() {
			width = canvas.clientWidth;
			height = canvas.clientHeight;
		}

		function draw(dt: number) {
			ctx!.clearRect(0, 0, width, height);
			const speedUp = 1 + boost * 2.5;

			for (const col of columns) {
				const { depth, size } = LAYERS[col.layer];
				const { image, cell, pad } = sheets[col.layer];
				const rows = col.glyphs.length;

				col.head += dt * col.speed * speedUp;
				if (col.head - col.length > rows) Object.assign(col, newColumn(col.x, col.layer, false));

				// "Mixing": characters keep flipping as they fall
				if (Math.random() < 0.35) col.glyphs[Math.floor(Math.random() * rows)] = randomGlyph();

				const headRow = Math.floor(col.head);
				const base = 0.4 + depth * 0.6;
				const drawSize = cell / dpr;
				const dx = col.x - drawSize / 2;

				for (let i = 0; i < col.length; i++) {
					const row = headRow - i;
					if (row < 0 || row >= rows) continue;
					const fade = 1 - i / col.length;
					const alpha = i === 0 ? base : fade * fade * base;
					if (alpha < 0.03) continue;
					ctx!.globalAlpha = alpha;
					ctx!.drawImage(
						image,
						col.glyphs[row] * cell,
						i === 0 ? cell : 0,
						cell,
						cell,
						dx,
						row * size - pad,
						drawSize,
						drawSize
					);
				}
			}
			ctx!.globalAlpha = 1;
		}

		measure();
		setup();
		recolor = () => {
			sheets = LAYERS.map((l) => buildSheet(l.size));
			if (reduceMotion) draw(0);
		};

		// 60 fps on capable devices, 30 fps on phones and low-power devices
		const frameTime = lite || width < 768 ? 1000 / 30 : 0;
		let frame = 0;
		let last = performance.now();
		let lastDraw = 0;
		let running = false;

		const loop = (now: number) => {
			frame = requestAnimationFrame(loop);
			if (paused || now - lastDraw < frameTime - 2) return;
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			lastDraw = now;
			draw(dt);
		};

		const start = () => {
			if (running || reduceMotion) return;
			running = true;
			last = performance.now();
			frame = requestAnimationFrame(loop);
		};
		const stop = () => {
			running = false;
			cancelAnimationFrame(frame);
		};

		if (reduceMotion) draw(0);

		// Only animate while the rain is on screen
		const observer = new IntersectionObserver(([entry]) =>
			entry.isIntersecting ? start() : stop()
		);
		observer.observe(canvas);

		// Phones change height when the address bar shows/hides: ignore small height changes,
		// so the rain is not rebuilt (and does not flicker) while scrolling.
		let resizeTimer = 0;
		const onResize = () => {
			clearTimeout(resizeTimer);
			resizeTimer = window.setTimeout(() => {
				const oldWidth = width;
				const oldHeight = height;
				measure();
				if (width === oldWidth && Math.abs(height - oldHeight) < 160) {
					width = oldWidth;
					height = oldHeight;
					return;
				}
				setup();
				if (reduceMotion) draw(0);
			}, 150);
		};
		addEventListener('resize', onResize);

		return () => {
			recolor = undefined;
			stop();
			clearTimeout(resizeTimer);
			observer.disconnect();
			removeEventListener('resize', onResize);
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
