<!--
	"TVM" monogram (Taing VongMeng), drawn from eight rounded strokes.
	With `assemble`, the strokes fly in from the corners and snap together (as in the reference's intro).
	With `transformAt`, the monogram then turns into a hooded hacker's face, a moment after loading:
	a quick flash hides the swap (the letters blur away as the face sharpens in), so no awkward
	in-between shapes are ever on screen.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		/** Width in pixels. */
		size?: number;
		assemble?: boolean;
		/** Delay before the assembly starts, in ms. */
		delay?: number;
		glow?: boolean;
		/** Turn into the hacker face this many ms after loading (uses the taller face canvas). */
		transformAt?: number;
		/** Show the hacker face straight away (e.g. the small logo in the header). */
		face?: boolean;
	}

	let {
		size = 40,
		assemble = false,
		delay = 0,
		glow = false,
		transformAt,
		face = false
	}: Props = $props();

	const faceMode = $derived(face || transformAt !== undefined);

	const uid = $props.id();

	type Seg = [number, number, number, number];

	/**
	 * `d`: the stroke in "TVM". `face`: the same stroke in the hacker face (chosen so every stroke
	 * travels a short way). `from`: where it flies in from during the assembly (dx, dy, degrees).
	 */
	const strokes: { d: Seg; face: Seg; from: [number, number, number]; part: string }[] = [
		{ d: [4, 10, 36, 10], face: [60, -14, 4, 52], from: [-70, -50, -40], part: 'line' }, // T bar → hood (left)
		{ d: [20, 10, 20, 50], face: [30, 38, 48, 42], from: [-60, 40, 60], part: 'eye' }, // T stem → left eye
		{ d: [47, 10, 61, 50], face: [52, 50, 60, 72], from: [-20, -70, 80], part: 'v' }, // V → nose
		{ d: [61, 50, 75, 10], face: [60, 72, 68, 50], from: [20, 70, -80], part: 'v' }, // V → nose
		{ d: [86, 50, 86, 10], face: [37, 15, 54, 28], from: [40, 60, -50], part: 'line' }, // M → left brow
		{ d: [86, 10, 101, 32], face: [66, 28, 83, 15], from: [70, -40, 45], part: 'line' }, // M → right brow
		{ d: [101, 32, 116, 10], face: [60, -14, 116, 52], from: [60, -70, -60], part: 'line' }, // M → hood (right)
		{ d: [116, 10, 116, 50], face: [72, 42, 90, 38], from: [80, 50, 70], part: 'eye' } // M → right eye
	];

	/** False = TVM, true = face */
	let swapped = $state(false);
	const showFace = $derived(face || swapped);

	onMount(() => {
		if (transformAt === undefined) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			swapped = true;
			return;
		}
		const timer = setTimeout(() => (swapped = true), transformAt);
		return () => clearTimeout(timer);
	});
</script>

<svg
	class="mark"
	class:assemble
	class:glow
	width={size}
	height={faceMode ? size * 0.8 : size / 2}
	viewBox={faceMode ? '0 -18 120 96' : '0 0 120 60'}
	aria-hidden="true"
	focusable="false"
	style:--delay="{delay}ms"
>
	<defs>
		<linearGradient id="v-{uid}" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#a9c8ff" />
			<stop offset="1" stop-color="#3b7bf0" />
		</linearGradient>
		<radialGradient id="flash-{uid}">
			<stop offset="0" stop-color="#fff" />
			<stop offset="0.35" stop-color="#9cc2ff" stop-opacity="0.8" />
			<stop offset="1" stop-color="#3b7bf0" stop-opacity="0" />
		</radialGradient>
	</defs>
	{#if !face}
		<g class="tvm" class:out={swapped}>
			{#each strokes as s, i (i)}
				<line
					x1={s.d[0]}
					y1={s.d[1]}
					x2={s.d[2]}
					y2={s.d[3]}
					stroke={s.part === 'v' ? `url(#v-${uid})` : 'currentColor'}
					style:--dx="{s.from[0]}px"
					style:--dy="{s.from[1]}px"
					style:--r="{s.from[2]}deg"
					style:--i={i}
				/>
			{/each}
		</g>
	{/if}
	{#if faceMode}
		<g class="face" class:in={showFace} class:instant={face}>
			{#each strokes as s, i (i)}
				<line
					x1={s.face[0]}
					y1={s.face[1]}
					x2={s.face[2]}
					y2={s.face[3]}
					class:eye={s.part === 'eye'}
					stroke={s.part === 'v' ? `url(#v-${uid})` : 'currentColor'}
				/>
			{/each}
		</g>
	{/if}
	{#if swapped && !face}
		<circle class="flash" cx="60" cy="30" r="60" fill="url(#flash-{uid})" />
	{/if}
</svg>

<style>
	.mark {
		display: block;
		flex: none;
		overflow: visible;
		color: var(--text);
	}

	line {
		stroke-width: 7;
		stroke-linecap: round;
		transform-box: fill-box;
		transform-origin: center;
	}

	/* Eye slits glow accent-blue */
	.eye {
		stroke: var(--accent);
	}

	.glow {
		filter: drop-shadow(0 0 10px rgb(120 170 255 / 0.6));
	}

	/* ---- The swap: letters blur away, a flash, the face sharpens in ---- */
	.tvm,
	.face,
	.flash {
		transform-box: view-box;
		transform-origin: 60px 30px;
	}

	.tvm {
		transition:
			opacity 0.2s ease-in,
			scale 0.25s ease-in,
			filter 0.2s ease-in;
	}

	.tvm.out {
		opacity: 0;
		scale: 0.7;
		filter: blur(6px);
	}

	.face {
		opacity: 0;
		scale: 1.25;
		filter: blur(8px);
		transition:
			opacity 0.35s ease-out 0.12s,
			scale 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) 0.12s,
			filter 0.35s ease-out 0.12s;
	}

	.face.in {
		opacity: 1;
		scale: 1;
		filter: none;
	}

	.face.instant {
		transition: none;
	}

	.flash {
		pointer-events: none;
		animation: flash 0.55s ease-out both;
	}

	@keyframes flash {
		from {
			opacity: 0;
			scale: 0.15;
		}
		30% {
			opacity: 0.9;
		}
		to {
			opacity: 0;
			scale: 1.3;
		}
	}

	.assemble line {
		animation: fly 1.1s cubic-bezier(0.2, 0.8, 0.2, 1) both;
		animation-delay: calc(var(--delay) + var(--i) * 70ms);
	}

	@keyframes fly {
		from {
			opacity: 0;
			translate: var(--dx) var(--dy);
			rotate: var(--r);
		}
		40% {
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.assemble line,
		.flash {
			animation: none;
		}

		.tvm,
		.face {
			transition: none;
		}
	}
</style>
