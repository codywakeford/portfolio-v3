// Who the site is about, and where else to find him. TODO: the real LinkedIn.
export const site = {
	first: 'Cody',
	last: 'Wakeford',
	name: 'Cody Wakeford',
	line: 'Engineer. I build the runtime around AI agents.',
	// the card's picture: a file in media/, named without the extension. Empty, the initials stand in
	avatar: '',
	email: 'codypwakeford@gmail.com',
	// as it should read; clicking it in the sidebar copies it as written
	mobile: '07570 068765',
	place: 'Greater Manchester, UK',
	url: 'https://codywakeford.arclabs.it',
	// the overview's facts strip, as a project page shows its role and years
	facts: [
		{ label: 'Based', value: 'Greater Manchester · remote or hybrid' },
		{ label: 'Looking for', value: 'Engineering roles in AI, dev tools, robotics software' },
		{ label: 'Available', value: 'Now' },
	],
	socials: [
		{ label: 'GitHub', href: 'https://github.com/codywakeford', icon: 'github' },
		{ label: 'X', href: 'https://x.com/codywakeford', icon: 'x' },
		{ label: 'Email', href: 'mailto:codypwakeford@gmail.com', icon: 'mail' },
	],
} as const
