// All portfolio content lives here. Edit this file to update the site.

export interface Competition {
	name: string;
	organizer?: string;
	description: string;
	/** Optional: fill in when you have the details. Empty fields are hidden on the site. */
	year?: string;
	team?: string;
	result?: string;
	categories?: string[];
}

export interface Entry {
	title: string;
	place?: string;
	period?: string;
	description?: string;
}

export interface SkillGroup {
	title: string;
	titleJa: string;
	items: string[];
}

export interface Language {
	name: string;
	nameJa: string;
	level: string;
}

export const profile = {
	name: 'Vongmeng TAING',
	nameJa: 'タイン・ヴォンメン',
	role: 'Cybersecurity Student · CTF Player',
	roleJa: 'サイバーセキュリティを学ぶ大学生',
	location: 'Phnom Penh, Cambodia',
	email: 'taingvongmeng68@gmail.com',
	github: 'https://github.com/vongmeng3',
	/** Put your photo in /static (e.g. static/profile.jpg) and set this to '/profile.jpg'. */
	photo: null as string | null,
	about: [
		'I am a hardworking and ambitious university student at the American University of Phnom Penh (AUPP), with broad skills in technology, cybersecurity, design, and photography.',
		'I compete in national and regional Capture The Flag (CTF) competitions and volunteer at national digital events, because I believe security is built by people who keep learning and help their community.',
		'I am studying Japanese and want to bring my skills to a Japanese company, where quality, teamwork, and trust matter as much as technical ability.'
	]
};

export const competitions: Competition[] = [
	{
		name: 'Cambodia National Cybersecurity Competition (CNCC)',
		organizer: 'Ministry of Posts and Telecommunications (MPTC)',
		description:
			'National Capture The Flag (CTF) competition that builds local cybersecurity talent in Cambodia.'
	},
	{
		name: 'Lancang-Mekong Cybersecurity Competition',
		description:
			'Regional CTF competition bringing together cybersecurity teams from the Lancang-Mekong countries.'
	}
];

export const experience: Entry[] = [
	{
		title: 'Organizer — Digital Government Forum (DGF)',
		place: 'Ministry of Posts and Telecommunications (MPTC)',
		description: 'Helped organize and run the national Digital Government Forum events.'
	},
	{
		title: 'Event Photographer — IACT',
		description: 'Covered the IACT event as a photographer.'
	},
	{
		title: 'Event Photographer — AMT Scholarship',
		description: 'Photographed the AMT scholarship program.'
	},
	{
		title: 'Volunteer — AUPP Sangkran',
		place: 'American University of Phnom Penh',
		description: 'Volunteered at the AUPP Khmer New Year (Sangkran) celebration.'
	},
	{
		title: 'Member — Union of Youth Federations of Cambodia',
		description: 'Member of the national youth organization.'
	}
];

export const achievements: Entry[] = [
	{ title: 'Grade A — National Exam', period: '2023' },
	{ title: 'Top #1 — English Public Speaking Competition', place: 'BELTEI Campus' },
	{ title: 'Top #1 — Physics Competition', place: 'Campus' },
	{ title: 'Campus Design Competition', period: '2024' },
	{ title: 'Photography Competition', description: 'Participant' }
];

export const certifications: Entry[] = [
	{ title: 'Linux Fundamentals', place: 'CYBERIUM' },
	{ title: 'Solid Edge (3D Design)', place: 'SIEMENS' },
	{ title: 'ALEKS' },
	{ title: 'National Diploma Certificate', place: 'Cambodia' }
];

export const education: Entry[] = [
	{ title: 'American University of Phnom Penh (AUPP)', period: 'Jan 2024 – Present' },
	{ title: 'BELTEI International University', period: 'Dec 2023 – Present' },
	{
		title: 'Academia 4.0 — Cohort II',
		place: 'Union of Youth Federations of Cambodia',
		period: 'Aug 2022 – Dec 2022'
	},
	{ title: 'High School', place: 'BELTEI International School', period: '2020 – 2023' },
	{ title: 'Secondary School', place: 'BELTEI International School', period: '2017 – 2020' },
	{ title: 'Primary School', place: 'Chbar Ampou I School', period: '2011 – 2017' }
];

export const skills: SkillGroup[] = [
	{
		title: 'Cybersecurity',
		titleJa: 'セキュリティ',
		items: ['Capture The Flag (CTF)', 'Linux fundamentals']
	},
	{
		title: 'IT Support',
		titleJa: 'ITサポート',
		items: ['Troubleshooting', 'Hardware & software setup']
	},
	{
		title: 'Development',
		titleJa: '開発',
		items: ['TypeScript', 'SvelteKit', 'Git & GitHub', 'Cloudflare Workers']
	},
	{
		title: 'Creative',
		titleJa: 'クリエイティブ',
		items: ['Graphic design', 'Photography', '3D design (Solid Edge)', 'Social media']
	}
];

export const languages: Language[] = [
	{ name: 'Khmer', nameJa: 'クメール語', level: 'Native' },
	{ name: 'English', nameJa: '英語', level: 'Fluent' },
	{ name: 'Japanese', nameJa: '日本語', level: 'Beginner — currently studying' }
];
