import type { Action } from 'svelte/action';

/**
 * Let visitors drag an element around with the mouse, pen or a finger; when they let go,
 * it springs back to where it was (the CSS transition on --drag-x / --drag-y animates it).
 * The offset is written to the CSS variables --drag-x / --drag-y, so the element's own
 * `translate` must include them (e.g. `translate: calc(-50% + var(--drag-x, 0px)) …`).
 * Adds the class `dragging` while it is held.
 */
export const draggable: Action<HTMLElement> = (node) => {
	let x = 0;
	let y = 0;
	let startX = 0;
	let startY = 0;
	let pointer = -1;

	node.style.touchAction = 'none';

	const down = (event: PointerEvent) => {
		if (event.button !== 0) return;
		pointer = event.pointerId;
		startX = event.clientX - x;
		startY = event.clientY - y;
		node.classList.add('dragging');
		try {
			node.setPointerCapture(pointer);
		} catch {
			// Capture can fail for synthetic events; dragging still works without it.
		}
		event.preventDefault();
	};

	const move = (event: PointerEvent) => {
		if (event.pointerId !== pointer) return;
		x = event.clientX - startX;
		y = event.clientY - startY;
		node.style.setProperty('--drag-x', `${x}px`);
		node.style.setProperty('--drag-y', `${y}px`);
	};

	const up = (event: PointerEvent) => {
		if (event.pointerId !== pointer) return;
		pointer = -1;
		node.classList.remove('dragging');
		// Spring back to the original place
		x = 0;
		y = 0;
		node.style.setProperty('--drag-x', '0px');
		node.style.setProperty('--drag-y', '0px');
	};

	node.addEventListener('pointerdown', down);
	node.addEventListener('pointermove', move);
	node.addEventListener('pointerup', up);
	node.addEventListener('pointercancel', up);

	return {
		destroy() {
			node.removeEventListener('pointerdown', down);
			node.removeEventListener('pointermove', move);
			node.removeEventListener('pointerup', up);
			node.removeEventListener('pointercancel', up);
		}
	};
};
