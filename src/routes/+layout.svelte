<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import { onMount } from 'svelte';
	import LogoMark from '#lib/components/LogoMark.svelte';
	import FooterPixels from '#lib/components/FooterPixels.svelte';
	import PixelAngkor from '#lib/components/PixelAngkor.svelte';
	import PixelFuji from '#lib/components/PixelFuji.svelte';
	import Wordmark from '#lib/components/Wordmark.svelte';
	import LanguageToggle from '#lib/components/LanguageToggle.svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import { profile } from '#lib/data/profile.ts';
	import { photos } from '#lib/gallery.ts';
	import { i18n, ui } from '#lib/i18n.svelte.ts';
	import { theme } from '#lib/theme.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// "gallery" is listed only once photos have been added to src/lib/assets/gallery/.
	const sections = [
		'about',
		'competitions',
		'experience',
		...(photos.length > 0 ? (['gallery'] as const) : []),
		'achievements',
		'skills',
		'education',
		'contact'
	] as const;

	/** After scrolling past the top, the link list folds into a menu button (as in the reference). */
	let scrolled = $state(false);
	let menuOpen = $state(false);

	onMount(() => {
		i18n.restore();
		theme.restore();

		// A reload always starts from the opening scene: no restored scroll position, no #section.
		history.scrollRestoration = 'manual';
		if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
		scrollTo(0, 0);
		requestAnimationFrame(() => scrollTo(0, 0));

		let frame = 0;
		const update = () => {
			frame = 0;
			scrolled = scrollY > 120;
			if (!scrolled) menuOpen = false;
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		update();
		addEventListener('scroll', onScroll, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			removeEventListener('scroll', onScroll);
		};
	});

	// Keep <html lang> in sync so browsers and screen readers use the right language.
	$effect(() => {
		document.documentElement.lang = i18n.lang;
	});

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') menuOpen = false;
	}
</script>

<svelte:window onkeydown={onKeydown} />

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>{profile.name} | {i18n.t(profile.role)}</title>
	<meta name="description" content={i18n.t(ui.description)} />
	<meta name="theme-color" content={theme.current === 'dark' ? '#06080d' : '#f5f7fa'} />
</svelte:head>

<a class="skip" href="#main">{i18n.t(ui.skip)}</a>

