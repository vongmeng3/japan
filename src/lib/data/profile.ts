// All portfolio content lives here. Edit this file to update the site.
// Text can be a plain string (same in both languages) or { ja: '…', en: '…' }.
import type { Text } from '#lib/i18n.svelte.ts';

export interface Competition {
	name: Text;
	organizer?: Text;
	description: Text;
	/** Optional: fill in when you have the details. Empty fields are hidden on the site. */
	year?: Text;
	team?: Text;
	result?: Text;
	categories?: string[];
	/** Show the result as a highlighted award badge on the card. */
	highlight?: boolean;
}

export interface Entry {
	title: Text;
	place?: Text;
	period?: Text;
	description?: Text;
}

export interface SkillGroup {
	title: Text;
	items: Text[];
}

export interface Language {
	name: Text;
	level: Text;
}

const MPTC: Text = {
	ja: 'カンボジア郵便電気通信省（MPTC）',
	en: 'Ministry of Posts and Telecommunications (MPTC)'
};

const AUPP: Text = {
	ja: 'プノンペン・アメリカン大学（AUPP）',
	en: 'American University of Phnom Penh (AUPP)'
};

const UYFC: Text = {
	ja: 'カンボジア青年連盟',
	en: 'Union of Youth Federations of Cambodia'
};

const BELTEI_SCHOOL: Text = {
	ja: 'BELTEI インターナショナルスクール',
	en: 'BELTEI International School'
};

export const profile = {
	name: 'Vongmeng TAING',
	nameJa: 'タイン・ヴォンメン',
	role: {
		ja: 'サイバーセキュリティを学ぶ大学生',
		en: 'Cybersecurity Student'
	} as Text,
	tagline: 'Cybersecurity · CTF Player · IT Support',
	location: { ja: 'カンボジア・プノンペン', en: 'Phnom Penh, Cambodia' } as Text,
	email: 'taingvongmeng68@gmail.com',
	github: 'https://github.com/vongmeng3',
	/** Put your photo in /static (e.g. static/profile.jpg) and set this to '/profile.jpg'. */
	photo: '/profile.jpg' as string | null,
	about: [
		{
			ja: 'プノンペン・アメリカン大学（AUPP）に通う大学生です。テクノロジー、サイバーセキュリティ、デザイン、写真など幅広い分野に関心を持ち、何事にも真面目に努力して取り組んでいます。',
			en: 'I am a hardworking and ambitious university student at the American University of Phnom Penh (AUPP), with broad skills in technology, cybersecurity, design, and photography.'
		},
		{
			ja: '国内外のCTF（Capture The Flag）大会に出場し、国のデジタル関連イベントではボランティアとして活動しています。セキュリティは、学び続け、社会に貢献する人によって支えられると信じています。',
			en: 'I compete in national and regional Capture The Flag (CTF) competitions and volunteer at national digital events, because I believe security is built by people who keep learning and help their community.'
		},
		{
			ja: '現在、日本語を勉強しています。品質・チームワーク・信頼を大切にする日本の企業で、自分のスキルを活かしたいと考えています。',
			en: 'I am studying Japanese and want to bring my skills to a Japanese company, where quality, teamwork, and trust matter as much as technical ability.'
		}
	] as Text[]
};

export const competitions: Competition[] = [
	{
		name: {
			ja: '瀾滄江・メコン サイバーセキュリティ競技会',
			en: 'Lancang-Mekong Cybersecurity Competition'
		},
		description: {
			ja: '瀾滄江・メコン流域の国々からセキュリティチームが集まる、地域規模のCTF競技会です。',
			en: 'Regional CTF competition bringing together cybersecurity teams from the Lancang-Mekong countries.'
		},
		result: { ja: 'トップ5入賞', en: 'Top 5' },
		highlight: true
	},
	{
		name: {
			ja: 'カンボジア国家サイバーセキュリティ競技会（CNCC）',
			en: 'Cambodia National Cybersecurity Competition (CNCC)'
		},
		organizer: MPTC,
		description: {
			ja: 'カンボジア国内のサイバーセキュリティ人材の育成を目的とした、全国規模のCTF（Capture The Flag）競技会です。',
			en: 'National Capture The Flag (CTF) competition that builds local cybersecurity talent in Cambodia.'
		},
		year: { ja: '2024年', en: '2024' },
		result: { ja: '出場', en: 'Participant' }
	}
];

