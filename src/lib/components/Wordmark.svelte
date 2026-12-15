<!--
	Typing logo: types "TVM" on load, followed by a blinking caret.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	const NAME = 'TVM';

	let shown = $state('');
	let started = $state(false);
	const target = NAME;

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			shown = target;
			return;
		}
		const wait = setTimeout(() => (started = true), 500);
		return () => clearTimeout(wait);
	});

	// Delete until `shown` is a prefix of the target, then type the rest, one key at a time.
	$effect(() => {
		if (!started) return;
		const goal = target;
		if (shown === goal) return;
		const deleting = !goal.startsWith(shown);
		const timer = setTimeout(
			() => {
				shown = deleting ? shown.slice(0, -1) : goal.slice(0, shown.length + 1);
			},
			deleting ? 35 : 70
		);
		return () => clearTimeout(timer);
	});
</script>

<span class="wordmark" aria-hidden="true">
	{shown}<span class="caret" class:typing={shown !== target}></span>
</span>

<style>
	.wordmark {
		display: inline-flex;
		align-items: center;
		min-width: 1ch;
		font-size: 0.9rem;
		font-weight: 600;
		letter-spacing: -0.01em;
		white-space: nowrap;
	}

	.caret {
		width: 2px;
		height: 1em;
		margin-left: 2px;
		border-radius: 1px;
		background: var(--accent);
		animation: blink 1s steps(1) infinite;
	}

	.caret.typing {
		animation: none;
	}

	@keyframes blink {
		50% {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.caret {
			animation: none;
		}
	}
</style>