<header class:scrolled>
	<nav class="bar" aria-label="Main">
		<a class="brand" href="#top" aria-label={profile.name}>
			<LogoMark size={40} face />
			<span class="brand-name"><Wordmark /></span>
		</a>

		<div class="capsule">
			<ul class="links">
				{#each sections as id (id)}
					<li><a href="#{id}">{i18n.t(ui.nav[id])}</a></li>
				{/each}
			</ul>

			<button
				class="menu-button"
				type="button"
				aria-expanded={menuOpen}
				aria-controls="site-menu"
				aria-label={i18n.t(ui.menu)}
				onclick={() => (menuOpen = !menuOpen)}
			>
				<span></span><span></span>
			</button>

			<LanguageToggle />
			<ThemeToggle />

			<a class="cta" href="#contact">
				{i18n.t(ui.contactMe)}
				<span class="cta-arrow" aria-hidden="true">→</span>
			</a>
		</div>

		{#if menuOpen}
			<ul id="site-menu" class="dropdown">
				{#each sections as id, i (id)}
					<li>
						<a href="#{id}" onclick={() => (menuOpen = false)}>
							<span class="num">{String(i + 1).padStart(2, '0')}</span>
							{i18n.t(ui.nav[id])}
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	</nav>
</header>

<main id="main">
	{@render children()}
</main>

<footer>
	<!-- Pixel sky and water behind everything -->
	<FooterPixels dark={theme.current === 'dark'} />
	<!-- Cambodia on the left, Japan on the right -->
	<div class="scene left">
		<PixelAngkor label={i18n.t(ui.angkorArt)} />
	</div>
	<div class="foot-main">
		<LogoMark size={52} face glow />
		<p>© {new Date().getFullYear()} {profile.name} · {i18n.t(ui.footer)}</p>
	</div>
	<div class="scene right">
		<PixelFuji dark={theme.current === 'dark'} label={i18n.t(ui.japanArt)} />
	</div>
</footer>

<style>
	/* ---------- Colour themes ---------- */

	:global(:root),
	:global(html[data-theme='light']) {
		--bg: #f5f7fa;
		--bg-2: #eef2f7;
		--surface: #ffffff;
		--surface-2: #f8fafc;
		--border: rgb(15 35 75 / 0.08);
		--border-strong: rgb(15 35 75 / 0.15);
		--text: #12224a;
		--text-muted: #5d6b84;
		--accent: #3b7bf0;
		--accent-strong: #2563eb;
		--accent-soft: rgb(59 123 240 / 0.1);
		--glow: rgb(59 123 240 / 0.45);
		--grid: rgb(15 35 75 / 0.05);
		--shadow: 0 1px 2px rgb(15 35 75 / 0.04), 0 14px 36px rgb(15 35 75 / 0.07);
		color-scheme: light;
	}

	/* The page colour of the current theme, plus colours for the opening scene and contact */
	:global(:root) {
		--page-bg: #f5f7fa;
		--scene-bg: #e8eef8;
		--rain: 37 99 235;
		--rain-head: #0b1f4d;
		--hl-from: #2563eb;
		--hl-to: #7c5cff;
		--soft-fill: rgb(255 255 255 / 0.7);
		--glass-bg:
			linear-gradient(150deg, rgb(255 255 255 / 0.9), rgb(255 255 255 / 0.5) 50%),
			rgb(225 235 252 / 0.6);
		--glass-border: rgb(59 123 240 / 0.28);
		--glass-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.9), 0 0 24px rgb(59 123 240 / 0.15),
			0 18px 36px rgb(15 35 75 / 0.14);
		--metal-1: #1d3f86;
		--metal-2: #6a8fd6;
		--metal-3: #2b55b0;
	}

	:global(html[data-theme='dark']) {
		--page-bg: #06080d;
		--scene-bg: #02040a;
		--rain: 91 147 247;
		--rain-head: #ebf3ff;
		--hl-from: #9cc0ff;
		--hl-to: #ffffff;
		--soft-fill: rgb(255 255 255 / 0.05);
		--glass-bg:
			linear-gradient(150deg, rgb(255 255 255 / 0.18), rgb(255 255 255 / 0.03) 45%),
			linear-gradient(330deg, rgb(90 150 255 / 0.18), transparent 50%), rgb(10 18 34 / 0.45);
		--glass-border: rgb(180 210 255 / 0.35);
		--glass-shadow:
			inset 0 0 22px rgb(120 170 255 / 0.25), inset 0 1px 0 rgb(255 255 255 / 0.35),
			0 0 30px rgb(59 123 240 / 0.25), 0 20px 40px rgb(0 0 0 / 0.45);
		--metal-1: #ffffff;
		--metal-2: #8e9bb3;
		--metal-3: #e9eef7;
	}

	/* Dark theme */
	:global(html[data-theme='dark']) {
		--bg: #06080d;
		--bg-2: #0a0e15;
		--surface: #0e131c;
		--surface-2: #121926;
		--border: rgb(255 255 255 / 0.08);
		--border-strong: rgb(255 255 255 / 0.15);
		--text: #eef3fb;
		--text-muted: #8f9bb0;
		--accent: #5b93f7;
		--accent-strong: #3b7bf0;
		--accent-soft: rgb(91 147 247 / 0.13);
		--glow: rgb(91 147 247 / 0.5);
		--grid: rgb(255 255 255 / 0.035);
		--shadow: 0 1px 2px rgb(0 0 0 / 0.3), 0 14px 36px rgb(0 0 0 / 0.35);
		color-scheme: dark;
	}

	:global(:root) {
		--font-sans:
			'Inter', 'Segoe UI Variable Display', 'Segoe UI', 'Hiragino Sans',
			'Hiragino Kaku Gothic ProN', 'Yu Gothic UI', 'Meiryo', 'Noto Sans JP', system-ui, sans-serif;
		--font-mono: 'JetBrains Mono', 'Cascadia Code', Consolas, ui-monospace, monospace;
		--radius: 18px;
	}

	:global(*, *::before, *::after) {
		box-sizing: border-box;
	}

	:global(html) {
		scroll-behavior: smooth;
	}

	:global(body) {
		margin: 0;
		background: var(--bg);
		color: var(--text);
		font-family: var(--font-sans);
		line-height: 1.7;
		-webkit-font-smoothing: antialiased;
		/* Decorations (glows, spheres) may extend past the edges; never scroll sideways. */
		overflow-x: clip;
		transition:
			background-color 0.35s,
			color 0.35s;
	}

	:global(::selection) {
		background: var(--accent);
		color: #fff;
	}

	:global(a) {
		color: var(--accent);
	}

	:global(.container) {
		width: min(1120px, 100% - 2.5rem);
		margin-inline: auto;
	}

	/* Small "• Label" chip above headings, as in the reference */
	:global(.chip) {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		margin: 0;
		padding: 0.2rem 0.75rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		color: var(--text-muted);
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.01em;
		box-shadow: var(--shadow);
	}

	:global(.chip::before) {
		content: '';
		width: 5px;
		height: 5px;
		border-radius: 50%;
		background: var(--accent);
	}

	/* Big, tight headline */
	:global(.headline) {
		margin: 1rem 0 0;
		font-size: clamp(2.1rem, 4.8vw, 3.4rem);
		font-weight: 500;
		line-height: 1.12;
		letter-spacing: -0.035em;
	}

	:global(html[lang='ja'] .headline) {
		letter-spacing: -0.01em;
		line-height: 1.25;
	}

	:global(.headline .hl) {
		color: var(--accent);
	}

	:global(.card) {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 1.4rem 1.5rem;
		box-shadow: var(--shadow);
		transition:
			border-color 0.25s,
			transform 0.25s,
			background-color 0.35s;
	}

	:global(.card:hover) {
		border-color: rgb(91 147 247 / 0.45);
		transform: translateY(-3px);
	}

	/* Scroll-reveal: elements using the `reveal` action fade up when they enter the screen. */
	:global(.reveal) {
		opacity: 0;
		translate: 0 16px;
		transition:
			opacity 0.5s cubic-bezier(0.2, 0.7, 0.2, 1),
			translate 0.55s cubic-bezier(0.2, 0.7, 0.2, 1);
		transition-delay: var(--reveal-delay, 0ms);
	}

	:global(.reveal.in) {
		opacity: 1;
		translate: 0 0;
		filter: none;
	}

	/* Headings write themselves in from left to right, with a soft blurred edge (as in the reference) */
	:global(.reveal.headline),
	:global(.reveal .headline) {
		mask-image: linear-gradient(90deg, #000 42%, transparent 58%);
		mask-size: 260% 100%;
		mask-position: 100% 0;
		transition:
			mask-position 0.85s cubic-bezier(0.25, 0.7, 0.2, 1) var(--reveal-delay, 0ms),
			opacity 0.5s var(--reveal-delay, 0ms),
			translate 0.55s var(--reveal-delay, 0ms);
	}

	:global(.reveal.in.headline),
	:global(.reveal.in .headline) {
		mask-position: 0 0;
	}

	/* Glossy blue button */
	:global(.btn) {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.7rem 1.35rem;
		border: 1px solid rgb(255 255 255 / 0.25);
		border-radius: 999px;
		background: linear-gradient(180deg, #6ea2ff, var(--accent-strong));
		color: #fff;
		font-size: 0.9rem;
		font-weight: 500;
		text-decoration: none;
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.35),
			0 8px 24px rgb(59 123 240 / 0.35);
		transition:
			box-shadow 0.25s,
			translate 0.25s;
	}

	:global(.btn:hover) {
		translate: 0 -1px;
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.35),
			0 12px 32px rgb(59 123 240 / 0.5);
	}

	/* Quiet outline button */
	:global(.btn.ghost) {
		border-color: var(--border-strong);
		background: var(--surface);
		color: var(--text);
		box-shadow: var(--shadow);
	}

	:global(.btn.ghost:hover) {
		border-color: var(--accent);
	}

	:global(.btn .arrow) {
		transition: translate 0.25s;
	}

	:global(.btn:hover .arrow) {
		translate: 3px 0;
	}

	@media (prefers-reduced-motion: reduce) {
		:global(html) {
			scroll-behavior: auto;
		}

		:global(.reveal) {
			opacity: 1;
			translate: none;
			filter: none;
			transition: none;
		}

		:global(.reveal.headline),
		:global(.reveal .headline) {
			mask-image: none;
		}
	}

	.skip {
		position: absolute;
		left: -999px;
	}

	.skip:focus {
		left: 1rem;
		top: 1rem;
		z-index: 20;
	}

	/* ---------- Floating header ---------- */

	header {
		position: fixed;
		inset: 0 0 auto;
		z-index: 10;
		padding: 1rem 0;
		pointer-events: none;
		color: var(--text);
		transition: padding 0.3s;
	}

	header.scrolled {
		padding: 0.6rem 0;
	}

	.bar {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		width: min(1200px, 100% - 2rem);
		margin-inline: auto;
	}

	.bar > * {
		pointer-events: auto;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		padding: 0.3rem 0.8rem 0.3rem 0.4rem;
		border-radius: 999px;
		color: var(--text);
		text-decoration: none;
		transition: background-color 0.3s;
	}

	header.scrolled .brand {
		background: color-mix(in srgb, var(--surface) 75%, transparent);
		backdrop-filter: blur(16px);
	}

	.brand-name {
		font-size: 0.85rem;
		font-weight: 600;
		letter-spacing: 0.02em;
	}

	.capsule {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.3rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: color-mix(in srgb, var(--surface) 75%, transparent);
		backdrop-filter: blur(16px);
		box-shadow: var(--shadow);
		transition: background-color 0.3s;
	}

	.links {
		display: flex;
		gap: 0.1rem;
		margin: 0;
		padding: 0 0.3rem;
		list-style: none;
	}

	.links a {
		display: block;
		padding: 0.35rem 0.7rem;
		border-radius: 999px;
		color: var(--text-muted);
		font-size: 0.8rem;
		font-weight: 500;
		text-decoration: none;
		white-space: nowrap;
		transition:
			color 0.2s,
			background 0.2s;
	}

	.links a:hover {
		color: var(--text);
		background: var(--accent-soft);
	}

	.menu-button {
		display: none;
		flex-direction: column;
		justify-content: center;
		gap: 5px;
		width: 40px;
		height: 34px;
		padding: 0 10px;
		border: 0;
		border-radius: 999px;
		background: transparent;
		cursor: pointer;
	}

	.menu-button span {
		height: 1.5px;
		border-radius: 2px;
		background: var(--text);
		transition:
			rotate 0.25s,
			translate 0.25s,
			width 0.25s;
	}

	.menu-button span:last-child {
		width: 60%;
	}

	.menu-button[aria-expanded='true'] span:first-child {
		translate: 0 3.25px;
		rotate: 45deg;
	}

	.menu-button[aria-expanded='true'] span:last-child {
		width: 100%;
		translate: 0 -3.25px;
		rotate: -45deg;
	}

	.cta {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.4rem 0.95rem;
		border: 1px solid rgb(255 255 255 / 0.25);
		border-radius: 999px;
		background: linear-gradient(180deg, #6ea2ff, #2563eb);
		color: #fff;
		font-size: 0.78rem;
		font-weight: 500;
		text-decoration: none;
		white-space: nowrap;
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.35),
			0 6px 18px rgb(59 123 240 / 0.35);
	}

	.cta-arrow {
		transition: translate 0.25s;
	}

	.cta:hover .cta-arrow {
		translate: 3px 0;
	}

	/* Folded state: links hide, menu button appears */
	header.scrolled .links {
		display: none;
	}

	header.scrolled .menu-button {
		display: flex;
	}

	.dropdown {
		position: absolute;
		top: calc(100% + 0.6rem);
		right: 0;
		min-width: 240px;
		margin: 0;
		padding: 0.5rem;
		list-style: none;
		border: 1px solid var(--border);
		border-radius: 18px;
		background: color-mix(in srgb, var(--surface) 92%, transparent);
		backdrop-filter: blur(16px);
		box-shadow: var(--shadow);
		animation: drop 0.25s ease-out;
	}

	.dropdown a {
		display: flex;
		align-items: baseline;
		gap: 0.9rem;
		padding: 0.55rem 0.9rem;
		border-radius: 12px;
		color: var(--text);
		font-size: 0.92rem;
		text-decoration: none;
	}

	.dropdown a:hover {
		background: var(--accent-soft);
	}

	.num {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--accent);
	}

	@keyframes drop {
		from {
			opacity: 0;
			translate: 0 -8px;
		}
	}

	/* Own stacking layer, so the fixed particle canvas (z-index −1) stays behind the content */
	main {
		position: relative;
		isolation: isolate;
	}

	footer {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: end;
		gap: 1.5rem;
		position: relative;
		overflow: hidden;
		padding: 2.5rem clamp(1rem, 4vw, 3rem) 1.5rem;
		/* No border: the footer fades in from the colour of the contact section above it, so there
		   is no hard line.
		   Follows the theme: soft grey-blue in light mode, near-black in dark mode. */
		background: linear-gradient(to bottom, var(--scene-bg, var(--bg)), var(--bg-2) 6rem);
		color: var(--text-muted);
		transition: background-color 0.35s;
		font-size: 0.8rem;
		text-align: center;
	}

	footer p {
		margin: 0;
	}

	/* Content sits above the pixel background */
	.foot-main,
	.scene {
		position: relative;
		z-index: 1;
	}

	/* Logo and text up in the sky, above the water */
	.foot-main {
		display: flex;
		flex-direction: column;
		align-self: start;
		align-items: center;
		gap: 0.75rem;
	}

	.scene.left {
		justify-self: start;
	}

	.scene.right {
		justify-self: end;
	}

	/* Phones: the text on top, the two scenes side by side underneath */
	@media (max-width: 860px) {
		footer {
			grid-template-columns: 1fr 1fr;
			gap: 1rem;
		}

		.foot-main {
			grid-column: 1 / -1;
			order: -1;
			padding-bottom: 0;
		}
	}

	@media (max-width: 1180px) {
		.links {
			display: none;
		}

		.menu-button {
			display: flex;
		}
	}

	@media (max-width: 560px) {
		.brand-name,
		.cta {
			display: none;
		}
	}

	/* Frosted-glass blur is costly while the page scrolls underneath: phones and slow devices
	   get a nearly solid background instead */
	@media (max-width: 767px) {
		header.scrolled .brand,
		.capsule,
		.dropdown {
			background: color-mix(in srgb, var(--surface) 94%, transparent);
			backdrop-filter: none;
		}
	}

	:global(html[data-perf='lite']) header.scrolled .brand,
	:global(html[data-perf='lite']) .capsule,
	:global(html[data-perf='lite']) .dropdown {
		background: color-mix(in srgb, var(--surface) 94%, transparent);
		backdrop-filter: none;
	}
</style>
