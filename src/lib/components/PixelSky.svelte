<!--
	Animated pixel-art sky, drawn behind the content of the element it is placed in (it fills it):
	  - twinkling pixel stars and slowly drifting pixel clouds, plus the odd shooting star at night
	  - optionally a slim band of pixel water along the bottom, with ripple streaks drifting across
	Used inside the contact section's curved dome and in the footer, so one sky runs from the curve
	down to the water. Stars are kept out from behind the given text so it stays readable.
	Rendered at a quarter of the screen resolution (one art pixel = 4 CSS pixels) and scaled up
	without smoothing. Follows the light / dark theme. Only animates while it is on screen.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		dark?: boolean;
		/** Draw the strip of water along the bottom. */
		water?: boolean;
		/**
		 * CSS selectors of text to keep stars away from, looked up inside the nearest section or
		 * footer around this sky.
		 */
		clear?: string[];
	}

	let { dark = true, water = true, clear = [] }: Props = $props();

	/** CSS pixels per art pixel. */
	const P = 4;

	type RGB = [number, number, number];
	const THEMES: Record<'dark' | 'light', Record<string, RGB>> = {
		dark: {
			star: [207, 224, 255],
			cloud: [24, 34, 58],
			waterTop: [20, 36, 78],
			waterBottom: [10, 18, 42],
			ripple: [70, 110, 210],
			shore: [60, 96, 190]
		},
		light: {
			star: [120, 160, 235],
			cloud: [222, 231, 246],
			waterTop: [190, 210, 245],
			waterBottom: [160, 186, 236],
			ripple: [255, 255, 255],
			shore: [120, 156, 230]
		}
	};

	let canvas: HTMLCanvasElement;
	let repaint: (() => void) | undefined;

	$effect(() => {
		void dark;
		repaint?.();
	});

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const footer = canvas.parentElement as HTMLElement;
		const scope = canvas.closest<HTMLElement>('section, footer') ?? footer;
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

		let seed = 41;
		const rand = () => {
			seed = (seed * 16807) % 2147483647;
			return (seed - 1) / 2147483646;
		};

		let W = 0;
		let H = 0;
		/** Row where the water starts (the bottom row when there is no water). */
		let shore = 0;
		let image: ImageData | null = null;
		let stars: { x: number; y: number; phase: number; speed: number }[] = [];
		let clouds: { x: number; y: number; w: number }[] = [];
		let shooting: { x: number; y: number; life: number } | null = null;
		let t = 0;

		const measure = () => {
			const box = footer.getBoundingClientRect();
			W = Math.max(1, Math.ceil(box.width / P));
			H = Math.max(1, Math.ceil(box.height / P));
			canvas.width = W;
			canvas.height = H;
			image = ctx.createImageData(W, H);
			// The water: a strip along the bottom (about 60 screen pixels tall)
			shore = water ? Math.min(H - 2, Math.max(4, H - 15)) : H;
			// Keep the sky clear behind the given text so it stays readable
			const zones = clear.flatMap((sel) =>
				[...scope.querySelectorAll<HTMLElement>(sel)].map((el) => {
					const r = el.getBoundingClientRect();
					return {
						x0: (r.left - box.left) / P - 3,
						x1: (r.right - box.left) / P + 3,
						y0: (r.top - box.top) / P - 2,
						y1: (r.bottom - box.top) / P + 2
					};
				})
			);
			const inClear = (x: number, y: number) =>
				zones.some((z) => x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1);
			seed = 41;
			stars = Array.from({ length: Math.round((W * shore) / 90) }, () => ({
				x: Math.floor(rand() * W),
				y: Math.floor(rand() * (shore - 2)),
				phase: rand() * Math.PI * 2,
				speed: 0.8 + rand() * 1.6
			})).filter((st) => !inClear(st.x, st.y));
			clouds = Array.from({ length: Math.max(2, Math.round(W / 70)) }, () => ({
				x: rand() * W,
				y: 2 + rand() * Math.max(1, shore * 0.5),
				w: 8 + Math.floor(rand() * 14)
			}));
		};

		const draw = () => {
			if (!image) return;
			const c = THEMES[dark ? 'dark' : 'light'];
			const px = image.data;
			px.fill(0);
			const set = (x: number, y: number, col: RGB, a = 255) => {
				if (x < 0 || x >= W || y < 0 || y >= H) return;
				const o = (y * W + x) * 4;
				px[o] = col[0];
				px[o + 1] = col[1];
				px[o + 2] = col[2];
				px[o + 3] = a;
			};

			// Drifting pixel clouds: a flat base with two humps
			for (const cl of clouds) {
				const x0 = Math.round(cl.x);
				const y0 = Math.round(cl.y);
				for (let x = 0; x < cl.w; x++) {
					set(x0 + x, y0, c.cloud, 200);
					set(x0 + x, y0 + 1, c.cloud, 200);
				}
				for (let x = 2; x < cl.w * 0.55; x++) set(x0 + x, y0 - 1, c.cloud, 200);
				for (let x = 4; x < cl.w * 0.4; x++) set(x0 + x, y0 - 2, c.cloud, 200);
			}

			// Twinkling stars (a plus shape at their brightest)
			for (const s of stars) {
				const b = Math.sin(t * s.speed + s.phase);
				if (b < -0.2) continue;
				const a = Math.round(90 + 165 * Math.max(0, b));
				set(s.x, s.y, c.star, a);
				if (b > 0.85) {
					set(s.x - 1, s.y, c.star, a >> 1);
					set(s.x + 1, s.y, c.star, a >> 1);
					set(s.x, s.y - 1, c.star, a >> 1);
					set(s.x, s.y + 1, c.star, a >> 1);
				}
			}

			// A shooting star now and then (dark mode only)
			if (dark && shooting) {
				for (let k = 0; k < 6; k++)
					set(Math.round(shooting.x - k), Math.round(shooting.y - k * 0.5), c.star, 255 - k * 40);
			}

			if (!water) {
				ctx.putImageData(image, 0, 0);
				return;
			}

			// The water band, from the shoreline to the bottom
			for (let y = shore; y < H; y++) {
				const f = (y - shore) / Math.max(1, H - shore);
				const col: RGB = [
					c.waterTop[0] + (c.waterBottom[0] - c.waterTop[0]) * f,
					c.waterTop[1] + (c.waterBottom[1] - c.waterTop[1]) * f,
					c.waterTop[2] + (c.waterBottom[2] - c.waterTop[2]) * f
				];
				for (let x = 0; x < W; x++) set(x, y, col);
			}
			// The shoreline: a dashed bright edge
			for (let x = 0; x < W; x += 2) set(x, shore, c.shore, 220);
			// Ripple streaks drifting along, at different speeds per row
			for (let y = shore + 2; y < H; y += 2) {
				const speed = 3 + ((y * 7) % 5);
				const len = 3 + ((y * 13) % 6);
				const gap = 28 + ((y * 11) % 30);
				const offset = (t * speed + y * 17) % gap;
				for (let x0 = -gap + offset; x0 < W; x0 += gap)
					for (let k = 0; k < len; k++) set(Math.round(x0 + k), y, c.ripple, 150);
			}

			ctx.putImageData(image, 0, 0);
		};
		repaint = draw;

		const ro = new ResizeObserver(() => {
			measure();
			draw();
		});
		ro.observe(footer);
		measure();
		draw();

		if (reduced) {
			return () => {
				repaint = undefined;
				ro.disconnect();
			};
		}

		// Animate only while on screen, at about 12 frames a second
		let frame = 0;
		let last = 0;
		const loop = (now: number) => {
			frame = requestAnimationFrame(loop);
			if (now - last < 80) return;
			const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
			last = now;
			t += dt;
			for (const cl of clouds) {
				cl.x += dt * 1.5;
				if (cl.x > W) cl.x = -cl.w;
			}
			if (shooting) {
				shooting.x += dt * 60;
				shooting.y += dt * 30;
				shooting.life -= dt;
				if (shooting.life <= 0 || shooting.y > shore - 2) shooting = null;
			} else if (Math.random() < dt * 0.12) {
				shooting = { x: Math.random() * W * 0.7, y: Math.random() * shore * 0.3, life: 0.9 };
			}
			draw();
		};
		const io = new IntersectionObserver(([entry]) => {
			cancelAnimationFrame(frame);
			if (entry.isIntersecting) {
				last = 0;
				frame = requestAnimationFrame(loop);
			}
		});
		io.observe(footer);

		return () => {
			repaint = undefined;
			cancelAnimationFrame(frame);
			io.disconnect();
			ro.disconnect();
		};
	});
</script>

<canvas class="pixel-sky" bind:this={canvas} aria-hidden="true"></canvas>

<style>
	.pixel-sky {
		position: absolute;
		inset: 0;
		z-index: 0;
		width: 100%;
		height: 100%;
		image-rendering: pixelated;
		pointer-events: none;
	}
</style>
