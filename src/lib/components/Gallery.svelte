<!--
	Photo gallery: masonry grid, event filters, and a full-screen viewer.
	Viewer keys: ← / → to browse, Esc to close.
-->
<script lang="ts">
	import { events, photos, type Photo } from '#lib/gallery.ts';
	import { i18n, ui } from '#lib/i18n.svelte.ts';

	const t = i18n.t;

	let filter = $state<string | null>(null);
	const shown = $derived(filter ? photos.filter((p) => p.event === filter) : photos);

	let dialog: HTMLDialogElement;
	let current = $state(0);
	const active = $derived<Photo | undefined>(shown[current]);

	const altText = (photo: Photo, index: number) =>
		photo.alt
			? t(photo.alt)
			: photo.caption
				? t(photo.caption)
				: `${t(ui.gallery.photo)} ${index + 1}`;

	function open(index: number) {
		current = index;
		dialog.showModal();
	}

	function step(by: number) {
		current = (current + by + shown.length) % shown.length;
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowRight') step(1);
		else if (event.key === 'ArrowLeft') step(-1);
	}

	/** Close when the dark area around the photo is clicked. */
	function onBackdropClick(event: MouseEvent) {
		if (event.target === dialog) dialog.close();
	}
</script>

{#if events.length > 1}
	<div class="filters" role="group" aria-label={t(ui.gallery.filterLabel)}>
		<button type="button" aria-pressed={filter === null} onclick={() => (filter = null)}>
			{t(ui.gallery.all)} <span>{photos.length}</span>
		</button>
		{#each events as event (event)}
			<button type="button" aria-pressed={filter === event} onclick={() => (filter = event)}>
				{event} <span>{photos.filter((p) => p.event === event).length}</span>
			</button>
		{/each}
	</div>
{/if}

<ul class="grid">
	{#each shown as photo, i (photo.file)}
		<li>
			<button
				type="button"
				class="tile"
				onclick={() => open(i)}
				aria-label="{t(ui.gallery.open)}: {altText(photo, i)}"
			>
				<img src={photo.src} alt="" loading="lazy" decoding="async" />
				<span class="overlay" aria-hidden="true">
					{#if photo.event}<span class="tag">{photo.event}</span>{/if}
					{#if photo.caption}<span class="caption">{t(photo.caption)}</span>{/if}
					<span class="zoom">⤢</span>
				</span>
			</button>
		</li>
	{/each}
</ul>

<dialog
	bind:this={dialog}
	class="viewer"
	aria-label={active ? altText(active, current) : t(ui.gallery.photo)}
	onkeydown={onKeydown}
	onclick={onBackdropClick}
>
	{#if active}
		<figure>
			<img src={active.src} alt={altText(active, current)} />
			<figcaption>
				<span class="count">{current + 1} / {shown.length}</span>
				{#if active.event}<span class="tag">{active.event}</span>{/if}
				{#if active.caption}<span>{t(active.caption)}</span>{/if}
			</figcaption>
		</figure>
		{#if shown.length > 1}
			<button
				type="button"
				class="nav prev"
				aria-label={t(ui.gallery.previous)}
				onclick={() => step(-1)}
			>
				←
			</button>
			<button
				type="button"
				class="nav next"
				aria-label={t(ui.gallery.next)}
				onclick={() => step(1)}
			>
				→
			</button>
		{/if}
		<button
			type="button"
			class="close"
			aria-label={t(ui.gallery.close)}
			onclick={() => dialog.close()}
		>
			✕
		</button>
	{/if}
</dialog>

<style>
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* ---------- Filters ---------- */

	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-bottom: 1.75rem;
	}

	.filters button {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.4rem 1rem;
		border: 1px solid var(--border-strong);
		border-radius: 999px;
		background: rgb(255 255 255 / 0.03);
		color: var(--text-muted);
		font: inherit;
		font-size: 0.85rem;
		cursor: pointer;
		transition:
			color 0.2s,
			border-color 0.2s,
			background 0.2s;
	}

	.filters button span {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		opacity: 0.7;
	}

	.filters button:hover {
		color: var(--text);
		border-color: var(--accent);
	}

	.filters button[aria-pressed='true'] {
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
	}

	/* ---------- Masonry grid ---------- */

	.grid {
		columns: 3 260px;
		column-gap: 1rem;
	}

	.grid li {
		break-inside: avoid;
		margin-bottom: 1rem;
	}

	.tile {
		position: relative;
		display: block;
		width: 100%;
		padding: 0;
		border: 1px solid var(--border);
		border-radius: 16px;
		overflow: hidden;
		background: var(--surface);
		cursor: zoom-in;
		transition:
			border-color 0.3s,
			box-shadow 0.3s;
	}

	.tile img {
		display: block;
		width: 100%;
		height: auto;
		transition:
			scale 0.6s cubic-bezier(0.2, 0.7, 0.2, 1),
			filter 0.6s;
		filter: saturate(0.9);
	}

	.overlay {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		align-items: flex-start;
		gap: 0.4rem;
		padding: 1rem;
		background: linear-gradient(180deg, transparent 45%, rgb(8 7 10 / 0.85));
		opacity: 0;
		text-align: left;
		transition: opacity 0.3s;
	}

	.tile:hover,
	.tile:focus-visible {
		border-color: var(--accent);
		box-shadow: 0 0 40px rgb(59 123 240 / 0.3);
	}

	.tile:hover img,
	.tile:focus-visible img {
		scale: 1.06;
		filter: saturate(1.1);
	}

	.tile:hover .overlay,
	.tile:focus-visible .overlay {
		opacity: 1;
	}

	.tag {
		padding: 0.1rem 0.6rem;
		border-radius: 999px;
		background: var(--accent);
		color: #fff;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		font-weight: 700;
	}

	.caption {
		color: var(--text);
		font-size: 0.9rem;
	}

	.zoom {
		position: absolute;
		top: 0.75rem;
		right: 0.75rem;
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border-radius: 50%;
		background: rgb(8 7 10 / 0.6);
		color: #fff;
		backdrop-filter: blur(6px);
	}

	/* ---------- Full-screen viewer ---------- */

	.viewer {
		width: 100vw;
		max-width: 100vw;
		height: 100vh;
		max-height: 100vh;
		margin: 0;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--text);
	}

	.viewer::backdrop {
		background: rgb(8 7 10 / 0.92);
		backdrop-filter: blur(8px);
	}

	.viewer[open] {
		display: grid;
		place-items: center;
		animation: fade 0.25s ease-out;
	}

	figure {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1rem;
		margin: 0;
		max-width: min(1200px, 92vw);
	}

	figure img {
		max-width: 100%;
		max-height: 78vh;
		border-radius: 12px;
		box-shadow: 0 30px 80px rgb(0 0 0 / 0.6);
	}

	figcaption {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		font-size: 0.95rem;
	}

	.count {
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.8rem;
	}

	.nav,
	.close {
		position: fixed;
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border: 1px solid var(--border-strong);
		border-radius: 50%;
		background: rgb(20 16 19 / 0.7);
		color: var(--text);
		font-size: 1.1rem;
		cursor: pointer;
		backdrop-filter: blur(10px);
		transition:
			background 0.2s,
			border-color 0.2s;
	}

	.nav:hover,
	.close:hover {
		background: var(--accent);
		border-color: var(--accent);
	}

	.prev {
		left: 1.5rem;
		top: 50%;
		translate: 0 -50%;
	}

	.next {
		right: 1.5rem;
		top: 50%;
		translate: 0 -50%;
	}

	.close {
		top: 1.5rem;
		right: 1.5rem;
	}

	@keyframes fade {
		from {
			opacity: 0;
		}
	}

	@media (max-width: 600px) {
		.prev,
		.next {
			top: auto;
			bottom: 1.5rem;
			translate: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.tile img,
		.viewer[open] {
			transition: none;
			animation: none;
		}
	}
</style>
