<script lang="ts">
	import type { Entry } from '#lib/data/profile.ts';
	import { i18n } from '#lib/i18n.svelte.ts';

	interface Props {
		entries: Entry[];
		/** Show entries as a vertical timeline instead of a card grid. */
		timeline?: boolean;
	}

	let { entries, timeline = false }: Props = $props();
</script>

<ul class:timeline class:grid={!timeline}>
	{#each entries as entry (entry)}
		<li class="card">
			<h3>{i18n.t(entry.title)}</h3>
			{#if entry.place || entry.period}
				<p class="meta">
					{#if entry.place}<span>{i18n.t(entry.place)}</span>{/if}
					{#if entry.period}<span class="period">{i18n.t(entry.period)}</span>{/if}
				</p>
			{/if}
			{#if entry.description}
				<p class="desc">{i18n.t(entry.description)}</p>
			{/if}
		</li>
	{/each}
</ul>

<style>
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 1rem;
	}

	.timeline {
		display: grid;
		gap: 1rem;
		border-left: 2px solid var(--border);
		padding-left: 1.5rem;
	}

	.timeline .card {
		position: relative;
	}

	.timeline .card::before {
		content: '';
		position: absolute;
		left: calc(-1.5rem - 7px);
		top: 1.4rem;
		width: 12px;
		height: 12px;
		border-radius: 50%;
		background: var(--accent);
		box-shadow: 0 0 0 4px var(--bg);
	}

	h3 {
		margin: 0;
		font-size: 1.05rem;
	}

	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		margin: 0.4rem 0 0;
		font-size: 0.9rem;
		color: var(--text-muted);
	}

	.period {
		font-family: var(--font-mono);
		color: var(--accent);
	}

	.desc {
		margin: 0.6rem 0 0;
		font-size: 0.95rem;
	}
</style>