export const experience: Entry[] = [
	{
		title: {
			ja: 'デジタル・ガバメント・フォーラム（DGF）運営スタッフ',
			en: 'Organizer at the Digital Government Forum (DGF)'
		},
		place: MPTC,
		description: {
			ja: '国のデジタル・ガバメント・フォーラムの企画・運営をサポートしました。',
			en: 'Helped organize and run the national Digital Government Forum events.'
		}
	},
	{
		title: { ja: 'IACT イベント撮影担当', en: 'Event Photographer at IACT' },
		description: {
			ja: 'IACT のイベントでカメラマンとして撮影を担当しました。',
			en: 'Covered the IACT event as a photographer.'
		}
	},
	{
		title: {
			ja: 'AMT 奨学金プログラム 撮影担当',
			en: 'Event Photographer for the AMT Scholarship'
		},
		description: {
			ja: 'AMT 奨学金プログラムの撮影を担当しました。',
			en: 'Photographed the AMT scholarship program.'
		}
	},
	{
		title: {
			ja: 'AUPP ソンクラン（クメール正月）ボランティア',
			en: 'Volunteer at AUPP Sangkran'
		},
		place: AUPP,
		description: {
			ja: '大学のクメール正月（ソンクラン）イベントでボランティアとして活動しました。',
			en: 'Volunteered at the AUPP Khmer New Year (Sangkran) celebration.'
		}
	},
	{
		title: {
			ja: 'カンボジア青年連盟 メンバー',
			en: 'Member of the Union of Youth Federations of Cambodia'
		},
		description: {
			ja: '全国規模の青年団体のメンバーとして活動しています。',
			en: 'Member of the national youth organization.'
		}
	}
];

export const achievements: Entry[] = [
	{
		title: { ja: '全国統一試験（高校卒業試験）A評価', en: 'Grade A in the National Exam' },
		period: { ja: '2023年', en: '2023' }
	},
	{
		title: {
			ja: '英語スピーチコンテスト 1位',
			en: 'First Place in the English Public Speaking Competition'
		},
		place: { ja: 'BELTEI キャンパス', en: 'BELTEI Campus' }
	},
	{
		title: { ja: '物理コンテスト 1位', en: 'First Place in the Physics Competition' },
		place: { ja: '校内', en: 'Campus' }
	},
	{
		title: { ja: '校内デザインコンテスト', en: 'Campus Design Competition' },
		period: { ja: '2024年', en: '2024' }
	},
	{
		title: { ja: '写真コンテスト', en: 'Photography Competition' },
		description: { ja: '出場', en: 'Participant' }
	}
];

export const certifications: Entry[] = [
	{ title: { ja: 'Linux 基礎', en: 'Linux Fundamentals' }, place: 'CYBERIUM' },
	{ title: { ja: 'Solid Edge（3Dデザイン）', en: 'Solid Edge (3D Design)' }, place: 'SIEMENS' },
	{ title: 'ALEKS' },
	{
		title: { ja: '高校卒業資格（ナショナル・ディプロマ）', en: 'National Diploma Certificate' },
		place: { ja: 'カンボジア', en: 'Cambodia' }
	}
];

export const education: Entry[] = [
	{ title: AUPP, period: { ja: '2024年1月から現在まで', en: 'January 2024 to Present' } },
	{
		title: { ja: 'BELTEI 国際大学', en: 'BELTEI International University' },
		period: { ja: '2023年12月から現在まで', en: 'December 2023 to Present' }
	},
	{
		title: { ja: 'Academia 4.0 第2期', en: 'Academia 4.0, Cohort II' },
		place: UYFC,
		period: { ja: '2022年8月から2022年12月まで', en: 'August 2022 to December 2022' }
	},
	{
		title: { ja: '高等学校', en: 'High School' },
		place: BELTEI_SCHOOL,
		period: { ja: '2020年から2023年まで', en: '2020 to 2023' }
	},
	{
		title: { ja: '中学校', en: 'Secondary School' },
		place: BELTEI_SCHOOL,
		period: { ja: '2017年から2020年まで', en: '2017 to 2020' }
	},
	{
		title: { ja: '小学校', en: 'Primary School' },
		place: 'Chbar Ampou I School',
		period: { ja: '2011年から2017年まで', en: '2011 to 2017' }
	}
];

