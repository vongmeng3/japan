<script lang="ts">
	import { i18n, ui, type Lang } from '#lib/i18n.svelte.ts';

	const options: { lang: Lang; label: string }[] = [
		{ lang: 'ja', label: 'JP' },
		{ lang: 'en', label: 'EN' }
	];
</script>

<div class="toggle" role="group" aria-label={i18n.t(ui.switchLabel)}>
	{#each options as option (option.lang)}
		<button
			type="button"
			lang={option.lang}
			aria-pressed={i18n.lang === option.lang}
			onclick={() => i18n.set(option.lang)}
		>
			{option.label}
		</button>
	{/each}
</div>

<style>
	.toggle {
		display: inline-flex;
		padding: 3px;
		border-radius: 999px;
		background: var(--accent-soft);
	}

	button {
		padding: 0.25rem 0.75rem;
		border: 0;
		border-radius: 999px;
		background: transparent;
		color: var(--text-muted);
		font: inherit;
		font-size: 0.75rem;
		font-weight: 600;
		cursor: pointer;
		transition:
			background 0.2s,
			color 0.2s;
	}

	button:hover {
		color: var(--text);
	}

	button[aria-pressed='true'] {
		background: var(--accent);
		color: #fff;
		box-shadow: 0 4px 14px rgb(59 123 240 / 0.4);
	}

	button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
</style>
