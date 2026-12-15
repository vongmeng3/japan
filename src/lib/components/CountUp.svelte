<!-- Shows a value like "Top 5" or "12+", counting its number up from 0 when it scrolls into view. -->
<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		value: string;
	}

	let { value }: Props = $props();

	const match = $derived(value.match(/^(\D*)(\d+)(.*)$/));
	let current = $state(0);
	let node: HTMLElement;

	onMount(() => {
		const end = Number(match?.[2] ?? 0);
		if (!match || matchMedia('(prefers-reduced-motion: reduce)').matches) {
			current = end;
			return;
		}
		let frame = 0;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				observer.disconnect();
				const start = performance.now();
				const tick = (now: number) => {
					const x = Math.min(1, (now - start) / 1400);
					current = Math.round(end * (1 - Math.pow(1 - x, 3)));
					if (x < 1) frame = requestAnimationFrame(tick);
				};
				frame = requestAnimationFrame(tick);
			},
			{ threshold: 0.6 }
		);
		observer.observe(node);
		return () => {
			observer.disconnect();
			cancelAnimationFrame(frame);
		};
	});
</script>

<span bind:this={node} aria-label={value}>
	<span aria-hidden="true">
		{#if match}{match[1]}{current}{match[3]}{:else}{value}{/if}
	</span>
</span>
