<!--
	A 3D satellite rendered as dithered pixels (ordered/Bayer dithering on a coarse pixel grid),
	in the style of the reference video. Driven by the hero's scroll progress:

	  1. a bright white dot appears where the logo face collapsed, pulses and grows
	  2. the dot turns into the satellite's round body
	  3. the solar wings unfold while the whole satellite spins in 3D
	  4. it settles facing the viewer, grows a little with the camera push, then flies away (up,
	     smaller, fading) before the closing dome transition

	The model is sampled as points every frame, rotated, projected, depth-tested on the pixel grid,
	shaded by a light and then dithered to on/off pixels. Cheap enough for 30–60 fps.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		/** Hero scroll progress, 0 → 1. */
		progress: number;
		/** Pixel colour, as "r g b". */
		color?: string;
		/** Vertical centre of the satellite, as a fraction of the screen height. */
		centerY?: number;
	}

	let { progress, color = '233 241 255', centerY = 0.44 }: Props = $props();

	let canvas: HTMLCanvasElement;

	const clamp = (v: number) => Math.min(1, Math.max(0, v));
	const smooth = (a: number, b: number, v: number) => {
		const x = clamp((v - a) / (b - a));
		return x * x * (3 - 2 * x);
	};
	const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
	const DEG = Math.PI / 180;

	// 4×4 Bayer matrix for ordered dithering
	const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const lite = document.documentElement.dataset.perf === 'lite';
		const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

		// Offscreen pixel grid, scaled up without smoothing for crisp square pixels
		const grid = document.createElement('canvas');
		const g = grid.getContext('2d')!;
		let W = 0;
		let H = 0;
		let dpr = 1;
		let cell = 3;
		let gw = 0;
		let gh = 0;
		let image: ImageData;
		let pixels: Uint32Array;
		let depth: Float32Array;
		let shade: Float32Array;
		// Area of the pixel grid the satellite covers this frame and last frame: only that part is
		// cleared, dithered and uploaded, instead of the whole screen
		let x0 = 0;
		let y0 = 0;
		let x1 = -1;
		let y1 = -1;
		let px0 = 0;
		let py0 = 0;
		let px1 = -1;
		let py1 = -1;

		function resize() {
			W = canvas.clientWidth;
			H = canvas.clientHeight;
			// Pixel art needs no high-resolution canvas: drawn at 1× and scaled up crisply by CSS
			// (image-rendering: pixelated), which keeps the per-frame upload small
			dpr = 1;
			canvas.width = Math.round(W * dpr);
			canvas.height = Math.round(H * dpr);
			cell = lite ? 4 : 3;
			gw = Math.ceil(W / cell);
			gh = Math.ceil(H / cell);
			grid.width = gw;
			grid.height = gh;
			image = g.createImageData(gw, gh);
			pixels = new Uint32Array(image.data.buffer);
			depth = new Float32Array(gw * gh).fill(Infinity);
			shade = new Float32Array(gw * gh);
			px0 = gw;
			py0 = gh;
			px1 = py1 = -1;
		}

		// Light from the upper left, in front
		const L = (() => {
			const v = [-0.45, 0.55, -0.7];
			const n = Math.hypot(...v);
			return v.map((x) => x / n);
		})();

		// Rotation matrix (yaw, pitch, roll) and projection, rebuilt every frame
		let m = [1, 0, 0, 0, 1, 0, 0, 0, 1];
		let cx = 0;
		let cy = 0;
		let scale = 1;
		const F = 3.6; // camera distance, in model units

		function setRotation(yaw: number, pitch: number, roll: number) {
			const [cyw, syw] = [Math.cos(yaw), Math.sin(yaw)];
			const [cp, sp] = [Math.cos(pitch), Math.sin(pitch)];
			const [cr, sr] = [Math.cos(roll), Math.sin(roll)];
			// R = Rz(roll) · Rx(pitch) · Ry(yaw)
			const ry = [cyw, 0, syw, 0, 1, 0, -syw, 0, cyw];
			const rx = [1, 0, 0, 0, cp, -sp, 0, sp, cp];
			const rz = [cr, -sr, 0, sr, cr, 0, 0, 0, 1];
			const mul = (a: number[], b: number[]) => {
				const r: number[] = Array.from({ length: 9 }, () => 0);
				for (let i = 0; i < 3; i++)
					for (let j = 0; j < 3; j++)
						for (let k = 0; k < 3; k++) r[i * 3 + j] += a[i * 3 + k] * b[k * 3 + j];
				return r;
			};
			m = mul(rz, mul(rx, ry));
		}

		/** Plot one surface point with its normal (two-sided surfaces use |n·l|). */
		function plot(
			x: number,
			y: number,
			z: number,
			nx: number,
			ny: number,
			nz: number,
			base: number,
			twoSided: boolean
		) {
			const X = m[0] * x + m[1] * y + m[2] * z;
			const Y = m[3] * x + m[4] * y + m[5] * z;
			const Z = m[6] * x + m[7] * y + m[8] * z;
			const s = (scale * F) / (F + Z);
			const gx = ((cx + X * s) / cell) | 0;
			const gy = ((cy - Y * s) / cell) | 0;
			if (gx < 0 || gy < 0 || gx >= gw || gy >= gh) return;
			if (gx < x0) x0 = gx;
			if (gx > x1) x1 = gx;
			if (gy < y0) y0 = gy;
			if (gy > y1) y1 = gy;
			const i = gy * gw + gx;
			if (Z >= depth[i]) return;
			const NX = m[0] * nx + m[1] * ny + m[2] * nz;
			const NY = m[3] * nx + m[4] * ny + m[5] * nz;
			const NZ = m[6] * nx + m[7] * ny + m[8] * nz;
			let d = NX * L[0] + NY * L[1] + NZ * L[2];
			if (twoSided) d = Math.abs(d);
			else if (NZ > 0.15) return; // back face
			depth[i] = Z;
			shade[i] = base * (0.12 + 0.88 * Math.max(0, d));
		}

		/** Draw the satellite with its wings unfolded by `deploy` (0–1) and its body shown by `body`. */
		function model(deploy: number, body: number) {
			// Sampling step: about one point per pixel cell at the current size
			const step = cell / scale;

			// ---- Body: a cylinder (radius .22, height .5) with darker bands ----
			const R = 0.22 * (0.4 + body * 0.6);
			const HH = 0.25 * body;
			const around = Math.max(24, Math.ceil((2 * Math.PI * R) / step));
			for (let a = 0; a < around; a++) {
				const t = (a / around) * Math.PI * 2;
				const nx = Math.cos(t);
				const nz = Math.sin(t);
				for (let y = -HH; y <= HH; y += step) {
					const band = Math.abs(y - 0.11) < 0.02 || Math.abs(y + 0.13) < 0.02 ? 0.45 : 1;
					// Faint panel seams around the body
					const seam = a % Math.max(4, Math.round(around / 8)) === 0 ? 0.55 : 1;
					plot(R * nx, y, R * nz, nx, 0, nz, 0.9 * band * seam, false);
				}
			}
			// Top and bottom caps
			for (let r = 0; r < R; r += step)
				for (let t = 0; t < Math.PI * 2; t += step / Math.max(r, step)) {
					plot(r * Math.cos(t), HH, r * Math.sin(t), 0, 1, 0, 0.75, false);
					plot(r * Math.cos(t), -HH, r * Math.sin(t), 0, -1, 0, 0.6, false);
				}

			// While the body is still a ball (just after the dot), draw it as a sphere
			if (body < 1) {
				const rs = 0.2 * (1 - body) + 0.05;
				for (let u = 0; u < Math.PI; u += step / rs)
					for (let v = 0; v < Math.PI * 2; v += step / (rs * Math.max(0.15, Math.sin(u)))) {
						const nx = Math.sin(u) * Math.cos(v);
						const ny = Math.cos(u);
						const nz = Math.sin(u) * Math.sin(v);
						plot(rs * nx, rs * ny, rs * nz, nx, ny, nz, 1 - body * 0.3, false);
					}
			}

			if (deploy <= 0.001) return;

			// ---- Dish on top: a shallow bowl facing up ----
			const top = HH + 0.03;
			const dishR = 0.17 * deploy;
			for (let r = 0; r < dishR; r += step)
				for (let t = 0; t < Math.PI * 2; t += step / Math.max(r, step)) {
					const h = top + 0.1 * (r / 0.17) ** 2;
					const k = r / 0.17;
					plot(
						r * Math.cos(t),
						h,
						r * Math.sin(t),
						-k * Math.cos(t) * 0.6,
						1,
						-k * Math.sin(t) * 0.6,
						0.95,
						true
					);
				}
			for (let y = HH; y < top; y += step) plot(0, y, 0, 0, 0, -1, 0.8, true);

			// ---- Antenna boom, up and to the right ----
			const boom = 0.62 * deploy;
			for (let s = 0; s < boom; s += step * 0.7)
				plot(0.12 + s * 0.55, 0.12 + s * 0.83, 0, 0, 0, -1, 0.9, true);

			// ---- Solar wings: flat panels facing the viewer, with a grid of darker seams ----
			const inner = 0.3;
			const length = 1.25 * deploy;
			const half = 0.17;
			for (const side of [-1, 1]) {
				// Strut from the body to the wing
				for (let x = R; x < inner; x += step) plot(side * x, 0, 0, 0, 0, -1, 0.7, true);
				for (let x = 0; x <= length; x += step) {
					const cellX = (x / 1.25) * 6;
					const seamX = Math.abs(cellX - Math.round(cellX)) < 0.06;
					for (let y = -half; y <= half; y += step) {
						const seamY = Math.abs(y) < step * 0.8;
						const edge = x < step || Math.abs(Math.abs(y) - half) < step;
						const b = edge ? 1 : seamX || seamY ? 0.35 : 0.92;
						plot(side * (inner + x), y, 0, 0, 0, -1, b, true);
					}
				}
			}
		}

		function render(p: number, time: number) {
			const collapse = smooth(0.12, 0.2, p);
			const bodyIn = smooth(0.22, 0.3, p);
			const deploy = smooth(0.28, 0.48, p);
			const spin = smooth(0.24, 0.62, p);
			const push = smooth(0.36, 0.66, p);
			// Flies away (up, smaller, fading) just before the closing dome transition starts,
			// so the dome's glowing rim never sweeps through it
			const exit = smooth(0.52, 0.62, p);

			ctx!.setTransform(1, 0, 0, 1, 0, 0);
			ctx!.clearRect(0, 0, canvas.width, canvas.height);
			if (collapse <= 0 || exit >= 1) return;

			const alpha = 1 - exit;
			cx = W / 2;
			cy = H * centerY - exit * H * 0.18;
			scale = Math.min(W, H * 1.2) * 0.27 * (1 + push * 0.55) * (1 - exit * 0.8);

			// ---- Bright dot: where the face collapsed, pulsing and growing ----
			const dotOut = smooth(0.24, 0.31, p);
			if (dotOut < 1) {
				const pulse = 1 + Math.sin(time * 6) * 0.08;
				const r = lerp(3, Math.max(12, scale * 0.09), smooth(0.14, 0.24, p)) * pulse;
				ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
				ctx!.globalAlpha = (1 - dotOut) * alpha;
				const glow = ctx!.createRadialGradient(cx, cy, 0, cx, cy, r * 3);
				glow.addColorStop(0, `rgb(${color} / 0.55)`);
				glow.addColorStop(1, `rgb(${color} / 0)`);
				ctx!.fillStyle = glow;
				ctx!.fillRect(cx - r * 3, cy - r * 3, r * 6, r * 6);
				ctx!.fillStyle = `rgb(${color})`;
				ctx!.beginPath();
				ctx!.arc(cx, cy, r, 0, Math.PI * 2);
				ctx!.fill();
				ctx!.globalAlpha = 1;
			}
			if (bodyIn <= 0) return;

			// ---- Satellite ----
			const idle = reduceMotion ? 0 : time;
			const yaw = lerp(230, 6, spin) * DEG + Math.sin(idle * 0.35) * 5 * DEG;
			const pitch = lerp(58, 10, spin) * DEG + Math.sin(idle * 0.27) * 2.5 * DEG;
			const roll = lerp(-38, -9, spin) * DEG;
			setRotation(yaw, pitch, roll);

			x0 = gw;
			y0 = gh;
			x1 = -1;
			y1 = -1;
			model(deploy, bodyIn);

			// Ordered dithering: a pixel is on when its shade beats the Bayer threshold.
			// Covers this frame's area and last frame's (so old pixels get cleared).
			const ux0 = Math.min(x0, px0);
			const uy0 = Math.min(y0, py0);
			const ux1 = Math.max(x1, px1);
			const uy1 = Math.max(y1, py1);
			const [r, gC, b] = color.split(' ').map(Number);
			const on = (255 << 24) | (b << 16) | (gC << 8) | r; // little-endian RGBA
			for (let y = uy0; y <= uy1; y++) {
				const row = y * gw;
				const by = (y & 3) * 4;
				for (let x = ux0; x <= ux1; x++) {
					const i = row + x;
					const s = shade[i];
					pixels[i] = s > 0 && s > BAYER[by + (x & 3)] ? on : 0;
					// Reset for the next frame
					shade[i] = 0;
					depth[i] = Infinity;
				}
			}
			if (ux1 >= ux0 && uy1 >= uy0)
				g.putImageData(image, 0, 0, ux0, uy0, ux1 - ux0 + 1, uy1 - uy0 + 1);
			px0 = x0;
			py0 = y0;
			px1 = x1;
			py1 = y1;
			ctx!.setTransform(1, 0, 0, 1, 0, 0);
			ctx!.imageSmoothingEnabled = false;
			ctx!.globalAlpha = alpha * bodyIn;
			ctx!.drawImage(grid, 0, 0, gw * cell * dpr, gh * cell * dpr);
			ctx!.globalAlpha = 1;
		}

		resize();
		let frame = 0;
		let running = false;
		let lastDraw = 0;
		// Idle wobble is drawn at 30 fps; a scroll change is drawn on the very next frame
		const IDLE = 1000 / 30;
		const start = performance.now();
		let drawnProgress = -1;
		let cleared = false;

		const loop = (now: number) => {
			frame = requestAnimationFrame(loop);
			const p = progress;
			// Nothing to show before the face collapses or after the satellite has flown away
			if (p < 0.11 || p > 0.63) {
				if (!cleared) {
					render(p, 0);
					cleared = true;
				}
				drawnProgress = p;
				return;
			}
			cleared = false;
			if (p === drawnProgress && now - lastDraw < IDLE - 2) return;
			drawnProgress = p;
			lastDraw = now;
			render(p, (now - start) / 1000);
		};
		const play = () => {
			if (running) return;
			running = true;
			frame = requestAnimationFrame(loop);
		};
		const pause = () => {
			running = false;
			cancelAnimationFrame(frame);
		};
		const observer = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()));
		observer.observe(canvas);

		let timer = 0;
		const onResize = () => {
			clearTimeout(timer);
			timer = window.setTimeout(resize, 150);
		};
		addEventListener('resize', onResize);

		return () => {
			pause();
			clearTimeout(timer);
			observer.disconnect();
			removeEventListener('resize', onResize);
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		image-rendering: pixelated;
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
</style>
