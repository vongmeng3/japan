<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		id: string;
		command: string;
		title: string;
		titleJa: string;
		children: Snippet;
	}

	let { id, command, title, titleJa, children }: Props = $props();
</script>

<section {id} aria-labelledby="{id}-title">
	<p class="command" aria-hidden="true"><span class="prompt">$</span> {command}</p>
	<h2 id="{id}-title">
		<span class="ja" lang="ja">{titleJa}</span>
		<span class="en">{title}</span>
	</h2>
	{@render children()}
</section>

<style>
	section {
		padding: 4.5rem 0 1rem;
		scroll-margin-top: 4rem;
	}

	.command {
		font-family: var(--font-mono);
		font-size: 0.85rem;
		color: var(--text-muted);
		margin: 0 0 0.5rem;
	}

	.prompt {
		color: var(--accent);
	}

	h2 {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.75rem;
		margin: 0 0 2rem;
		font-size: clamp(1.6rem, 4vw, 2.1rem);
	}

	.en {
		font-size: 0.55em;
		font-weight: 500;
		color: var(--text-muted);
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
</style>
