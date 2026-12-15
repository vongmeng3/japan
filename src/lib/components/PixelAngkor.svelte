<!--
	Pixel-art Angkor Wat for the footer, hand-drawn in code: the classic view from the west across
	the pool. Five lotus-bud towers (the tall central one with a larger and a smaller tower on each
	side), the long western gallery with its colonnade and tiled roof, the ruined gate towers and
	the corner pavilion, the terrace and balustrade, sugar palms and the lawn.
	Transparent background, so it sits on the footer's own pixel sky; one canvas pixel per art
	pixel, scaled up by CSS without smoothing.
	When it scrolls into view the temple builds itself from the bottom up; afterwards a band of
	sunlight sweeps across the stone, the palms sway and the lawn ripples in the breeze.
	Only animates while on screen.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		/** Accessible description of the picture. */
		label: string;
	}

	let { label }: Props = $props();

	const W = 160;
	const H = 61;

	type RGB = [number, number, number];
	const hex = (h: string): RGB => [
		parseInt(h.slice(1, 3), 16),
		parseInt(h.slice(3, 5), 16),
		parseInt(h.slice(5, 7), 16)
	];

	// Sandstone, lit from the left
	const STONE_LIT = hex('#e0c393');
	const STONE = hex('#c19e70');
	const STONE_MID = hex('#a07f57');
	const STONE_DARK = hex('#765a3e');
	const SHADOW = hex('#4d3928');
	const OPENING = hex('#2c1f17');
	const ROOF = hex('#6a4a33');
	const ROOF_LIT = hex('#8c6644');
	// Palms and lawn
	const LEAF_DARK = hex('#2f6a2c');
	const LEAF = hex('#4f9a36');
	const LEAF_LIT = hex('#8dc64c');
	const TRUNK = hex('#5a4634');
	const LAWN = hex('#6db23a');
	const LAWN_LIT = hex('#9ed34b');
	const LAWN_DARK = hex('#4f8f2c');
	// The restoration building on the right: blue tarp roof and green scaffold mesh
	const TARP = hex('#6f87bb');
	const TARP_LIT = hex('#aabbd9');
	const TARP_SEAM = hex('#56699c');
	const DARK_ROOF = hex('#3b3c46');
	const DARK_ROOF_LIT = hex('#5a5b66');
	const MESH = hex('#4e8d58');
	const MESH_POLE = hex('#7cb983');
	// Visitors
	const SKIN = hex('#c8946a');
	const LEGS = hex('#3a2f2a');
	const CLOTHES = ['#d8453b', '#e889b8', '#f2efe9', '#e8c34a', '#4f78c8', '#f08a3c'].map(hex);

	let canvas: HTMLCanvasElement;

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

		/** The still picture: colour per pixel (or null where transparent), plus what it is. */
		const art = Array.from<RGB | null>({ length: W * H }).fill(null);
		/** 1 stone, 2 leaf, 3 lawn: used by the animation. */
		const kind = new Uint8Array(W * H);
		let current = 1;
		const put = (x: number, y: number, c: RGB) => {
			x = Math.round(x);
			y = Math.round(y);
			if (x < 0 || x >= W || y < 0 || y >= H) return;
			art[y * W + x] = c;
			kind[y * W + x] = current;
		};
		const rect = (x0: number, y0: number, x1: number, y1: number, c: RGB) => {
			for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, c);
		};

		/**
		 * A Khmer lotus-bud tower: a sharp tip that swells into a tall, slightly convex body,
		 * built from stacked tiers (a lit ledge over a shadowed band), lit on the left.
		 */
		const tower = (cx: number, top: number, half: number, base: number) => {
			const n = base - top;
			for (let r = 0; r <= n; r++) {
				const f = r / n;
				const hw = Math.max(0, Math.round(half * (1 - (1 - Math.min(1, f / 0.8)) ** 1.7)));
				const y = top + r;
				const ledge = r % 3 === 0 && r > 1;
				const band = r % 3 === 2;
				for (let x = cx - hw; x <= cx + hw; x++) {
					const side = (x - cx) / Math.max(1, hw); // -1 left … 1 right
					let c = side < -0.35 ? STONE_LIT : side < 0.35 ? STONE : STONE_MID;
					if (ledge) c = side < 0.35 ? STONE_LIT : STONE;
					if (band) c = side < 0 ? STONE_MID : STONE_DARK;
					// Carved niches down the middle of each tier
					if (!ledge && hw >= 3 && Math.abs(x - cx) === 1 && r % 3 === 1) c = SHADOW;
					put(x, y, c);
				}
				// Jagged outline: the tier corners stick out on the ledges
				if (ledge && hw >= 2) {
					put(cx - hw - 1, y, STONE_MID);
					put(cx + hw + 1, y, STONE_DARK);
				}
			}
			put(cx, top - 1, STONE_MID);
		};

		/** A broken, ruined gate tower: a squat stack of uneven blocks. */
		const ruin = (cx: number, top: number, half: number, base: number) => {
			for (let y = top; y <= base; y++) {
				const step = Math.floor((y - top) / 3);
				const hw = Math.min(half, 2 + step);
				const jag = (y * 7 + cx) % 3 === 0 ? 1 : 0;
				for (let x = cx - hw + jag; x <= cx + hw - ((y * 5) % 2); x++) {
					const side = (x - cx) / hw;
					put(x, y, (y - top) % 3 === 0 ? STONE_LIT : side < 0 ? STONE : STONE_DARK);
				}
			}
		};

		/** Sloping tiled roof of a gallery, from (x0..x1) at row y down `rows` rows. */
		const roof = (x0: number, x1: number, y: number, rows: number) => {
			for (let r = 0; r < rows; r++)
				for (let x = x0 - r; x <= x1 + r; x++)
					put(x, y + r, r === 0 ? ROOF_LIT : (x + r) % 4 === 0 ? SHADOW : ROOF);
		};

		// ---- The five towers, behind everything (smaller rear pair first) ----
		tower(66, 15, 4, 33);
		tower(98, 16, 4, 33);
		tower(71, 8, 5, 33);
		tower(108, 10, 5, 33);
		tower(86, 1, 7, 33);

		// ---- Inner galleries and terraces around the towers ----
		roof(60, 114, 30, 3);
		rect(58, 33, 116, 37, STONE_MID);
		for (let x = 60; x <= 114; x += 3) rect(x, 34, x, 36, OPENING);
		// Central gate pavilion with its pediment
		for (let r = 0; r < 5; r++) rect(86 - r, 24 + r, 86 + r, 24 + r, r === 0 ? STONE_LIT : STONE);
		rect(81, 29, 91, 37, STONE);
		rect(85, 31, 87, 37, OPENING);

		// ---- Ruined gate towers on the outer gallery ----
		ruin(52, 24, 5, 38);
		ruin(33, 29, 4, 38);

		// ---- Long western gallery: tiled roof, colonnade, base ----
		roof(18, 150, 37, 4);
		rect(14, 41, 154, 48, STONE);
		rect(14, 41, 154, 41, STONE_LIT);
		for (let x = 16; x <= 152; x += 3) {
			rect(x, 42, x + 1, 47, OPENING); // dark openings between the pillars
			put(x + 2, 42, STONE_LIT);
		}
		rect(14, 48, 154, 49, STONE_DARK);

		// ---- Corner pavilion on the left, with its stepped roof ----
		rect(4, 33, 18, 49, STONE);
		rect(4, 33, 18, 33, STONE_LIT);
		for (let r = 0; r < 5; r++) rect(6 + r, 28 + r, 16 - r, 28 + r, r % 2 ? STONE_MID : STONE_LIT);
		rect(9, 38, 13, 47, OPENING);
		rect(5, 41, 7, 47, OPENING);
		rect(15, 41, 17, 47, OPENING);

		// ---- The restoration building on the right, under a blue tarp and green scaffold mesh ----
		// Tarp roof: a hipped shape, lit on the left slope, with seams
		for (let r = 0; r <= 5; r++) {
			const y = 28 + r;
			for (let x = 116 - r * 1.2; x <= 123 + r; x++) {
				const xi = Math.round(x);
				put(xi, y, xi % 3 === 0 ? TARP_SEAM : xi < 119 ? TARP_LIT : TARP);
			}
		}
		// Dark roof of the hall behind it
		rect(124, 29, 132, 33, DARK_ROOF);
		rect(124, 29, 132, 29, DARK_ROOF_LIT);
		// Green scaffold mesh wall with its grid of poles
		for (let y = 34; y <= 47; y++)
			for (let x = 120; x <= 132; x++) put(x, y, x % 3 === 0 || y % 3 === 0 ? MESH_POLE : MESH);
		// Gate pavilion in front: stacked pediments over columns and dark doorways
		for (let r = 0; r < 3; r++) rect(115 - r, 33 + r, 115 + r, 33 + r, STONE_LIT);
		for (let r = 0; r < 3; r++)
			rect(115 - r - 2, 36 + r, 115 + r + 2, 36 + r, r === 0 ? STONE_LIT : STONE);
		rect(109, 39, 121, 47, STONE);
		rect(109, 39, 121, 39, STONE_LIT);
		rect(114, 41, 116, 47, OPENING);
		for (const x of [110, 112, 118, 120]) rect(x, 41, x, 47, STONE_LIT);
		for (const x of [111, 119]) rect(x, 42, x, 47, OPENING);

		// ---- Terrace and balustrade in front ----
		rect(0, 50, W - 1, 55, STONE_MID);
		rect(0, 50, W - 1, 50, STONE_LIT);
		for (let x = 1; x < W; x += 4) rect(x, 51, x + 1, 52, STONE_DARK); // balustrade posts
		rect(0, 53, W - 1, 53, STONE_DARK);
		for (let x = 0; x < W; x += 7) rect(x, 54, x + 3, 55, STONE_DARK); // weathered blocks
		// Stone staircase up to the terrace on the right, each step lit on top
		for (let y = 44; y <= 55; y++) {
			const w = Math.round((y - 44) * 0.6);
			rect(138 - w, y, 146 + w, y, y % 2 === 0 ? STONE_LIT : STONE_DARK);
		}

		// ---- Lawn ----
		current = 3;
		for (let y = 56; y < H; y++)
			for (let x = 0; x < W; x++)
				put(x, y, y === 56 ? LAWN_LIT : (x * 3 + y * 5) % 7 === 0 ? LAWN_DARK : LAWN);

		// ---- Sugar palms: a thin trunk and a round, spiky fan crown ----
		current = 2;
		const palm = (x: number, top: number, size: number, foot = 56) => {
			for (let y = top + 1; y <= foot; y++) put(x, y, TRUNK);
			// Dense fan crown: many fronds, lit on the upper left, dark tips drooping below
			const rays = size >= 5 ? 28 : 16;
			for (let a = 0; a < rays; a++) {
				const ang = (a / rays) * Math.PI * 2;
				const len = size + (a % 2);
				for (let s = 1; s <= len; s++) {
					const fx = x + Math.cos(ang) * s;
					const fy = top + Math.sin(ang) * s * 0.75 + (s > len - 2 && Math.sin(ang) > -0.3 ? 1 : 0);
					const lit = Math.cos(ang) < -0.2 || Math.sin(ang) < -0.5;
					put(fx, fy, s === len || Math.sin(ang) > 0.6 ? LEAF_DARK : lit ? LEAF_LIT : LEAF);
				}
			}
			rect(x - 1, top - 1, x + 1, top + 1, LEAF);
		};
		// Bush in front of the gate pavilion
		for (let y = 43; y <= 49; y++)
			for (let x = 123; x <= 131; x++)
				if (((x - 127) / 4) ** 2 + ((y - 46) / 3) ** 2 <= 1)
					put(x, y, y < 45 ? LEAF_LIT : (x + y) % 3 ? LEAF : LEAF_DARK);
		palm(10, 27, 3);
		palm(21, 9, 4);
		palm(50, 33, 3, 50);
		palm(62, 32, 3, 50);
		palm(74, 31, 3, 50);
		palm(78, 34, 3, 50);
		palm(100, 20, 5);
		palm(104, 27, 3, 50);
		palm(134, 22, 5);
		palm(141, 25, 5);
		palm(148, 20, 5);
		palm(155, 24, 5);

		// ---- Build order and animation state ----
		let seed = 23;
		const rand = () => {
			seed = (seed * 16807) % 2147483647;
			return (seed - 1) / 2147483646;
		};
		const appear = new Float32Array(W * H);
		for (let i = 0; i < W * H; i++)
			appear[i] = ((H - Math.floor(i / W)) / H) * 0.75 + rand() * 0.25;

		// Visitors strolling along the terrace (feet on row 49), each pacing back and forth
		const people = [
			[24, 0],
			[57, 1],
			[93, 2],
			[106, 3],
			[129, 4],
			[137, 5],
			[149, 0]
		].map(([x, c]) => ({ x0: x, colour: CLOTHES[c], phase: rand() * 6, range: 1 + rand() * 2 }));

		const image = ctx.createImageData(W, H);
		const px = image.data;
		let built = reduced ? 1 : 0;
		let t = 0;

		const draw = () => {
			px.fill(0);
			const sweep = ((t % 8) / 8) * (W + H + 40) - 20;
			const sway = Math.round(Math.sin(t * 1.2) * 0.6);
			for (let y = 0; y < H; y++)
				for (let x = 0; x < W; x++) {
					const i = y * W + x;
					if (appear[i] > built) continue;
					// Palm crowns sway: leaf pixels are read from a little to the side
					let src = i;
					if (kind[i] === 2 && sway && y < 52) {
						const sx = x - sway;
						if (sx >= 0 && sx < W && kind[y * W + sx] === 2) src = y * W + sx;
					}
					const c = art[src];
					if (!c) continue;
					let [r, g, b] = c;
					if (kind[src] === 1) {
						// Sunlight sweeping across the stone
						const d = Math.abs(x + y * 0.6 - sweep);
						if (d < 3) {
							const glow = (3 - d) * 10;
							r += glow;
							g += glow * 0.9;
							b += glow * 0.6;
						}
					} else if (kind[src] === 3 && Math.sin(x * 0.35 - t * 3 + y * 0.6) > 0.8) {
						// Breeze rippling through the lawn
						r += 20;
						g += 20;
						b += 8;
					}
					const o = i * 4;
					px[o] = Math.min(255, r);
					px[o + 1] = Math.min(255, g);
					px[o + 2] = Math.min(255, b);
					px[o + 3] = 255;
				}
			// Visitors: head, clothes and legs, three pixels tall
			if (built >= 1)
				for (const p of people) {
					const x = Math.round(p.x0 + Math.sin(t * 0.4 + p.phase) * p.range);
					const parts: [number, number[]][] = [
						[47, SKIN],
						[48, p.colour],
						[49, LEGS]
					];
					for (const [y, c] of parts) {
						const o = (y * W + x) * 4;
						px[o] = c[0];
						px[o + 1] = c[1];
						px[o + 2] = c[2];
						px[o + 3] = 255;
					}
				}

			ctx.putImageData(image, 0, 0);
		};

		if (reduced) {
			draw();
			return;
		}

		// Animate only while on screen, at about 15 frames a second
		let frame = 0;
		let last = 0;
		let buildStart = -1;
		const loop = (now: number) => {
			frame = requestAnimationFrame(loop);
			if (now - last < 66) return;
			const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
			last = now;
			t += dt;
			if (buildStart < 0) buildStart = now;
			built = Math.min(1, (now - buildStart) / 1800);
			draw();
		};
		const observer = new IntersectionObserver(([entry]) => {
			cancelAnimationFrame(frame);
			if (entry.isIntersecting) {
				last = 0;
				frame = requestAnimationFrame(loop);
			}
		});
		observer.observe(canvas);
		draw();

		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
		};
	});
</script>

<div class="pixel-angkor" role="img" aria-label={label}>
	<canvas bind:this={canvas} width={W} height={H} aria-hidden="true"></canvas>
</div>

<style>
	/* Same size as the Japan scene: 320 × 122 on wide screens, 2 screen pixels per art pixel */
	canvas {
		display: block;
		width: 320px;
		height: 122px;
		image-rendering: pixelated;
	}

	@media (max-width: 1100px) {
		canvas {
			width: 240px;
			height: 91.5px;
		}
	}

	@media (max-width: 700px) {
		canvas {
			width: 160px;
			height: 61px;
		}
	}
</style>
