export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'theme';

/**
 * Light / dark colour theme. The initial value is applied before the page paints by a small
 * script in src/app.html (saved choice, otherwise the visitor's system setting), so there is no flash.
 */
class ThemeState {
	current = $state<Theme>('light');

	/** Read the theme that app.html already applied. Call once in the browser. */
	restore() {
		this.current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
	}

	toggle() {
		this.current = this.current === 'dark' ? 'light' : 'dark';
		document.documentElement.dataset.theme = this.current;
		try {
			localStorage.setItem(STORAGE_KEY, this.current);
		} catch {
			// Storage can be blocked; the toggle still works for this visit.
		}
	}
}

export const theme = new ThemeState();
