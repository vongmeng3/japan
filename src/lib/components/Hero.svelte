<!--
	Opening scene, pinned while you scroll through it (as in the reference video):
	  1. Intro: the TVM logo assembles from flying strokes, then the full name rises in.
	  2. Falling code (binary, hex, letters) floods the screen while glass security cards float up.
	  3. The camera pushes in, then the dark scene shrinks into a glowing dome and reveals the page.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import GlassCard, { type GlassIcon } from '#lib/components/GlassCard.svelte';
	import LogoMark from '#lib/components/LogoMark.svelte';
	import PixelSatellite from '#lib/components/PixelSatellite.svelte';
	import DigitalRain from '#lib/components/DigitalRain.svelte';
	import { hero } from '#lib/data/profile.ts';
	import { i18n, ui } from '#lib/i18n.svelte.ts';
	import { theme } from '#lib/theme.svelte.ts';
	import { draggable } from '#lib/drag.ts';

	const t = i18n.t;
	const words = $derived(hero.headline[i18n.lang]);
	const family = $derived(hero.headlineFamily[i18n.lang]);

	// The name's slow intro only plays on first load. After a language switch the new name
	// appears quickly instead of waiting for the intro's delay again.
	let quick = $state(false);
	let firstLang: string | undefined;
	$effect(() => {
		const lang = i18n.lang;
		if (firstLang === undefined) firstLang = lang;
		else if (lang !== firstLang) quick = true;
	});

	// Position (% of the screen), depth (bigger = closer, larger, faster) and tilt.
	// Kept around the edges so the centre stays free for the satellite.
	// `mx`/`my`: position on phones, where the screen is tall and narrow: down the sides and in a
	// row along the bottom, clear of the menu bar at the top and of the satellite in the middle.
	const cards: {
		x: number;
		y: number;
		mx: number;
		my: number;
		d: number;
		r: number;
		icon: GlassIcon;
	}[] = [
		{ x: 13, y: 28, mx: 13, my: 25, d: 0.8, r: -12, icon: 'lock' },
		{ x: 86, y: 24, mx: 87, my: 23, d: 0.95, r: 10, icon: 'shield' },
		{ x: 19, y: 62, mx: 11, my: 47, d: 1.05, r: 14, icon: 'key' },
		{ x: 81, y: 62, mx: 89, my: 45, d: 0.9, r: -9, icon: 'flag' },
		{ x: 8, y: 86, mx: 15, my: 84, d: 1.25, r: -16, icon: 'terminal' },
		{ x: 91, y: 85, mx: 50, my: 87, d: 1.2, r: 14, icon: 'finger' },
		{ x: 33, y: 15, mx: 28, my: 68, d: 0.6, r: 8, icon: 'bug' },
		{ x: 66, y: 88, mx: 72, my: 68, d: 0.7, r: -6, icon: 'wifi' },
		{ x: 96, y: 45, mx: 89, my: 64, d: 0.55, r: 18, icon: 'key' },
		{ x: 36, y: 90, mx: 85, my: 85, d: 1.1, r: 20, icon: 'lock' }
	];

	let section: HTMLElement;
	/** Speeds the falling code up while the camera pushes in. */
	let boost = $state(0);
	/** True once the scene is fully covered, so the falling code can stop drawing. */
	let hidden = $state(false);
	/** Scroll progress handed to the pixel satellite. */
	let satProgress = $state(0);
	let mark: HTMLElement;
	let stage: HTMLElement;

	const clamp = (v: number) => Math.min(1, Math.max(0, v));
	const smooth = (a: number, b: number, v: number) => {
		const x = clamp((v - a) / (b - a));
		return x * x * (3 - 2 * x);
	};
	const lerp = (a: number, b: number, x: number) => a + (b - a) * x;

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		// Measured on load and resize only, so scrolling never forces a layout.
		let top = 0;
		let sheetAt = 0;
		let range = 1;
		let W = 0;
		let H = 0;
		const measure = () => {
			W = innerWidth;
			H = innerHeight;
			top = section.getBoundingClientRect().top + scrollY;
			range = Math.max(1, section.offsetHeight - H);
			// Where the About sheet starts, measured from the top of this section (it slides up over
			// the end of the scene)
			const next = section.nextElementSibling as HTMLElement | null;
			sheetAt = next ? next.getBoundingClientRect().top + scrollY - top : section.offsetHeight;
			// How far the logo travels to sit just above the centre of the screen
			// (offsetTop ignores transforms, so this is the logo's resting position)
			const centre = mark.offsetTop + mark.offsetHeight / 2;
			my = Math.round(H * 0.44 - centre);
		};

		// Every moving part gets its own inline style. (Driving them through custom properties on
		// the stage made the browser restyle the whole scene on every scroll step, which is what
		// made touchpad scrolling stutter.)
		const last = new WeakMap<HTMLElement, Record<string, string>>();
		const set = (el: HTMLElement, prop: string, value: string) => {
			let rec = last.get(el);
			if (!rec) last.set(el, (rec = {}));
			if (rec[prop] === value) return;
			rec[prop] = value;
			el.style.setProperty(prop, value);
		};
		const haze = stage.querySelector<HTMLElement>('.haze')!;
		const rain = stage.querySelector<HTMLElement>('.rain')!;
		const veil = stage.querySelector<HTMLElement>('.veil')!;
		const rim = stage.querySelector<HTMLElement>('.rim')!;
		const cover = stage.querySelector<HTMLElement>('.cover')!;
		const hint = stage.querySelector<HTMLElement>('.scroll')!;
		const fading = [...stage.querySelectorAll<HTMLElement>('.intro > :not(.mark)')];
		const cardEls = [...stage.querySelectorAll<HTMLElement>('.float-card')].map((el, i) => ({
			el,
			d: cards[i].d
		}));
		const narrow = matchMedia('(max-width: 700px)');
		let base = 1;
		const readBase = () => {
			base = parseFloat(getComputedStyle(mark).getPropertyValue('--base')) || 1;
		};
		readBase();
		let my = 0;
		const f3 = (v: number) => v.toFixed(3);

		let frame = 0;
		const update = () => {
			frame = 0;
			const p = clamp((scrollY - top) / range);

			const intro = smooth(0.02, 0.2, p); // intro text leaves
			const shift = smooth(0.02, 0.26, p); // the face moves to the centre of the screen
			const rise = smooth(0.08, 0.38, p); // code rain and cards arrive
			const push = smooth(0.36, 0.66, p); // camera pushes in
			// Dark scene shrinks into a dome. First on its own until the dome's lower edge reaches the
			// bottom of the screen, then the About sheet rises right underneath and pushes it up, so
			// there is never an empty screen between the two.
			const sheetTop = sheetAt - range * p; // top of the About sheet on screen
			const pushed = (2.3 - (sheetTop - H * 0.04) / H) / 2.26; // dome size that keeps it above
			const close = clamp(Math.max(smooth(0.58, 0.68, p) * 0.58, pushed));
			// Near the top the dome fades away, before the About text reaches it
			const gone = 1 - smooth(0.22, 0.4, sheetTop / H - 0.04);
			hidden = gone >= 1;
			const collapse = smooth(0.12, 0.2, p); // the face collapses into the satellite's dot
			// How visible the satellite is: the glass cards fade out of its way meanwhile
			const sat = smooth(0.18, 0.28, p) * (1 - smooth(0.52, 0.62, p));

			satProgress = Math.round(p * 1000) / 1000;
			boost = Math.round(push * 50) / 50;

			set(haze, 'opacity', f3(rise * (1 - close * 0.5)));
			set(rain, 'opacity', f3(0.22 + rise * 0.78));
			set(rain, 'scale', f3(1 + push * 0.5));
			for (const el of fading) {
				set(el, 'opacity', f3(1 - intro));
				set(el, 'translate', `0 ${(intro * -70).toFixed(1)}px`);
				// Faded-out text must not block grabbing the cards behind it
				set(el, 'pointer-events', intro > 0.5 ? 'none' : 'auto');
			}
			set(hint, 'opacity', f3(1 - intro * 3));
			set(mark, 'translate', `0 ${(my * shift).toFixed(1)}px`);
			set(mark, 'scale', f3(base * (1 + shift * 0.9) * (1 - collapse * 0.97)));
			set(mark, 'opacity', f3(1 - collapse * 0.9));

			const cardOpacity = f3(rise * (1 - sat * 0.58));
			for (const { el, d } of cardEls) {
				const dy = (1 - rise) * 300 * d - push * 480 * d;
				set(
					el,
					'translate',
					`calc(-50% + var(--drag-x, 0px)) calc(-50% + var(--drag-y, 0px) + ${dy.toFixed(1)}px)`
				);
				set(el, 'scale', f3(narrow.matches ? 0.72 + push * 0.25 * d : 1 + push * 0.35 * d));
				set(el, 'opacity', cardOpacity);
			}

			// The light veil and blue rim only exist on screen during the closing transition
			// (only written when they change: a changed attribute makes the browser restyle the scene)
			const closing = close > 0 ? 'true' : 'false';
			if (stage.dataset.closing !== closing) stage.dataset.closing = closing;
			const grab = rise > 0.3 && gone < 1 ? 'on' : 'off';
			if (stage.dataset.cards !== grab) stage.dataset.cards = grab;
			if (close > 0) {
				const rx = Math.round(lerp(W * 1.6, W * 0.62, close));
				const ry = Math.round(lerp(H * 1.8, H * 0.1, close));
				const cy = Math.round(lerp(H * 0.5, -H * 0.06, close) - gone * H * 0.25);
				// The veil and rim are screen-sized layers; only their own ellipse values change, so
				// nothing else on the page has to be restyled
				for (const el of [veil, rim]) {
					set(el, '--rx', `${rx}px`);
					set(el, '--ry', `${ry}px`);
					set(el, '--cy', `${cy}px`);
				}
				set(veil, 'opacity', f3(Math.min(1, close * 40)));
				set(rim, 'opacity', f3(Math.min(1, close * 6) * (1 - gone)));
				// Covers the whole screen as the dome fades away
				set(cover, 'opacity', f3(gone));
			}
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		const onResize = () => {
			measure();
			readBase();
			onScroll();
		};
		measure();
		update();
		addEventListener('scroll', onScroll, { passive: true });
		addEventListener('resize', onResize);
		return () => {
			cancelAnimationFrame(frame);
			removeEventListener('scroll', onScroll);
			removeEventListener('resize', onResize);
		};
	});
