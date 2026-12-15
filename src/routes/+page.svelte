<script lang="ts">
	import { onMount } from 'svelte';
	import CircuitField from '#lib/components/CircuitField.svelte';
	import EntryList from '#lib/components/EntryList.svelte';
	import Gallery from '#lib/components/Gallery.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import PixelSky from '#lib/components/PixelSky.svelte';
	import PixelPortrait from '#lib/components/PixelPortrait.svelte';
	import CountUp from '#lib/components/CountUp.svelte';
	import GlassCard, { type GlassIcon } from '#lib/components/GlassCard.svelte';
	import Section from '#lib/components/Section.svelte';
	import {
		profile,
		hero,
		competitions,
		experience,
		achievements,
		certifications,
		education,
		skills,
		languages,
		galleryLead
	} from '#lib/data/profile.ts';
	import { i18n, ui } from '#lib/i18n.svelte.ts';
	import { reveal } from '#lib/reveal.ts';
	import { draggable } from '#lib/drag.ts';
	import { photos } from '#lib/gallery.ts';
	import { theme } from '#lib/theme.svelte.ts';

	/** The gallery only appears once photos are added; later section numbers shift by one. */
	const hasGallery = photos.length > 0;
	const num = (base: number) => String(base + (hasGallery && base >= 4 ? 1 : 0)).padStart(2, '0');
	const two = (n: number) => String(n).padStart(2, '0');

	const t = i18n.t;

	/** How far you have read from the About section to the end (drives the circuit background). */
	let sheet: HTMLElement;
	let circuitProgress = $state(0);

	onMount(() => {
		let top = 0;
		let height = 1;
		// Measured on resize only, so scrolling never forces a layout
		const measure = () => {
			top = sheet.getBoundingClientRect().top + scrollY;
			height = Math.max(1, sheet.offsetHeight);
		};
		let frame = 0;
		const update = () => {
			frame = 0;
			const p = (scrollY + innerHeight - top) / height;
			circuitProgress = Math.round(Math.min(1, Math.max(0, p)) * 400) / 400;
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		const ro = new ResizeObserver(() => {
			measure();
			onScroll();
		});
		ro.observe(sheet);
		measure();
		update();
		addEventListener('scroll', onScroll, { passive: true });
		return () => {
			ro.disconnect();
			cancelAnimationFrame(frame);
			removeEventListener('scroll', onScroll);
		};
	});

	/** Square grid behind the portrait; some squares softly light up (as in the reference). */
	const cells = Array.from({ length: 48 }, (_, i) => (i * 37) % 13);

	/** Glass cards floating around the contact band (`mx`/`my`: phone position, in a row below the text). */
	const contactCards: {
		x: number;
		y: number;
		mx: number;
		my: number;
		size: number;
		r: number;
		icon: GlassIcon;
	}[] = [
		{ x: 11, y: 42, mx: 13, my: 91, size: 80, r: -12, icon: 'lock' },
		{ x: 88, y: 36, mx: 87, my: 90, size: 90, r: 10, icon: 'shield' },
		{ x: 13, y: 87, mx: 38, my: 93, size: 62, r: 16, icon: 'terminal' },
		{ x: 87, y: 86, mx: 62, my: 92, size: 68, r: -14, icon: 'flag' }
	];

	const photoAlt = $derived(
		i18n.lang === 'ja' ? `${profile.name}の写真` : `Photo of ${profile.name}`
	);
</script>

<Hero />

<!-- Everything between the opening scene and the contact section sits on this sheet -->
<div class="sheet" bind:this={sheet}>
	<!-- Dot-matrix circuit that grows behind the content as you scroll down the page -->
	<div class="circuit" aria-hidden="true">
		<CircuitField
			progress={circuitProgress}
			color={theme.current === 'dark' ? '233 241 255' : '59 123 240'}
		/>
	</div>

	<!-- 01 · About -->
	<section id="about" class="about container" aria-labelledby="about-title">
		<div class="about-grid" class:with-photo={!!profile.photo}>
			<div class="about-text">
				<span class="vline" aria-hidden="true"></span>
				<p class="chip" use:reveal>
					<span class="idx">01</span>
					{t(ui.sections.about)}
				</p>
				<h2 id="about-title" class="headline statement" use:reveal={100}>{t(hero.statement)}</h2>
				{#each profile.about as paragraph, i (i)}
					<p class="body" use:reveal={150 + i * 80}>{t(paragraph)}</p>
				{/each}
			</div>

			{#if profile.photo}
				<figure class="portrait" use:reveal={200}>
					<div class="cells" aria-hidden="true">
						{#each cells as k, i (i)}<span style:--k={k}></span>{/each}
					</div>
					<span class="halo" aria-hidden="true"></span>
					<!-- Shockwave ring and flash when the card bursts onto the screen -->
					<span class="boom" aria-hidden="true"></span>
					<div class="portrait-card">
						<div class="portrait-head">
							<strong>{profile.name}</strong>
							<span lang="ja">{profile.nameJa}</span>
						</div>
						<!-- Builds itself out of pixels as it scrolls into view -->
						<PixelPortrait
							src={profile.photo}
							alt={photoAlt}
							width={420}
							height={540}
							ink={theme.current === 'dark' ? '160 195 255' : '37 99 235'}
							paper={theme.current === 'dark' ? '#0e131c' : '#ffffff'}
						/>
					</div>
					<figcaption class="bubble">{t(profile.role)} · AUPP</figcaption>
				</figure>
			{/if}
		</div>

		<dl class="stats" use:reveal>
			{#each hero.stats as stat (stat.value + t(stat.label))}
				<div class="stat">
					<dt>{t(stat.label)}</dt>
					<dd><CountUp value={stat.value} /></dd>
				</div>
			{/each}
		</dl>
	</section>

	<!-- 02 · Competitions -->
	<section id="competitions" class="container comp" aria-labelledby="competitions-title">
		<header class="center" use:reveal>
			<p class="chip">
				<span class="idx">02</span>
				{i18n.alt(ui.sections.competitions)}
			</p>
			<h2 id="competitions-title" class="headline">
				<span class="hl">CTF</span>
				{t(ui.sections.competitions).replace('CTF ', '')}
			</h2>
			<p class="lead">{t(ui.competitionsLead)}</p>
		</header>

		<div class="comp-grid">
			{#each competitions as ctf, i (ctf)}
				<article class="comp-card" use:reveal={i * 120}>
					<div class="comp-visual" aria-hidden="true">
						<span class="term">$ ./capture --flag</span>
						<span class="result" class:award={ctf.highlight}>
							{ctf.result ? t(ctf.result) : 'CTF'}
						</span>
						{#if ctf.categories?.length}
							<span class="cats">
								{#each ctf.categories as cat (cat)}<span>{cat}</span>{/each}
							</span>
						{/if}
					</div>
					<div class="comp-body">
						<p class="chip">{ctf.year ? t(ctf.year) : two(i + 1)}</p>
						<h3>{t(ctf.name)}</h3>
						{#if ctf.organizer}<p class="organizer">{t(ctf.organizer)}</p>{/if}
						<p class="desc">{t(ctf.description)}</p>
						{#if ctf.team || ctf.result}
							<dl class="facts">
								{#if ctf.team}<div>
										<dt>{t(ui.team)}</dt>
										<dd>{t(ctf.team)}</dd>
									</div>{/if}
								{#if ctf.result}<div>
										<dt>{t(ui.result)}</dt>
										<dd class:award={ctf.highlight}>{t(ctf.result)}</dd>
									</div>{/if}
							</dl>
						{/if}
					</div>
				</article>
			{/each}
		</div>
	</section>

	<!-- 03 · Experience — numbered columns on a tinted panel -->
	<section id="experience" class="container" aria-labelledby="experience-title">
		<div class="panel gridded">
			<p class="chip" use:reveal>
				<span class="idx">03</span>
				{i18n.alt(ui.sections.experience)}
			</p>
			<h2 id="experience-title" class="headline" use:reveal={100}>
				{t(ui.sections.experience)}
			</h2>
			<p class="panel-lead" use:reveal={150}>{t(hero.experienceLead)}</p>

			<div class="progress" aria-hidden="true"><span></span></div>

			<ol class="steps">
				{#each experience as entry, i (entry)}
					<li use:reveal={i * 90}>
						<span class="big-num" aria-hidden="true">{two(i + 1)}</span>
						<h3>{t(entry.title)}</h3>
						{#if entry.place}<p class="place">{t(entry.place)}</p>{/if}
						{#if entry.description}<p class="desc">{t(entry.description)}</p>{/if}
					</li>
				{/each}
			</ol>
		</div>
	</section>

	{#if hasGallery}
		<Section id="gallery" index="04" title={ui.sections.gallery} lead={galleryLead}>
			<Gallery />
		</Section>
	{/if}

	<Section id="achievements" index={num(4)} title={ui.sections.achievements}>
		<div class="two-col">
			<div>
				<h3 class="sub">{t(ui.awards)}</h3>
				<ul class="rows">
					{#each achievements as entry (entry)}
						<li>
							<span class="icon" aria-hidden="true">
								<svg viewBox="0 0 24 24">
									<path d="M8 4h8v5a4 4 0 0 1-8 0Z" /><path
										d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7"
									/>
								</svg>
							</span>
							<span>
								<strong>{t(entry.title)}</strong>
								{#if entry.place || entry.description}
									<small>{t(entry.place ?? entry.description ?? '')}</small>
								{/if}
							</span>
						</li>
					{/each}
				</ul>
			</div>
			<div>
				<h3 class="sub">{t(ui.sections.certifications)}</h3>
				<ul class="rows">
					{#each certifications as entry (entry)}
						<li>
							<span class="icon" aria-hidden="true">
								<svg viewBox="0 0 24 24">
									<circle cx="12" cy="10" r="5" /><path
										d="m9.5 10 1.7 1.7 3.3-3.4M9 14.5 8 21l4-2 4 2-1-6.5"
									/>
								</svg>
							</span>
							<span>
								<strong>{t(entry.title)}</strong>
								{#if entry.place}<small>{t(entry.place)}</small>{/if}
							</span>
						</li>
					{/each}
				</ul>
			</div>
		</div>
	</Section>

	<Section id="skills" index={num(5)} title={ui.sections.skills}>
		<div class="skills-grid">
			{#each skills as group, i (group)}
				<div class="card skill">
					<p class="chip">{two(i + 1)}</p>
					<h3>
						{t(group.title)} <span class="muted" lang={i18n.other}>{i18n.alt(group.title)}</span>
					</h3>
					<ul class="tags">
						{#each group.items as item (item)}<li>{t(item)}</li>{/each}
					</ul>
				</div>
			{/each}
		</div>
		<h3 class="sub center-text">{t(ui.sections.languages)}</h3>
		<ul class="languages">
			{#each languages as language (language)}
				<li class="card">
					<strong>{t(language.name)}</strong>
					<span class="muted" lang={i18n.other}>{i18n.alt(language.name)}</span>
					<span class="level">{t(language.level)}</span>
				</li>
			{/each}
		</ul>
	</Section>

	<Section id="education" index={num(6)} title={ui.sections.education}>
		<div class="narrow">
			<EntryList entries={education} timeline />
		</div>
	</Section>
</div>

<!-- 07 · Contact — always dark, a glowing arch rising from the page, with a big button -->
<section id="contact" class="contact" aria-labelledby="contact-title">
	<div class="contact-rim" aria-hidden="true"></div>
	<!-- The dark dome; the pixel sky fills it, clipped to the curve, and runs on into the footer -->
	<div class="contact-bg" aria-hidden="true">
		<PixelSky
			dark={theme.current === 'dark'}
			water={false}
			clear={['.chip', '.headline', '.lead', '.mega', '.contact-links']}
		/>
	</div>
	<div class="contact-cards" aria-hidden="true">
		{#each contactCards as card, i (i)}
			<div
				class="cc"
				style:--x="{card.x}%"
				style:--y="{card.y}%"
				style:--mx="{card.mx}%"
				style:--my="{card.my}%"
				use:draggable
			>
				<div class="cc-float" style:--r="{card.r}deg" style:--t="{6 + i * 1.4}s">
					<GlassCard icon={card.icon} size={card.size} />
				</div>
			</div>
		{/each}
	</div>
	<div class="container contact-inner">
		<p class="chip" use:reveal>
			<span class="idx">{num(7)}</span>
			{i18n.alt(ui.sections.contact)}
		</p>
		<h2 id="contact-title" class="headline big" use:reveal={100}>{t(ui.contactTitle)}</h2>
		<p class="lead" use:reveal={150}>{t(ui.contactSub)}</p>
		<div use:reveal={200}>
			<a class="mega" href="mailto:{profile.email}">
				<span>{t(ui.emailMe)}</span>
				<span class="arrow" aria-hidden="true">→</span>
			</a>
			<p class="contact-links">
				<a href="mailto:{profile.email}">{profile.email}</a>
				<span aria-hidden="true">·</span>
				<a href={profile.github} target="_blank" rel="external noopener noreferrer">GitHub ↗</a>
			</p>
		</div>
	</div>
</section>

<style>
	ul,
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.idx {
		color: var(--accent);
		font-family: var(--font-mono);
	}

	.center {
		text-align: center;
	}

	.center-text {
		text-align: center;
	}

	.lead {
		max-width: 36rem;
		margin: 1rem auto 0;
		color: var(--text-muted);
		font-size: 0.95rem;
	}

	.muted {
		color: var(--text-muted);
		font-weight: 400;
		font-size: 0.85em;
	}

	/* ---------- Sheet & transitions ---------- */

	/* Opaque background for the content sections */
	.sheet {
		position: relative;
		isolation: isolate;
		padding-bottom: 8rem;
		background: var(--bg);
		overflow: clip;
		transition: background-color 0.35s;
	}

	/* Pinned to the screen behind the content for the whole length of the page; faint, so the
	   text stays easy to read */
	.circuit {
		position: sticky;
		top: 0;
		z-index: -1;
		height: 100lvh;
		margin-bottom: -100lvh;
		opacity: 0.16;
		pointer-events: none;
	}

	:global(html[data-theme='dark']) .circuit {
		opacity: 0.12;
	}

	/* Slide up over the end of the opening scene, pushing its closing dome up (the hero keeps the
	   dome above this sheet's top edge), so there is no empty screen before the About section */
	@media (prefers-reduced-motion: no-preference) {
		.sheet {
			margin-top: -76svh;
		}
	}

	/* Faint square grid, fading out towards the edges */
	.gridded {
		background-image:
			linear-gradient(var(--grid) 1px, transparent 1px),
			linear-gradient(90deg, var(--grid) 1px, transparent 1px);
		background-size: 56px 56px;
	}

	/* ---------- 01 About ---------- */

	.about {
		position: relative;
		padding: 4rem 0 3rem;
	}

	.about-grid {
		display: grid;
		gap: 4rem;
		align-items: center;
	}

	.about-grid.with-photo {
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
	}

	.about-text {
		position: relative;
		padding-left: 2.5rem;
	}

	/* Thin vertical accent line on the left, as in the reference */
	.vline {
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		width: 1px;
		background: linear-gradient(transparent, var(--accent) 20%, var(--accent) 60%, transparent);
	}

	.statement {
		font-size: clamp(1.7rem, 3.4vw, 2.6rem);
	}

	.body {
		max-width: 36rem;
		margin: 1rem 0 0;
		color: var(--text-muted);
		font-size: 0.95rem;
	}

	.portrait {
		position: relative;
		isolation: isolate;
		margin: 0;
		rotate: 2deg;
	}

	/* A transparent outline makes the browser smooth the edges of tilted boxes */
	.portrait-card,
	.bubble {
		outline: 1px solid transparent;
	}

	/* Grid of squares behind the portrait; a few glow softly in turn */
	.cells {
		position: absolute;
		inset: -22% -34%;
		z-index: -1;
		display: grid;
		grid-template-columns: repeat(8, 1fr);
		gap: 6px;
		mask-image: radial-gradient(closest-side, #000 40%, transparent);
		rotate: -2deg;
	}

	.cells span {
		aspect-ratio: 1;
		border-radius: 6px;
		background: var(--surface);
		border: 1px solid var(--border);
		opacity: 0.35;
		animation: cell 6s ease-in-out infinite;
		animation-delay: calc(var(--k) * -0.5s);
	}

	@keyframes cell {
		50% {
			opacity: 1;
		}
	}

	.portrait-card {
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: 22px;
		background: var(--surface);
		box-shadow:
			var(--shadow),
			0 30px 80px rgb(15 35 75 / 0.12);
	}

	.portrait-head {
		display: flex;
		flex-direction: column;
		padding: 0.9rem 1.1rem;
		border-radius: 20px 20px 0 0;
		background: var(--surface);
		line-height: 1.35;
	}

	.portrait-head strong {
		font-size: 0.95rem;
		font-weight: 600;
	}

	.portrait-head span {
		color: var(--text-muted);
		font-size: 0.78rem;
	}

	/* Tilted label floating over the card */
	.bubble {
		position: absolute;
		left: -1.5rem;
		bottom: 1.5rem;
		padding: 0.45rem 1rem;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--surface);
		color: var(--text);
		font-size: 0.8rem;
		box-shadow: var(--shadow);
		rotate: -5deg;
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 1.5rem;
		margin: 5rem 0 0;
	}

	.stat {
		display: flex;
		flex-direction: column-reverse;
		padding-left: 1.5rem;
		border-left: 1px solid var(--border-strong);
	}

	.stat dd {
		margin: 0;
		font-size: clamp(2.2rem, 4.5vw, 3.4rem);
		font-weight: 500;
		line-height: 1.1;
		letter-spacing: -0.04em;
	}

	.stat:first-child dd {
		color: var(--accent);
	}

	.stat dt {
		margin-top: 0.4rem;
		color: var(--text-muted);
		font-size: 0.8rem;
		font-weight: 500;
	}

	/* ---------- 02 Competitions ---------- */

	.comp {
		padding: 8rem 0 1rem;
		scroll-margin-top: 2rem;
	}

	.comp-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		margin-top: 3.5rem;
		border-top: 1px solid var(--border);
	}

	.comp-card {
		position: relative;
		padding: 2rem 1.5rem 1rem;
		border-left: 1px solid var(--border);
	}

	.comp-card:first-child {
		border-left: 0;
	}

	/* Short accent line on the top border, like the reference cards */
	.comp-card::before {
		content: '';
		position: absolute;
		top: -1px;
		left: 1.5rem;
		width: 4rem;
		height: 1px;
		background: var(--accent);
		transform-origin: left;
		scale: 0 1;
		transition: scale 1.2s cubic-bezier(0.2, 0.7, 0.2, 1) 0.3s;
	}

	.comp-card:global(.in)::before {
		scale: 1 1;
	}

	.comp-visual {
		position: relative;
		display: grid;
		place-items: center;
		height: 190px;
		overflow: hidden;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background:
			radial-gradient(ellipse at 50% 120%, rgb(59 123 240 / 0.25), transparent 60%),
			linear-gradient(var(--grid) 1px, transparent 1px) 0 0 / 28px 28px,
			linear-gradient(90deg, var(--grid) 1px, transparent 1px) 0 0 / 28px 28px,
			var(--surface);
		box-shadow: var(--shadow);
	}

	.term {
		position: absolute;
		top: 0.8rem;
		left: 1rem;
		color: var(--text-muted);
		font-family: var(--font-mono);
		font-size: 0.7rem;
	}

	.result {
		font-size: clamp(2rem, 4vw, 2.8rem);
		font-weight: 600;
		letter-spacing: -0.03em;
		color: var(--text);
	}

	.result.award {
		background: linear-gradient(90deg, var(--accent), #8b7bff);
		background-clip: text;
		color: transparent;
	}

	.cats {
		position: absolute;
		bottom: 0.8rem;
		display: flex;
		gap: 0.35rem;
	}

	.cats span {
		padding: 0.05rem 0.5rem;
		border-radius: 6px;
		background: var(--accent-soft);
		color: var(--accent);
		font-family: var(--font-mono);
		font-size: 0.65rem;
	}

	.comp-body {
		padding-top: 1.5rem;
	}

	.comp-body h3 {
		margin: 0.9rem 0 0;
		font-size: 1.15rem;
		font-weight: 600;
		letter-spacing: -0.01em;
	}

	.organizer {
		margin: 0.2rem 0 0;
		color: var(--accent);
		font-size: 0.82rem;
	}

	.desc {
		margin: 0.5rem 0 0;
		color: var(--text-muted);
		font-size: 0.9rem;
	}

	.facts {
		display: flex;
		gap: 2rem;
		margin: 1rem 0 0;
		font-size: 0.85rem;
	}

	.facts dt {
		color: var(--text-muted);
		font-size: 0.75rem;
	}

	.facts dd {
		margin: 0;
		font-weight: 500;
	}

	.facts dd.award {
		color: var(--accent);
	}

	/* ---------- 03 Experience ---------- */

	#experience {
		padding-top: 7rem;
		scroll-margin-top: 1rem;
	}

	.panel {
		padding: clamp(1.75rem, 4vw, 3.5rem);
		border: 1px solid var(--border);
		border-radius: 28px;
		background-color: var(--bg-2);
	}

	.panel .headline {
		max-width: 46rem;
	}

	.panel-lead {
		margin: 0.75rem 0 0;
		color: var(--text-muted);
	}

	.progress {
		height: 1px;
		margin: 3rem 0 0;
		background: var(--border-strong);
	}

	.progress span {
		display: block;
		width: 35%;
		height: 1px;
		margin-left: auto;
		background: var(--accent);
	}

	.steps {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(165px, 1fr));
		gap: 2rem 1.25rem;
		margin-top: 2rem;
	}

	.steps li {
		padding-left: 1rem;
		border-left: 1px solid var(--border-strong);
	}

	/* Big step numbers: a soft blue that stays readable in both themes */
	.big-num {
		display: block;
		color: color-mix(in srgb, var(--accent) 45%, var(--text-muted));
		font-size: 3rem;
		font-weight: 300;
		line-height: 1;
		letter-spacing: -0.04em;
	}

	.steps h3 {
		margin: 1rem 0 0;
		font-size: 0.95rem;
		font-weight: 600;
		line-height: 1.4;
	}

	.place {
		margin: 0.3rem 0 0;
		color: var(--accent);
		font-size: 0.78rem;
	}

	/* ---------- 04–06 ---------- */

	.two-col {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 2.5rem;
	}

	.sub {
		margin: 0 0 1rem;
		font-size: 1.1rem;
		font-weight: 600;
	}

	.rows {
		display: grid;
		gap: 0.6rem;
	}

	.rows li {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		padding: 0.8rem 1rem;
		border: 1px solid var(--border);
		border-radius: 14px;
		background: var(--surface);
		box-shadow: var(--shadow);
		transition: border-color 0.25s;
	}

	.rows li:hover {
		border-color: rgb(91 147 247 / 0.45);
	}

	.rows strong {
		display: block;
		font-size: 0.9rem;
		font-weight: 600;
		line-height: 1.4;
	}

	.rows small {
		display: block;
		color: var(--text-muted);
		font-size: 0.78rem;
		line-height: 1.4;
	}

	.icon {
		display: grid;
		place-items: center;
		flex: none;
		width: 38px;
		height: 38px;
		border: 1px solid var(--border);
		border-radius: 10px;
		background: var(--surface-2);
		color: var(--accent);
	}

	.icon svg {
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.skills-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 1rem;
	}

	.skill h3 {
		margin: 0.9rem 0 0;
		font-size: 1.05rem;
		font-weight: 600;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-top: 1rem;
	}

	.tags li {
		padding: 0.15rem 0.65rem;
		border: 1px solid var(--border);
		border-radius: 8px;
		background: var(--surface-2);
		color: var(--text-muted);
		font-size: 0.76rem;
	}

	.skills-grid + .sub {
		margin-top: 3.5rem;
	}

	.languages {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 1rem;
	}

	.languages li {
		display: flex;
		flex-direction: column;
	}

	.level {
		margin-top: 0.5rem;
		color: var(--accent);
		font-size: 0.85rem;
		font-weight: 500;
	}

	.narrow {
		max-width: 760px;
		margin-inline: auto;
	}

	/* ---------- 07 Contact ---------- */

	.contact {
		position: relative;
		padding: 13rem 0 7rem;
		/* Wide glow stays inside the screen width; its upward glow may still spill over */
		overflow-x: clip;
		color: var(--text);
		text-align: center;
		scroll-margin-top: 0;
	}

	/* The arch: one true ellipse with a soft edge (drawn like the opening scene's dome) */
	.contact-bg {
		position: absolute;
		inset: 0;
		z-index: -2;
		background:
			radial-gradient(ellipse 60% 50% at 50% 60%, rgb(59 123 240 / 0.12), transparent 70%),
			var(--scene-bg);
		mask-image: radial-gradient(80% 80% at 50% 100%, #000 97%, transparent 100%);
	}

	/* Its glowing blue rim, following exactly the same ellipse */
	.contact-bg::after {
		content: '';
		position: absolute;
		inset: 0;
		background: radial-gradient(
			80% 80% at 50% 100%,
			transparent 88%,
			rgb(70 140 255 / 0.7) 99%,
			transparent 100%
		);
	}

	.contact-rim {
		position: absolute;
		inset: 0;
		z-index: -2;
		pointer-events: none;
		background: radial-gradient(
			80% 80% at 50% 100%,
			transparent 97%,
			rgb(70 140 255 / 0.45) 100%,
			rgb(70 140 255 / 0.12) 105%,
			transparent 113%
		);
	}

	.contact-cards {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
	}

	.cc {
		position: absolute;
		left: var(--x);
		top: var(--y);
		translate: calc(-50% + var(--drag-x, 0px)) calc(-50% + var(--drag-y, 0px));
		cursor: grab;
		pointer-events: auto;
	}

	.cc:not(:global(.dragging)) {
		transition:
			--drag-x 0.7s cubic-bezier(0.34, 1.56, 0.64, 1),
			--drag-y 0.7s cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	.cc:global(.dragging) {
		cursor: grabbing;
		z-index: 5;
	}

	.cc-float {
		rotate: var(--r);
		animation: cc-float var(--t) ease-in-out infinite alternate;
	}

	@keyframes cc-float {
		to {
			translate: 0 -16px;
			rotate: calc(var(--r) * -0.5);
		}
	}

	/* The text lets the mouse through to the floating cards behind it (so a card can be grabbed
	   anywhere on it); only the links stay clickable */
	.contact-inner {
		position: relative;
		pointer-events: none;
	}

	.contact-inner a {
		pointer-events: auto;
	}

	.contact .chip {
		background: var(--soft-fill);
		box-shadow: none;
	}

	.big {
		font-size: clamp(2.4rem, 6vw, 4.2rem);
	}

	/* Huge pill button: frosted white, turns glowing blue with a dotted texture on hover */
	.mega {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 1rem;
		width: min(560px, 100%);
		margin-top: 3rem;
		padding: 1.7rem 2rem;
		overflow: hidden;
		border-radius: 999px;
		background: var(--mega-bg, linear-gradient(180deg, #ffffff, #dfe7f5));
		color: var(--mega-text, #12224a);
		font-size: clamp(1.1rem, 2.4vw, 1.5rem);
		font-weight: 500;
		text-decoration: none;
		box-shadow:
			inset 0 -6px 18px rgb(15 35 75 / 0.12),
			0 20px 60px rgb(91 147 247 / 0.25);
		transition:
			color 0.35s,
			box-shadow 0.35s;
	}

	.mega::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background:
			radial-gradient(rgb(255 255 255 / 0.35) 1px, transparent 1.5px) 0 0 / 7px 7px,
			linear-gradient(180deg, #7aa9ff, #2f6ee8);
		opacity: 0;
		transition: opacity 0.35s;
	}

	.mega > span {
		position: relative;
	}

	.mega:hover {
		color: #fff;
		box-shadow:
			inset 0 -6px 18px rgb(0 0 0 / 0.15),
			0 24px 80px rgb(91 147 247 / 0.55);
	}

	.mega:hover::before {
		opacity: 1;
	}

	.mega .arrow {
		transition: translate 0.3s;
	}

	.mega:hover .arrow {
		translate: 5px 0;
	}

	.contact-links {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.75rem;
		margin: 1.5rem 0 0;
		color: var(--text-muted);
		font-size: 0.85rem;
	}

	.contact-links a {
		color: var(--text-muted);
		text-decoration: none;
	}

	.contact-links a:hover {
		color: var(--text);
	}

	/* ---------- Responsive ---------- */

	@media (max-width: 900px) {
		.about-grid.with-photo {
			grid-template-columns: 1fr;
		}

		.portrait {
			width: min(300px, 80vw);
			margin: 0 auto;
		}

		.stats {
			grid-template-columns: repeat(2, 1fr);
			row-gap: 2rem;
		}

		.two-col {
			grid-template-columns: 1fr;
		}

		.comp-card {
			padding-inline: 0;
			border-left: 0;
		}

		.comp-card::before {
			left: 0;
		}
	}

	@media (max-width: 560px) {
		.about-text {
			padding-left: 1.25rem;
		}

		.bubble {
			left: -0.5rem;
		}

		/* On phones the cards sit in a row below the text instead of over the heading */
		.contact {
			padding-bottom: 10rem;
		}

		.cc {
			left: var(--mx);
			top: var(--my);
			scale: 0.6;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cells span,
		.cc-float {
			animation: none;
		}
	}

	/* Light theme: the big button is blue so it stands out on the light background */
	:global(html[data-theme='light']) .mega {
		--mega-bg: linear-gradient(180deg, #6ea2ff, #2563eb);
		--mega-text: #fff;
	}
	/* ---------- The portrait bursts in ----------
	   When it scrolls into view: a shockwave ring and flash, the framed card pops out of it, then
	   the name and the label snap in. The photo itself then builds from pixels as you keep
	   scrolling (see PixelPortrait). */
	.portrait:global(.reveal) {
		opacity: 1;
		translate: none;
	}

	.boom {
		position: absolute;
		left: 50%;
		top: 45%;
		z-index: 3;
		width: 70%;
		aspect-ratio: 1;
		border: 3px solid var(--ring-b);
		border-radius: 50%;
		background: radial-gradient(
			circle,
			rgb(255 255 255 / 0.95),
			var(--glow-soft) 40%,
			transparent 70%
		);
		box-shadow:
			0 0 30px 8px var(--glow-strong),
			inset 0 0 30px 6px var(--glow-strong);
		translate: -50% -50%;
		opacity: 0;
		pointer-events: none;
	}

	.portrait:global(.reveal) .portrait-card,
	.portrait:global(.reveal) .halo,
	.portrait:global(.reveal) .cells,
	.portrait:global(.reveal) .bubble,
	.portrait:global(.reveal) .portrait-head > * {
		opacity: 0;
	}

	.portrait:global(.in) .boom {
		animation: boom 0.6s cubic-bezier(0.1, 0.7, 0.2, 1) both;
	}

	.portrait:global(.in) .portrait-card {
		animation: card-pop 0.55s cubic-bezier(0.3, 1.4, 0.5, 1) 0.05s both;
	}

	/* Back to full strength once in (the breathing glow animates from this) */
	.portrait:global(.in) .halo {
		opacity: 1;
		animation:
			fade-in 0.4s ease-out 0.15s both,
			breathe 3.2s ease-in-out 0.55s infinite;
	}

	.portrait:global(.in) .cells {
		animation: cells-burst 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) 0.1s both;
	}

	.portrait:global(.in) .portrait-head > * {
		animation: text-snap 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) both;
		animation-delay: 0.25s;
	}

	.portrait:global(.in) .portrait-head > :nth-child(2) {
		animation-delay: 0.33s;
	}

	.portrait:global(.in) .bubble {
		animation: bubble-pop 0.45s cubic-bezier(0.3, 1.5, 0.5, 1) 0.4s both;
	}

	@keyframes boom {
		0% {
			opacity: 1;
			scale: 0.1;
		}
		60% {
			opacity: 0.7;
		}
		100% {
			opacity: 0;
			scale: 2.2;
		}
	}

	@keyframes card-pop {
		0% {
			opacity: 0;
			scale: 0.3;
			filter: blur(14px) brightness(2.2);
		}
		45% {
			opacity: 1;
			filter: blur(0) brightness(1.4);
		}
		100% {
			opacity: 1;
			scale: 1;
			filter: none;
		}
	}

	@keyframes fade-in {
		to {
			opacity: 1;
		}
	}

	@keyframes cells-burst {
		from {
			opacity: 0;
			scale: 0.5;
		}
		to {
			opacity: 1;
			scale: 1;
		}
	}

	@keyframes text-snap {
		0% {
			opacity: 0;
			translate: -14px 0;
			filter: blur(6px);
			color: var(--accent);
		}
		60% {
			opacity: 1;
			filter: blur(0);
		}
		100% {
			opacity: 1;
			translate: 0 0;
		}
	}

	@keyframes bubble-pop {
		0% {
			opacity: 0;
			scale: 0.2;
			rotate: -25deg;
		}
		100% {
			opacity: 1;
			scale: 1;
			rotate: -5deg;
		}
	}

	/* ---------- Glowing, animated photo frame and label ----------
	   Blue in light mode, white in dark mode. */

	.portrait {
		--ring-a: #2563eb;
		--ring-b: #9cc4ff;
		--ring-fill: #cfe0ff;
		--glow-strong: rgb(59 123 240 / 0.75);
		--glow-soft: rgb(59 123 240 / 0.4);
	}

	:global(html[data-theme='dark']) .portrait {
		--ring-a: #ffffff;
		--ring-b: #b9cdf0;
		--ring-fill: #2a3446;
		--glow-strong: rgb(255 255 255 / 0.45);
		--glow-soft: rgb(200 220 255 / 0.18);
	}

	/* Soft glow behind the card that slowly breathes */
	.halo {
		position: absolute;
		inset: 0;
		z-index: -1;
		border-radius: 22px;
		box-shadow:
			0 0 28px 6px var(--glow-strong),
			0 0 90px 24px var(--glow-soft);
		animation: breathe 3.2s ease-in-out infinite;
	}

	@keyframes breathe {
		50% {
			opacity: 0.45;
		}
	}

	/* Two bright arcs travel around the frame */
	.portrait-card {
		position: relative;
		isolation: isolate;
		padding: 4px;
		border-color: transparent;
		background: var(--ring-fill);
	}

	.portrait-card::before,
	.bubble::before {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		z-index: -1;
		width: 200%;
		aspect-ratio: 1;
		translate: -50% -50%;
		background: conic-gradient(
			transparent 0deg,
			var(--ring-a) 50deg,
			var(--ring-b) 95deg,
			transparent 140deg,
			transparent 180deg,
			var(--ring-a) 230deg,
			var(--ring-b) 275deg,
			transparent 320deg
		);
		animation: orbit 4s linear infinite;
	}

	.portrait-card :global(.pixel-photo) {
		overflow: hidden;
		border-radius: 0 0 19px 19px;
	}

	/* The label gets the same travelling light, a 2px ring and a glow */
	.bubble {
		z-index: 1;
		isolation: isolate;
		overflow: hidden;
		border-color: transparent;
		background: var(--ring-fill);
		box-shadow:
			0 0 18px 2px var(--glow-strong),
			0 0 44px 8px var(--glow-soft);
	}

	/* The label's wide box needs a bigger spinning square to cover its corners */
	.bubble::before {
		width: 160%;
		animation-duration: 3s;
	}

	/* Inner fill, leaving a 2px ring visible */
	.bubble::after {
		content: '';
		position: absolute;
		inset: 2px;
		z-index: -1;
		border-radius: 10px;
		background: var(--surface);
	}

	@keyframes orbit {
		to {
			rotate: 360deg;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.halo,
		.portrait-card::before,
		.bubble::before {
			animation: none;
		}
	}
</style>
