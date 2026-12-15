<!-- Frosted glass tile with glowing corners and a metallic security icon (the reference's floating cards). -->
<script lang="ts" module>
	export type GlassIcon =
		'lock' | 'shield' | 'key' | 'flag' | 'terminal' | 'finger' | 'bug' | 'wifi';
</script>

<script lang="ts">
	interface Props {
		icon: GlassIcon;
		/** Width in pixels. */
		size?: number;
	}

	let { icon, size = 120 }: Props = $props();

	const uid = $props.id();
</script>

<div class="glass" style:width="{size}px" aria-hidden="true">
	<span class="frame"></span>
	<svg viewBox="0 0 48 48">
		<defs>
			<linearGradient id="metal-{uid}" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" style:stop-color="var(--metal-1)" />
				<stop offset="0.45" style:stop-color="var(--metal-2)" />
				<stop offset="0.7" style:stop-color="var(--metal-3)" />
				<stop offset="1" style:stop-color="var(--metal-2)" />
			</linearGradient>
		</defs>
		<g stroke="url(#metal-{uid})">
			{#if icon === 'lock'}
				<rect x="11" y="21" width="26" height="20" rx="4" />
				<path d="M16 21v-6a8 8 0 0 1 16 0v6M24 29v5" />
			{:else if icon === 'shield'}
				<path d="M24 6 39 12v11c0 9.5-6.3 16.2-15 19-8.7-2.8-15-9.5-15-19V12Z" />
				<path d="m17 24 5 5 9-10" />
			{:else if icon === 'key'}
				<circle cx="16" cy="24" r="8" />
				<path d="M24 24h17M35 24v6M40 24v4" />
			{:else if icon === 'flag'}
				<path d="M12 42V7M12 9c8-4 13 4 24 0v17c-11 4-16-4-24 0" />
			{:else if icon === 'terminal'}
				<rect x="6" y="9" width="36" height="30" rx="4" />
				<path d="m13 20 6 5-6 5M23 31h11" />
			{:else if icon === 'finger'}
				<path
					d="M16 38c2-4 3-8 3-13a5 5 0 0 1 10 0c0 6-1 11-3 15M11 33c1-3 2-6 2-9a11 11 0 0 1 22 0c0 4-.4 8-1.5 12M24 25c0 5-1 10-3 14"
				/>
			{:else if icon === 'bug'}
				<rect x="15" y="15" width="18" height="24" rx="9" />
				<path
					d="M19 15a5 5 0 0 1 10 0M15 24H8M40 24h-7M15 33l-6 4M33 33l6 4M15 19l-6-4M33 19l6-4M24 20v19"
				/>
			{:else}
				<path d="M7 19a24 24 0 0 1 34 0M12 25a17 17 0 0 1 24 0M17 31a10 10 0 0 1 14 0" />
				<circle cx="24" cy="37" r="2" />
			{/if}
		</g>
	</svg>
</div>

<style>
	.glass {
		position: relative;
		display: grid;
		place-items: center;
		aspect-ratio: 0.8;
		border: 1px solid var(--glass-border);
		border-radius: 18%;
		background: var(--glass-bg);
		box-shadow: var(--glass-shadow);
	}

	/* Inner frame with glowing corner dots */
	.frame {
		position: absolute;
		inset: 9%;
		border: 1px solid var(--glass-border);
		border-radius: 12%;
		background:
			radial-gradient(circle at 0 0, #9cc4ff 0 2px, transparent 9px),
			radial-gradient(circle at 100% 0, #9cc4ff 0 2px, transparent 9px),
			radial-gradient(circle at 0 100%, #9cc4ff 0 2px, transparent 9px),
			radial-gradient(circle at 100% 100%, #9cc4ff 0 2px, transparent 9px);
	}

	svg {
		position: relative;
		width: 52%;
		fill: none;
		stroke-width: 3.2;
		stroke-linecap: round;
		stroke-linejoin: round;
		filter: drop-shadow(0 0 5px rgb(140 185 255 / 0.45));
	}
</style>
