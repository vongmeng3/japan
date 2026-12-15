<!--
	Photo that builds itself out of pixels as it scrolls into view (in the style of the reference video):
	  1. blue dithered pixels print in line by line, roughly from top to bottom
	  2. they turn into big colour blocks that get finer and finer
	  3. the real photo fades in underneath
	Scrolling back up plays it in reverse. Only redrawn when the scroll position changes.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		src: string;
		alt: string;
		width: number;
		height: number;
		/** Pixel colour, as "r g b". */
		ink?: string;
		/** Paper colour behind the pixels (the card's surface). */
		paper?: string;
	}

	let { src, alt, width, height, ink = '37 99 235', paper = '#ffffff' }: Props = $props();

	let wrap: HTMLDivElement;
	let canvas: HTMLCanvasElement;
	/** 0 = nothing built yet, 1 = the real photo. */
	let progress = $state(0);
	/** False until the pixel version is ready; until then the plain photo shows. */
	let ready = $state(false);
	let draw: ((p: number) => void) | undefined;

	const clamp = (v: number) => Math.min(1, Math.max(0, v));
	const smooth = (a: number, b: number, v: number) => {
		const x = clamp((v - a) / (b - a));
		return x * x * (3 - 2 * x);
	};
	const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

	// Redraw when the progress or the theme colours change (read first so they are tracked)
	$effect(() => {
		const p = progress;
		void ink;
		void paper;
		draw?.(p);
	});

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			progress = 1;
			return;
		}
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const CELL = 5; // dithered pixel size in CSS px
		let w = 0;
		let h = 0;
		let dpr = 1;
		let gw = 0;
		let gh = 0;
		/** Darkness (0–1) and appear moment of every dithered cell. */
		let dark = new Float32Array(0);
		let appear = new Float32Array(0);
		/** The photo cropped like the <img> (object-fit: cover), at screen size. */
		const source = document.createElement('canvas');
		const small = document.createElement('canvas');

		const img = new Image();
		img.src = src;

		function build() {
			w = wrap.clientWidth;
			h = wrap.clientHeight;
			if (!w || !h || !img.naturalWidth) return;
			// Kept at most 1.5× so the canvas stays light for the graphics card
			dpr = Math.min(devicePixelRatio || 1, 1.5);
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);

			// Crop like object-fit: cover
			source.width = Math.round(w);
			source.height = Math.round(h);
			const s = source.getContext('2d')!;
			const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
			const dw = img.naturalWidth * k;
			const dh = img.naturalHeight * k;
			s.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);

			// Darkness per cell, from a copy shrunk to one pixel per cell
			gw = Math.ceil(w / CELL);
			gh = Math.ceil(h / CELL);
			small.width = gw;
			small.height = gh;
			const g = small.getContext('2d', { willReadFrequently: true })!;
			g.drawImage(source, 0, 0, gw, gh);
			const data = g.getImageData(0, 0, gw, gh).data;
			dark = new Float32Array(gw * gh);
			appear = new Float32Array(gw * gh);
			let seed = 11;
			const rand = () => {
				seed = (seed * 16807) % 2147483647;
				return (seed - 1) / 2147483646;
			};
			for (let i = 0; i < gw * gh; i++) {
				const lum = (0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]) / 255;
				// Boost contrast a little so the face reads well as dots
				dark[i] = clamp((1 - lum - 0.08) * 1.35);
				// Printed roughly line by line from the top, with some scatter
				appear[i] = (Math.floor(i / gw) / gh) * 0.75 + rand() * 0.25;
			}
			ready = true;
		}

		function render(p: number) {
			if (!ready) return;
			const c = ctx!;
			c.setTransform(dpr, 0, 0, dpr, 0, 0);
			c.globalAlpha = 1;
			c.fillStyle = paper;
			c.fillRect(0, 0, w, h);

			const printed = p / 0.45; // 0–1 while printing
			const toColour = smooth(0.4, 0.62, p); // dots give way to colour blocks
			const sharpen = smooth(0.45, 0.85, p); // blocks get finer

			// Colour blocks: shrink the photo, then scale it back up without smoothing
			if (toColour > 0) {
				const block = Math.max(2, Math.round(22 - sharpen * 20));
				const bw = Math.max(1, Math.round(w / block));
				const bh = Math.max(1, Math.round(h / block));
				small.width = bw;
				small.height = bh;
				const g = small.getContext('2d')!;
				g.drawImage(source, 0, 0, bw, bh);
				c.imageSmoothingEnabled = false;
				c.globalAlpha = toColour;
				c.drawImage(small, 0, 0, bw, bh, 0, 0, w, h);
				c.globalAlpha = 1;
			}

			// Dithered blue dots
			if (toColour < 1) {
				c.globalAlpha = 1 - toColour;
				c.fillStyle = `rgb(${ink})`;
				c.beginPath();
				for (let y = 0; y < gh; y++)
					for (let x = 0; x < gw; x++) {
						const i = y * gw + x;
						if (appear[i] > printed) continue;
						if (dark[i] <= BAYER[(y & 3) * 4 + (x & 3)]) continue;
						c.rect(x * CELL, y * CELL, CELL - 1, CELL - 1);
					}
				c.fill();
				c.globalAlpha = 1;
			}
		}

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

		// Scroll progress: starts as soon as the card reaches the screen and is finished when its
		// top is a little under halfway down, so the card never sits empty.
		// Measured from the layout (offsetTop), so the card's tilt and pop-in animation don't
		// throw it off, and re-measured whenever anything on the page changes size (fonts,
		// switching language, resizing the window).
		let top = 0;
		const measure = () => {
			let y = 0;
			for (let el: HTMLElement | null = wrap; el; el = el.offsetParent as HTMLElement | null)
				y += el.offsetTop;
			top = y;
		};
		let scrollFrame = 0;
		const update = () => {
			scrollFrame = 0;
			const H = innerHeight;
			const p = clamp((H * 0.95 - (top - scrollY)) / (H * 0.5));
			progress = Math.round(p * 300) / 300;
		};
		const onScroll = () => {
			if (!scrollFrame) scrollFrame = requestAnimationFrame(update);
		};

		let timer = 0;
		const ro = new ResizeObserver(() => {
			clearTimeout(timer);
			timer = window.setTimeout(() => {
				measure();
				build();
				update();
				draw?.(progress);
			}, 100);
		});
		const pageRo = new ResizeObserver(() => {
			measure();
			update();
		});
		img.decode().then(
			() => {
				measure();
				build();
				update();
				draw?.(progress);
				ro.observe(wrap);
				pageRo.observe(document.body);
			},
			() => (progress = 1)
		);
		addEventListener('scroll', onScroll, { passive: true });

		return () => {
			draw = undefined;
			cancelAnimationFrame(frame);
			cancelAnimationFrame(scrollFrame);
			clearTimeout(timer);
			ro.disconnect();
			pageRo.disconnect();
			removeEventListener('scroll', onScroll);
		};
	});
</script>

<div class="pixel-photo" bind:this={wrap} style:background={paper}>
	<img {src} {alt} {width} {height} style:opacity={ready ? smooth(0.8, 1, progress) : 1} />
	<canvas
		bind:this={canvas}
		aria-hidden="true"
		style:opacity={1 - smooth(0.85, 1, progress)}
		style:visibility={!ready || progress >= 1 ? 'hidden' : 'visible'}
	></canvas>
</div>

<style>
	.pixel-photo {
		position: relative;
		aspect-ratio: 420 / 480;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
</style>
