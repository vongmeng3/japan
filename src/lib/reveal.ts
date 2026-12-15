import type { Action } from 'svelte/action';

/**
 * Fade an element up when it scrolls into view.
 * Usage: <div use:reveal> or <div use:reveal={150}> (delay in ms).
 *
 * It starts a little before the element reaches the screen, so text is already
 * appearing by the time you can read it. Delays are capped so long lists never lag
 * behind the scroll, and anything you scrolled straight past shows at once.
 */
export const reveal: Action<HTMLElement, number | undefined> = (node, delay = 0) => {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	node.classList.add('reveal');
	node.style.setProperty('--reveal-delay', `${Math.min(delay, 180)}ms`);

	const observer = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
			// Already above the screen (a fast scroll or a jump link): no animation.
			if (entry.boundingClientRect.bottom < 0) node.style.transition = 'none';
			node.classList.add('in');
			observer.disconnect();
		},
		{ rootMargin: '0px 0px 12% 0px' }
	);
	observer.observe(node);

	return {
		destroy: () => observer.disconnect()
	};
};
