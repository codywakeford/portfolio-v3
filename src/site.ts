// Who the site is about, and where else to find him. TODO: the real LinkedIn, email and domain.
export const site = {
	first: 'Cody',
	last: 'Wakeford',
	name: 'Cody Wakeford',
	line: 'Engineer. I build machines and the tools to see inside them.',
	url: 'https://example.com',
	// the overview's facts strip, as a project page shows its role and years
	facts: [
		{ label: 'Based', value: 'Greater Manchester, UK' },
		{ label: 'Now', value: 'ArcLabs' },
		{ label: 'Open to', value: 'Engineering roles' },
	],
	socials: [
		{ label: 'GitHub', href: 'https://github.com/codywakeford', icon: 'github' },
		{ label: 'X', href: 'https://x.com/codywakeford', icon: 'x' },
		{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/TODO', icon: 'linkedin' },
		{ label: 'Email', href: 'mailto:TODO', icon: 'mail' },
	],
} as const