export const skills: SkillGroup[] = [
	{
		title: { ja: 'セキュリティ', en: 'Cybersecurity' },
		items: ['Capture The Flag (CTF)', { ja: 'Linux 基礎', en: 'Linux fundamentals' }]
	},
	{
		title: { ja: 'ITサポート', en: 'IT Support' },
		items: [
			{ ja: 'トラブルシューティング', en: 'Troubleshooting' },
			{ ja: 'ハードウェア・ソフトウェアの設定', en: 'Hardware & software setup' }
		]
	},
	{
		title: { ja: '開発', en: 'Development' },
		items: ['TypeScript', 'SvelteKit', 'Git & GitHub', 'Cloudflare Workers']
	},
	{
		title: { ja: 'クリエイティブ', en: 'Creative' },
		items: [
			{ ja: 'グラフィックデザイン', en: 'Graphic design' },
			{ ja: '写真撮影', en: 'Photography' },
			{ ja: '3Dデザイン（Solid Edge）', en: '3D design (Solid Edge)' },
			{ ja: 'SNS運用', en: 'Social media' }
		]
	}
];

export const languages: Language[] = [
	{ name: { ja: 'クメール語', en: 'Khmer' }, level: { ja: '母語', en: 'Native' } },
	{ name: { ja: '英語', en: 'English' }, level: { ja: '流暢', en: 'Fluent' } },
	{
		name: { ja: '日本語', en: 'Japanese' },
		level: { ja: '初級（勉強中）', en: 'Beginner, currently studying' }
	}
];

/** Text for the big top section of the page. */
export const hero = {
	badge: {
		ja: 'サイバーセキュリティ学生 · CTFプレイヤー',
		en: 'Cybersecurity Student · CTF Player'
	},
	/**
	 * Full name, the big heading on the opening screen. Each part rises in on its own; the family
	 * name (`family`: its position in the list) is drawn in the blue gradient.
	 */
	headline: {
		ja: ['タイン・', 'ヴォンメン'],
		en: ['Vongmeng', 'TAING']
	},
	headlineFamily: { ja: 0, en: 1 },
	/** Short introduction under the name on the opening screen. */
	intro: {
		ja: 'はじめまして。プノンペン・アメリカン大学（AUPP）でサイバーセキュリティを学んでいます。CTF大会への出場や国のデジタルイベントでの活動を通して、実践的なスキルを磨いています。',
		en: 'I study cybersecurity at the American University of Phnom Penh (AUPP) and sharpen practical skills through CTF competitions and national digital events.'
	} as Text,
	stats: [
		{ value: 'Top 5', label: { ja: '瀾滄江・メコンCTF', en: 'Lancang-Mekong CTF' } },
		{ value: String(competitions.length), label: { ja: 'CTF大会に出場', en: 'CTF Competitions' } },
		{ value: String(certifications.length), label: { ja: '資格・修了証', en: 'Certifications' } },
		{ value: String(languages.length), label: { ja: '使用言語', en: 'Languages' } }
	] as { value: string; label: Text }[],
	/** Large statement shown as the About heading. */
	statement: {
		ja: '学び続け、実践し、社会に貢献する。セキュリティはその積み重ねで守られると信じています。',
		en: 'Keep learning, keep practising, and give back. I believe security is protected by exactly that.'
	} as Text,
	/** Short line under the Experience heading. */
	experienceLead: {
		ja: '技術だけでなく、人と社会のために動いてきました。',
		en: 'Not only technology: I also work for people and the community.'
	} as Text
};

/** Optional details for a gallery photo. */
export interface GalleryInfo {
	/** Short event name; photos with the same event share a filter button (e.g. 'DGF'). */
	event?: string;
	caption?: Text;
	/** Describes the photo for people using screen readers. Defaults to the caption. */
	alt?: Text;
}

/**
 * Captions and event tags for gallery photos, keyed by file name.
 * Photos themselves go in src/lib/assets/gallery/ — they show up automatically.
 */
export const galleryInfo: Record<string, GalleryInfo> = {
	// Example (uncomment and use your real file name):
	// '01-dgf-stage.jpg': {
	// 	event: 'DGF',
	// 	caption: { ja: 'デジタル・ガバメント・フォーラムの会場', en: 'Digital Government Forum venue' }
	// }
};

/** Short line under the Gallery heading. */
export const galleryLead: Text = {
	ja: 'イベントカメラマンとして撮影した写真です。',
	en: 'Photos I took as an event photographer.'
};
