<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import { profile } from '#lib/data/profile.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const nav = [
		{ href: '#about', label: '自己紹介' },
		{ href: '#competitions', label: '競技実績' },
		{ href: '#experience', label: '経験' },
		{ href: '#achievements', label: '受賞' },
		{ href: '#skills', label: 'スキル' },
		{ href: '#education', label: '学歴' },
		{ href: '#contact', label: '連絡先' }
	];
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>{profile.name} | {profile.roleJa}</title>
	<meta
		name="description"
		content="Portfolio of {profile.name}, a cybersecurity student and CTF player from Cambodia."
	/>
</svelte:head>

<a class="skip" href="#main">Skip to content</a>

<header>
	<nav class="container" aria-label="Main">
		<a class="brand" href="#top"><span class="prompt">~/</span>vongmeng</a>
		<ul>
			{#each nav as item (item.href)}
				<li><a href={item.href} lang="ja">{item.label}</a></li>
			{/each}
		</ul>
	</nav>
</header>

<main id="main" class="container">
	{@render children()}
</main>

<footer class="container">
	<p>© {new Date().getFullYear()} {profile.name} · Built with SvelteKit & Cloudflare Workers</p>
</footer>

<style>
	:global(:root) {
		--bg: #0b1016;
		--surface: #121a23;
		--border: #223040;
		--text: #e6edf3;
		--text-muted: #8b9bab;
		--accent: #2dd4bf;
		--accent-soft: rgba(45, 212, 191, 0.12);
		--font-sans:
			'Inter', 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Yu Gothic UI', 'Meiryo',
			'Noto Sans JP', system-ui, sans-serif;
		--font-mono: 'Cascadia Code', 'JetBrains Mono', Consolas, ui-monospace, monospace;
		color-scheme: dark;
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
	}

	:global(a) {
		color: var(--accent);
	}

	:global(.container) {
		width: min(1080px, 100% - 2.5rem);
		margin-inline: auto;
	}

	:global(.card) {
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: 12px;
		padding: 1.25rem 1.4rem;
		transition: border-color 0.2s;
	}

	:global(.card:hover) {
		border-color: var(--accent);
	}

	.skip {
		position: absolute;
		left: -999px;
	}

	.skip:focus {
		left: 1rem;
		top: 1rem;
		z-index: 10;
	}

	header {
		position: sticky;
		top: 0;
		z-index: 5;
		background: rgba(11, 16, 22, 0.85);
		backdrop-filter: blur(10px);
		border-bottom: 1px solid var(--border);
	}

	nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: 3.75rem;
	}

	.brand {
		font-family: var(--font-mono);
		font-weight: 700;
		color: var(--text);
		text-decoration: none;
	}

	.prompt {
		color: var(--accent);
	}

	nav ul {
		display: flex;
		gap: 1.25rem;
		list-style: none;
		margin: 0;
		padding: 0;
		overflow-x: auto;
	}

	nav ul a {
		color: var(--text-muted);
		text-decoration: none;
		font-size: 0.9rem;
		white-space: nowrap;
	}

	nav ul a:hover {
		color: var(--accent);
	}

	footer {
		margin-top: 5rem;
		padding: 2rem 0;
		border-top: 1px solid var(--border);
		color: var(--text-muted);
		font-size: 0.85rem;
		text-align: center;
	}

	@media (max-width: 720px) {
		nav {
			flex-direction: column;
			align-items: flex-start;
			gap: 0.25rem;
			padding: 0.6rem 0;
		}

		nav ul {
			width: 100%;
			gap: 1rem;
		}
	}
</style>
