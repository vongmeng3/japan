<script lang="ts">
	import Section from '#lib/components/Section.svelte';
	import EntryList from '#lib/components/EntryList.svelte';
	import {
		profile,
		competitions,
		experience,
		achievements,
		certifications,
		education,
		skills,
		languages
	} from '#lib/data/profile.ts';

	const initials = profile.name
		.split(' ')
		.map((part) => part[0])
		.join('');
</script>

<!-- Hero -->
<section id="top" class="hero">
	<div class="hero-text">
		<p class="hello" lang="ja">はじめまして、</p>
		<h1>
			{profile.name}
			<span class="name-ja" lang="ja">{profile.nameJa}</span>
		</h1>
		<p class="role">
			<span lang="ja">{profile.roleJa}</span>
			<span class="role-en">{profile.role}</span>
		</p>
		<p class="location">📍 {profile.location}</p>
		<div class="actions">
			<a class="btn primary" href="#competitions"><span lang="ja">競技実績を見る</span></a>
			<a class="btn" href="#contact"><span lang="ja">お問い合わせ</span></a>
		</div>
	</div>
	<div class="avatar" aria-hidden={profile.photo ? undefined : 'true'}>
		{#if profile.photo}
			<img src={profile.photo} alt="Photo of {profile.name}" width="220" height="220" />
		{:else}
			<span>{initials}</span>
		{/if}
	</div>
</section>

<Section id="about" command="whoami" title="About" titleJa="自己紹介">
	<div class="about card">
		{#each profile.about as paragraph, i (i)}
			<p>{paragraph}</p>
		{/each}
	</div>
</Section>

<Section id="competitions" command="ls ./ctf" title="CTF Competitions" titleJa="競技実績">
	<ul class="ctf-grid">
		{#each competitions as ctf (ctf.name)}
			<li class="card ctf">
				<p class="tag">CTF</p>
				<h3>{ctf.name}</h3>
				{#if ctf.organizer}<p class="organizer">{ctf.organizer}</p>{/if}
				<p>{ctf.description}</p>
				{#if ctf.year || ctf.team || ctf.result}
					<dl>
						{#if ctf.year}<dt>Year</dt>
							<dd>{ctf.year}</dd>{/if}
						{#if ctf.team}<dt>Team</dt>
							<dd>{ctf.team}</dd>{/if}
						{#if ctf.result}<dt>Result</dt>
							<dd>{ctf.result}</dd>{/if}
					</dl>
				{/if}
				{#if ctf.categories?.length}
					<ul class="chips">
						{#each ctf.categories as category (category)}<li>{category}</li>{/each}
					</ul>
				{/if}
			</li>
		{/each}
	</ul>
</Section>

<Section
	id="experience"
	command="cat experience.log"
	title="Experience & Volunteering"
	titleJa="経験・ボランティア"
>
	<EntryList entries={experience} timeline />
</Section>

<Section id="achievements" command="ls ./awards" title="Achievements" titleJa="受賞・実績">
	<EntryList entries={achievements} />
	<h3 class="sub" lang="ja">資格・修了証 <span>Certifications</span></h3>
	<EntryList entries={certifications} />
</Section>

<Section id="skills" command="cat skills.txt" title="Skills" titleJa="スキル">
	<div class="skills-grid">
		{#each skills as group (group.title)}
			<div class="card">
				<h3><span lang="ja">{group.titleJa}</span> <span class="muted">{group.title}</span></h3>
				<ul class="chips">
					{#each group.items as item (item)}<li>{item}</li>{/each}
				</ul>
			</div>
		{/each}
	</div>
	<h3 class="sub" lang="ja">言語 <span>Languages</span></h3>
	<ul class="languages">
		{#each languages as language (language.name)}
			<li class="card">
				<strong lang="ja">{language.nameJa}</strong>
				<span class="muted">{language.name}</span>
				<span class="level">{language.level}</span>
			</li>
		{/each}
	</ul>
</Section>

<Section id="education" command="history --education" title="Education" titleJa="学歴">
	<EntryList entries={education} timeline />
</Section>

<Section id="contact" command="ping vongmeng" title="Contact" titleJa="連絡先">
	<div class="card contact">
		<p lang="ja">お気軽にご連絡ください。</p>
		<p class="muted">Feel free to reach out — I would be glad to hear from you.</p>
		<div class="actions">
			<a class="btn primary" href="mailto:{profile.email}">✉ {profile.email}</a>
			<a class="btn" href={profile.github} target="_blank" rel="external noopener noreferrer">
				GitHub
			</a>
		</div>
	</div>
</Section>

<style>
	.hero {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		gap: 2rem;
		padding: 5rem 0 2rem;
	}

	.hello {
		margin: 0;
		color: var(--accent);
		font-family: var(--font-mono);
	}

	h1 {
		margin: 0.25rem 0 0;
		font-size: clamp(2.2rem, 6vw, 3.4rem);
		line-height: 1.15;
	}

	.name-ja {
		display: block;
		font-size: 0.45em;
		font-weight: 500;
		color: var(--text-muted);
		margin-top: 0.4rem;
	}

	.role {
		margin: 1.25rem 0 0;
		font-size: 1.2rem;
	}

	.role-en {
		display: block;
		font-family: var(--font-mono);
		font-size: 0.85rem;
		color: var(--accent);
	}

	.location {
		margin: 0.5rem 0 0;
		color: var(--text-muted);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin-top: 1.75rem;
	}

	.btn {
		display: inline-block;
		padding: 0.65rem 1.3rem;
		border: 1px solid var(--accent);
		border-radius: 8px;
		color: var(--accent);
		text-decoration: none;
		font-weight: 600;
		transition: background 0.2s;
	}

	.btn:hover {
		background: var(--accent-soft);
	}

	.btn.primary {
		background: var(--accent);
		color: var(--bg);
	}

	.btn.primary:hover {
		opacity: 0.9;
	}

	.avatar {
		width: 220px;
		height: 220px;
		border-radius: 50%;
		border: 3px solid var(--accent);
		box-shadow: 0 0 40px var(--accent-soft);
		display: grid;
		place-items: center;
		overflow: hidden;
		background: var(--surface);
		font-family: var(--font-mono);
		font-size: 4rem;
		font-weight: 700;
		color: var(--accent);
	}

	.avatar img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.about p {
		margin: 0 0 1rem;
	}

	.about p:last-child {
		margin-bottom: 0;
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.ctf-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 1.25rem;
	}

	.ctf {
		border-top: 3px solid var(--accent);
	}

	.ctf h3 {
		margin: 0.25rem 0 0;
		font-size: 1.2rem;
	}

	.ctf p {
		margin: 0.5rem 0 0;
	}

	.tag {
		display: inline-block;
		margin: 0 !important;
		padding: 0.1rem 0.6rem;
		border-radius: 999px;
		background: var(--accent-soft);
		color: var(--accent);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 700;
	}

	.organizer {
		color: var(--text-muted);
		font-size: 0.9rem;
	}

	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.25rem 1rem;
		margin: 1rem 0 0;
		font-size: 0.9rem;
	}

	dt {
		color: var(--text-muted);
	}

	dd {
		margin: 0;
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 1rem;
	}

	.chips li {
		padding: 0.2rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		font-family: var(--font-mono);
		font-size: 0.8rem;
	}

	.sub {
		margin: 2.5rem 0 1rem;
		font-size: 1.2rem;
	}

	.sub span,
	.muted {
		color: var(--text-muted);
		font-weight: 400;
		font-size: 0.85em;
	}

	.skills-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 1rem;
	}

	.skills-grid h3 {
		margin: 0;
		font-size: 1.05rem;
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
		margin-top: 0.4rem;
		color: var(--accent);
		font-size: 0.9rem;
	}

	.contact {
		text-align: center;
		padding: 2.5rem 1.5rem;
	}

	.contact p {
		margin: 0;
		font-size: 1.15rem;
	}

	.contact .muted {
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}

	.contact .actions {
		justify-content: center;
	}

	@media (max-width: 720px) {
		.hero {
			grid-template-columns: 1fr;
			padding-top: 3rem;
		}

		.avatar {
			order: -1;
			width: 140px;
			height: 140px;
			font-size: 2.5rem;
		}
	}
</style>
