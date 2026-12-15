<!--
	Pixel-art Japan for the footer, drawn cell by cell on a tiny canvas that is scaled up without
	smoothing (one canvas pixel = one art pixel): Mount Fuji with its snow cap, a torii gate, the
	rising sun and falling sakura petals; the footer's pixel water sits behind it. When the
	footer scrolls into view the scene builds itself from the bottom up, pixel by pixel.
	Only animates while on screen.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		/** Colours for dark mode (true) or light mode. */
		dark?: boolean;
		/** Accessible description of the picture. */
		label: string;
	}

	let { dark = true, label }: Props = $props();

	/** Art size in pixels (the canvas is scaled up by CSS). The footer's water sits behind its base. */
	const W = 80;
	const H = 30;
	/** Bottom edge of the land. */
	const SHORE = 30;

	// Cell values: 0 empty, 1 body, 2 shade, 3 detail, 4 highlight, 5 red accent
	const DARK = ['', '#cfe0ff', '#7aa9ff', '#2f5fc4', '#ffffff', '#ff7a93'];
	const LIGHT = ['', '#2a5bd7', '#1d3f86', '#9cc4ff', '#a9c8ff', '#e0436a'];

	let canvas: HTMLCanvasElement;
	let repaint: (() => void) | undefined;

	// Redraw when the theme changes (read first so it is tracked)
	$effect(() => {
		void dark;
		repaint?.();
	});

	/** Draws the scene into a grid of cell values. */
	function paint() {
		const g = new Uint8Array(W * H);
		const set = (x: number, y: number, v: number) => {
			if (x >= 0 && x < W && y >= 0 && y < SHORE) g[y * W + x] = v;
		};
		const rect = (x0: number, y0: number, x1: number, y1: number, v: number) => {
			for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, v);
		};

		// Rising sun behind the mountain
		for (let y = 3; y <= 17; y++)
			for (let x = 52; x <= 70; x++) if ((x - 61) ** 2 + (y - 10) ** 2 <= 42) set(x, y, 5);
		// Mount Fuji: wide slopes, shaded on the left, jagged snow cap
		const peak = 8;
		for (let y = peak; y < SHORE; y++) {
			const half = Math.round((y - peak) * 1.55) + 1;
			for (let x = 44 - half; x <= 44 + half; x++) {
				const snowLine = 15 + ((x * 7) % 3) - (Math.abs(x - 44) < 3 ? 1 : 0);
				set(x, y, y <= snowLine ? 4 : x < 44 - half * 0.2 ? 2 : 1);
			}
		}
		// Torii gate in the foreground (red)
		rect(5, 14, 28, 14, 5); // kasagi (top beam)
		set(4, 13, 5);
		set(29, 13, 5);
		rect(6, 15, 27, 15, 5);
		rect(8, 18, 25, 18, 5); // nuki (tie beam)
		rect(10, 15, 11, 29, 5); // pillars
		rect(22, 15, 23, 29, 5);
		rect(16, 15, 17, 17, 5); // gakuzuka (centre strut)
		rect(9, 28, 12, 29, 3); // pillar bases
		rect(21, 28, 24, 29, 3);
		return g;
	}

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const grid = paint();
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

		// When each pixel appears during the build: bottom rows first, with some scatter
		let seed = 19;
		const rand = () => {
			seed = (seed * 16807) % 2147483647;
			return (seed - 1) / 2147483646;
		};
		const appear = new Float32Array(W * H);
		for (let i = 0; i < W * H; i++)
			appear[i] = ((SHORE - Math.floor(i / W)) / SHORE) * 0.75 + rand() * 0.25;

		// Drifting sakura petals
		const petals = Array.from({ length: 12 }, () => ({
			x: rand() * W,
			y: rand() * SHORE,
			speed: 0.12 + rand() * 0.12,
			sway: rand() * Math.PI * 2
		}));

		let built = reduced ? 1 : 0; // build progress 0–1
		let buildStart = -1;
		let t = 0;

		const draw = () => {
			const pal = dark ? DARK : LIGHT;
			ctx.clearRect(0, 0, W, H);

			// The scene above the water
			for (let y = 0; y < SHORE; y++)
				for (let x = 0; x < W; x++) {
					const i = y * W + x;
					const v = grid[i];
					if (!v || appear[i] > built) continue;
					ctx.fillStyle = pal[v];
					ctx.fillRect(x, y, 1, 1);
				}

			if (built >= 1) {
				ctx.fillStyle = pal[5];
				ctx.globalAlpha = 0.85;
				for (const p of petals) ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
				ctx.globalAlpha = 1;
			}
		};
		repaint = draw;

		if (reduced) {
			draw();
			return () => (repaint = undefined);
		}

		// Animate only while on screen, at about 15 frames a second (pixel art needs no more)
		let frame = 0;
		let last = 0;
		let visible = false;
		const loop = (now: number) => {
			frame = requestAnimationFrame(loop);
			if (now - last < 66) return;
			const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
			last = now;
			t += dt;
			if (buildStart < 0) buildStart = now;
			built = Math.min(1, (now - buildStart) / 1600);
			for (const p of petals) {
				p.y += p.speed * dt * 15;
				p.x += (Math.sin(t * 1.5 + p.sway) * 0.15 - 0.1) * dt * 15;
				if (p.y > SHORE - 1 || p.x < 0) {
					p.y = -1;
					p.x = 20 + rand() * (W - 20);
				}
			}
			draw();
		};
		const observer = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			cancelAnimationFrame(frame);
			if (visible) {
				last = 0;
				frame = requestAnimationFrame(loop);
			}
		});
		observer.observe(canvas);
		draw();

		return () => {
			repaint = undefined;
			cancelAnimationFrame(frame);
			observer.disconnect();
		};
	});
</script>

<div class="pixel-fuji" role="img" aria-label={label}>
	<canvas bind:this={canvas} width={W} height={H} aria-hidden="true"></canvas>
</div>

<style>
	/* Same size as the Angkor Wat scene: 320 wide, 4 screen pixels per art pixel */
	canvas {
		display: block;
		width: 320px;
		height: 120px;
		image-rendering: pixelated;
	}

	@media (max-width: 1100px) {
		canvas {
			width: 240px;
			height: 90px;
		}
	}

	@media (max-width: 700px) {
		canvas {
			width: 160px;
			height: 60px;
		}
	}
</style>
