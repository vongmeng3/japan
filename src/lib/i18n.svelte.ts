export type Lang = 'ja' | 'en';

/** Text that is either the same in both languages, or has a Japanese and English version. */
export type Text = string | { ja: string; en: string };

const STORAGE_KEY = 'lang';

class I18n {
	/** Japanese is the default: the site is written for Japanese company presidents. */
	lang = $state<Lang>('ja');

	/** The language that is not currently shown. */
	get other(): Lang {
		return this.lang === 'ja' ? 'en' : 'ja';
	}

	/** Translate a Text into the current language. */
	t = (text: Text): string => (typeof text === 'string' ? text : text[this.lang]);

	/** Translate a Text into the other language (used for small bilingual subtitles). */
	alt = (text: Text): string => (typeof text === 'string' ? text : text[this.other]);

	set(lang: Lang) {
		this.lang = lang;
		try {
			localStorage.setItem(STORAGE_KEY, lang);
		} catch {
			// Storage can be blocked (e.g. private mode); the toggle still works for this visit.
		}
	}

	/** Restore the visitor's saved choice. Call once in the browser. */
	restore() {
		try {
			const saved = localStorage.getItem(STORAGE_KEY);
			if (saved === 'ja' || saved === 'en') this.lang = saved;
		} catch {
			// Ignore: keep the default language.
		}
	}
}

export const i18n = new I18n();

/** Fixed interface text (navigation, buttons, headings). */
export const ui = {
	skip: { ja: 'コンテンツへスキップ', en: 'Skip to content' },
	nav: {
		about: { ja: '自己紹介', en: 'About' },
		competitions: { ja: '競技実績', en: 'CTF' },
		experience: { ja: '経験', en: 'Experience' },
		gallery: { ja: '写真', en: 'Gallery' },
		achievements: { ja: '受賞', en: 'Awards' },
		skills: { ja: 'スキル', en: 'Skills' },
		education: { ja: '学歴', en: 'Education' },
		contact: { ja: '連絡先', en: 'Contact' }
	},
	sections: {
		about: { ja: '自己紹介', en: 'About' },
		competitions: { ja: '競技実績', en: 'CTF Competitions' },
		experience: { ja: '経験・ボランティア', en: 'Experience & Volunteering' },
		gallery: { ja: '写真ギャラリー', en: 'Photo Gallery' },
		achievements: { ja: '受賞・実績', en: 'Achievements' },
		certifications: { ja: '資格・修了証', en: 'Certifications' },
		skills: { ja: 'スキル', en: 'Skills' },
		languages: { ja: '言語', en: 'Languages' },
		education: { ja: '学歴', en: 'Education' },
		contact: { ja: '連絡先', en: 'Contact' }
	},
	gallery: {
		all: { ja: 'すべて', en: 'All' },
		filterLabel: { ja: 'イベントで絞り込む', en: 'Filter by event' },
		open: { ja: '拡大して見る', en: 'View larger' },
		close: { ja: '閉じる', en: 'Close' },
		previous: { ja: '前の写真', en: 'Previous photo' },
		next: { ja: '次の写真', en: 'Next photo' },
		photo: { ja: '写真', en: 'Photo' }
	},
	viewCompetitions: { ja: '競技実績を見る', en: 'View competitions' },
	contactMe: { ja: 'お問い合わせ', en: 'Contact me' },
	year: { ja: '開催年', en: 'Year' },
	team: { ja: 'チーム', en: 'Team' },
	result: { ja: '結果', en: 'Result' },
	contactLead: { ja: 'お気軽にご連絡ください。', en: 'Feel free to reach out.' },
	contactSub: {
		ja: 'ご質問やお仕事のご相談など、お待ちしております。',
		en: 'I would be glad to hear from you about questions or opportunities.'
	},
	footer: {
		ja: 'SvelteKit と Cloudflare Workers で構築',
		en: 'Built with SvelteKit & Cloudflare Workers'
	},
	angkorArt: {
		ja: 'カンボジアのアンコール・ワットのピクセルアート',
		en: 'Pixel art of Angkor Wat, Cambodia'
	},
	japanArt: {
		ja: '富士山と鳥居のピクセルアート',
		en: 'Pixel art of Mount Fuji and a torii gate, Japan'
	},
	description: {
		ja: 'カンボジア出身、サイバーセキュリティを学ぶ大学生・CTFプレイヤーのポートフォリオ。',
		en: 'Portfolio of a cybersecurity student and CTF player from Cambodia.'
	},
	switchLabel: { ja: '表示言語', en: 'Language' },
	scroll: { ja: 'スクロール', en: 'Scroll Down' },
	menu: { ja: 'メニュー', en: 'Menu' },
	contactTitle: { ja: '一緒に働きませんか？', en: "Let's work together" },
	competitionsLead: {
		ja: '実戦形式のCTF大会で、攻撃と防御の両方の視点を磨いています。',
		en: 'Hands-on Capture-the-Flag contests, sharpening both attack and defence.'
	},
	awards: { ja: '受賞歴', en: 'Awards' },
	emailMe: { ja: 'メールで連絡する', en: 'Send me an email' }
} satisfies Record<string, Text | Record<string, Text>>;
