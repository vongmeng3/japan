<script lang="ts">
	import { i18n } from '#lib/i18n.svelte.ts';
	import { theme } from '#lib/theme.svelte.ts';

	const label = $derived(
		theme.current === 'dark'
			? i18n.t({ ja: 'ライトモードに切り替え', en: 'Switch to light mode' })
			: i18n.t({ ja: 'ダークモードに切り替え', en: 'Switch to dark mode' })
	);
</script>

<button type="button" class="theme" aria-label={label} title={label} onclick={() => theme.toggle()}>
	<!-- Sun (shown in dark mode) -->
	<svg class="sun" viewBox="0 0 24 24" aria-hidden="true">
		<circle cx="12" cy="12" r="4.2" />
		<path
			d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"
		/>
	</svg>
	<!-- Moon (shown in light mode) -->
	<svg class="moon" viewBox="0 0 24 24" aria-hidden="true">
		<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
	</svg>
</button>

<style>
	.theme {
		position: relative;
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		padding: 0;
		border: 1px solid var(--border);
		border-radius: 50%;
		background: var(--surface);
		color: var(--text);
		cursor: pointer;
		transition:
			border-color 0.2s,
			color 0.2s;
	}

	.theme:hover {
		border-color: var(--accent);
		color: var(--accent);
	}

	.theme:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	svg {
		position: absolute;
		width: 17px;
		height: 17px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
		transition:
			opacity 0.3s,
			rotate 0.4s,
			scale 0.3s;
	}

	.sun {
		opacity: 0;
		rotate: -90deg;
		scale: 0.6;
	}

	:global(html[data-theme='dark']) .sun {
		opacity: 1;
		rotate: 0deg;
		scale: 1;
	}

	:global(html[data-theme='dark']) .moon {
		opacity: 0;
		rotate: 90deg;
		scale: 0.6;
	}
</style>