</script>

<section id="top" class="hero" bind:this={section}>
	<div class="stage" bind:this={stage}>
		<div class="haze" aria-hidden="true"></div>

		<div class="rain" aria-hidden="true">
			<DigitalRain
				{boost}
				paused={hidden}
				color={theme.current === 'dark' ? '91 147 247' : '37 99 235'}
				head={theme.current === 'dark' ? '#ebf3ff' : '#0b1f4d'}
			/>
		</div>
		<div class="fade" aria-hidden="true"></div>
		<div class="fade-top" aria-hidden="true"></div>

		<!-- 3D pixel satellite: grows out of the dot the face collapses into -->
		<div class="sat-layer" aria-hidden="true">
			<PixelSatellite
				progress={satProgress}
				color={theme.current === 'dark' ? '233 241 255' : '29 63 134'}
			/>
		</div>

		<div class="cards" aria-hidden="true">
			{#each cards as card, i (i)}
				<div
					class="float-card"
					style:--x="{card.x}%"
					style:--y="{card.y}%"
					style:--mx="{card.mx}%"
					style:--my="{card.my}%"
					style:--d={card.d}
					style:z-index={Math.round(card.d * 10)}
					use:draggable
				>
					<div class="float" style:--r="{card.r}deg" style:--t="{6 + (i % 4) * 1.3}s">
						<GlassCard icon={card.icon} size={Math.round(88 * card.d)} />
					</div>
				</div>
			{/each}
		</div>

		<div class="intro">
			<!-- The photo later glides to the centre and shrinks into the satellite -->
			<div class="mark" bind:this={mark}>
				<!-- TVM assembles, then turns into the face on its own (as in the reference) -->
				<LogoMark size={170} assemble glow delay={150} transformAt={1900} />
			</div>
			<p class="chip">{t(hero.badge)}</p>
			<h1 class:quick>
				<!-- prettier-ignore -->
				{#each words as word, i (word)}<span class="word" class:family={i === family} style:--w={i}>{word}</span>{/each}
			</h1>
			<p class="lede">{t(hero.intro)}</p>
			<div class="actions">
				<a class="btn" href="#competitions">
					{t(ui.viewCompetitions)} <span class="arrow" aria-hidden="true">→</span>
				</a>
				<a class="btn ghost" href="#contact">{t(ui.contactMe)}</a>
			</div>
		</div>

		<!-- Blue rim and light page that close in at the end of the scene -->
		<div class="rim" aria-hidden="true"></div>
		<div class="veil" aria-hidden="true"></div>
		<div class="cover" aria-hidden="true"></div>

		<a class="scroll" href="#about" aria-label={t(ui.scroll)}>
			<span class="mouse" aria-hidden="true"><span></span></span>
		</a>
	</div>
</section>

<style>
	.hero {
		position: relative;
		height: 340vh;
		color: var(--text);
	}

	.stage {
		--intro: 0;
		--rise: 0;
		--push: 0;
		--close: 0;
		position: sticky;
		top: 0;
		height: 100svh;
		overflow: hidden;
		background: var(--scene-bg);
		transition: background-color 0.35s;
	}

	.haze {
		position: absolute;
		inset: 0;
		background:
			radial-gradient(ellipse 55% 45% at 50% 65%, rgb(40 100 230 / 0.35), transparent 70%),
			radial-gradient(ellipse 35% 30% at 20% 80%, rgb(40 100 230 / 0.2), transparent 70%),
			radial-gradient(ellipse 35% 30% at 80% 75%, rgb(40 100 230 / 0.2), transparent 70%);
		opacity: calc(var(--rise) * (1 - var(--close) * 0.5));
	}

	/* ---------- Falling code ---------- */

	/* Faint behind the intro, then fills the screen; zooms in while the camera pushes */
	/* Fixed to the largest viewport height, so phone address bars never resize the canvas */
	.rain {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100lvh;
		opacity: calc(0.22 + var(--rise) * 0.78);
		scale: calc(1 + var(--push) * 0.5);
		will-change: scale, opacity;
	}

	/* Fades the rain out towards the bottom (cheaper than a mask on the moving canvas) */
	.fade {
		position: absolute;
		inset: 45% 0 0;
		background: linear-gradient(to bottom, transparent, var(--scene-bg));
		pointer-events: none;
	}

	/* Keeps the top of the screen calm behind the menu bar */
	.fade-top {
		position: absolute;
		inset: 0 0 auto;
		height: 16%;
		background: linear-gradient(to bottom, var(--scene-bg) 25%, transparent);
		pointer-events: none;
	}

	/* ---------- Floating glass cards ---------- */

	.sat-layer {
		position: absolute;
		inset: 0;
		z-index: 1;
		pointer-events: none;
	}

	/* Cards float in front of the logo face and the satellite */
	.cards {
		position: absolute;
		inset: 0;
		z-index: 2;
		pointer-events: none;
	}

	.float-card {
		position: absolute;
		left: var(--x);
		top: var(--y);
		/* Scroll movement plus wherever the visitor has dragged it */
		translate: calc(-50% + var(--drag-x, 0px))
			calc(
				-50% + var(--drag-y, 0px) + (1 - var(--rise)) * 300px * var(--d) - var(--push) * 480px *
					var(--d)
			);
		scale: calc(1 + var(--push) * 0.35 * var(--d));
		opacity: calc(var(--rise) * (1 - var(--sat, 0) * 0.58));
		will-change: translate, scale, opacity;
		cursor: grab;
		pointer-events: auto;
	}

	/* Cards can be grabbed only once they are on screen (not over the intro buttons) */
	.stage:not([data-cards='on']) .float-card {
		pointer-events: none;
	}

	/* Glide back with a little bounce after being dragged */
	.float-card:not(:global(.dragging)) {
		transition:
			--drag-x 0.7s cubic-bezier(0.34, 1.56, 0.64, 1),
			--drag-y 0.7s cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	.float-card:global(.dragging) {
		cursor: grabbing;
		z-index: 40 !important;
	}

	.float {
		rotate: var(--r);
		animation: float var(--t) ease-in-out infinite alternate;
	}

	@keyframes float {
		to {
			translate: 0 -18px;
			rotate: calc(var(--r) * -0.6);
		}
	}

	/* ---------- Intro text ---------- */

	.intro {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 5rem 1.25rem 3rem;
		text-align: center;
		z-index: 1;
		pointer-events: none;
	}

	/* Everything but the logo fades away; the logo stays and transforms */
	.intro > :not(.mark) {
		opacity: calc(1 - var(--intro));
		translate: 0 calc(var(--intro) * -70px);
		will-change: opacity, translate;
	}

	.intro > * {
		pointer-events: auto;
	}

	/* The face glides to the centre, then shrinks into a bright dot that becomes the satellite */
	.mark {
		--base: 1;
		position: relative;
		margin-bottom: 1.5rem;
		color: var(--text);
		translate: 0 calc(var(--my, 0px) * var(--move, 0));
		scale: calc(var(--base) * (1 + var(--move, 0) * 0.9) * (1 - var(--collapse, 0) * 0.97));
		opacity: calc(1 - var(--collapse, 0) * 0.9);
	}

	.chip {
		background: var(--soft-fill);
		box-shadow: none;
		animation: rise 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) 2.5s both;
	}

	h1 {
		margin: 1.1rem 0 0;
		font-size: clamp(2.6rem, 7vw, 5.2rem);
		font-weight: 500;
		line-height: 1.05;
		letter-spacing: -0.045em;
	}

	:global(html[lang='ja']) h1 {
		letter-spacing: 0;
	}

	.word {
		display: inline-block;
		animation: rise 1s cubic-bezier(0.2, 0.7, 0.2, 1) both;
		animation-delay: calc(2.7s + var(--w) * 0.16s);
	}

	/* A space between the English given and family names (Japanese has the ・ instead) */
	:global(html[lang='en']) .word + .word {
		margin-left: 0.25em;
	}

	.quick .word {
		animation-duration: 0.45s;
		animation-delay: calc(var(--w) * 0.06s);
	}

	/* Family name in the blue gradient */
	.family {
		background: linear-gradient(90deg, var(--hl-from), var(--hl-to));
		background-clip: text;
		color: transparent;
	}

	@keyframes rise {
		from {
			opacity: 0;
			translate: 0 0.6em;
			filter: blur(10px);
		}
	}

	.lede {
		max-width: 36rem;
		text-wrap: balance;
		margin: 1.25rem 0 0;
		color: var(--text-muted);
		font-size: 0.98rem;
		animation: rise 1s cubic-bezier(0.2, 0.7, 0.2, 1) 3.2s both;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.8rem;
		margin-top: 1.9rem;
		animation: rise 1s cubic-bezier(0.2, 0.7, 0.2, 1) 3.4s both;
	}

	.btn.ghost {
		background: var(--soft-fill);
		box-shadow: none;
	}

	/* ---------- Closing transition ---------- */

	/* Light page outside a shrinking ellipse: the dark scene becomes a dome and slides away.
	   Both are exactly the size of the screen (bigger layers run graphics cards out of memory,
	   which makes other parts of the page go blank); the script sets the ellipse's size and
	   height (--rx, --ry, --cy). */
	.veil,
	.rim {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.veil {
		z-index: 30;
		background: radial-gradient(
			var(--rx, 100vw) var(--ry, 100vh) at 50% var(--cy, 50%),
			transparent 80%,
			var(--page-bg) 100%
		);
		opacity: 0;
	}

	.rim {
		z-index: 29;
		background: radial-gradient(
			var(--rx, 100vw) var(--ry, 100vh) at 50% var(--cy, 50%),
			transparent 70%,
			rgb(70 140 255 / 0.95) 86%,
			transparent 100%
		);
		opacity: 0;
	}

	/* Fades in over everything once the dome has nearly closed */
	.cover {
		position: absolute;
		inset: 0;
		z-index: 31;
		background: var(--page-bg);
		opacity: 0;
		pointer-events: none;
	}

	.stage:not([data-closing='true']) .veil,
	.stage:not([data-closing='true']) .rim,
	.stage:not([data-closing='true']) .cover {
		display: none;
	}

	/* ---------- Scroll hint ---------- */

	.scroll {
		position: absolute;
		left: 50%;
		bottom: 1.5rem;
		z-index: 20;
		translate: -50% 0;
		opacity: calc(1 - var(--intro) * 3);
	}

	.mouse {
		display: flex;
		justify-content: center;
		width: 22px;
		height: 34px;
		padding-top: 6px;
		border: 1.5px solid var(--border-strong);
		border-radius: 12px;
	}

	.mouse span {
		width: 3px;
		height: 7px;
		border-radius: 2px;
		background: var(--accent);
		animation: wheel 1.6s ease-in-out infinite;
	}

	@keyframes wheel {
		50% {
			translate: 0 8px;
			opacity: 0.2;
		}
	}

	@media (max-width: 700px) {
		.float-card {
			scale: calc(0.72 + var(--push) * 0.25 * var(--d));
		}

		.float-card {
			left: var(--mx);
			top: var(--my);
		}

		.mark {
			--base: 0.8;
			margin-bottom: 0.75rem;
		}
	}

	@media (max-height: 720px) {
		.mark {
			--base: 0.75;
			margin-bottom: 0.5rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.hero {
			height: auto;
		}

		.stage {
			position: relative;
		}

		.float,
		.chip,
		.word,
		.lede,
		.actions,
		.mouse span {
			animation: none;
		}
	}
</style>
