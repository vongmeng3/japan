<script lang="ts">
	import type { Snippet } from 'svelte';
	import { i18n, type Text } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';

	interface Props {
		id: string;
		/** Small number shown in the chip above the title, e.g. "04". */
		index: string;
		title: Text;
		/** Optional sentence under the title. */
		lead?: Text;
		children: Snippet;
	}

	let { id, index, title, lead, children }: Props = $props();
</script>

<section {id} aria-labelledby="{id}-title">
	<div class="container">
		<header use:reveal>
			<p class="chip"><span>{index}</span> <span lang={i18n.other}>{i18n.alt(title)}</span></p>
			<h2 id="{id}-title" class="headline">{i18n.t(title)}</h2>
			{#if lead}<p class="lead">{i18n.t(lead)}</p>{/if}
		</header>
		<div use:reveal={120}>
			{@render children()}
		</div>
	</div>
</section>

<style>
	section {
		position: relative;
		padding: 7rem 0 1rem;
		scroll-margin-top: 3rem;
	}

	header {
		margin-bottom: 3rem;
		text-align: center;
	}

	.chip span:first-child {
		color: var(--accent);
		font-family: var(--font-mono);
	}

	.lead {
		max-width: 36rem;
		margin: 1rem auto 0;
		color: var(--text-muted);
		font-size: 0.95rem;
	}
</style>
