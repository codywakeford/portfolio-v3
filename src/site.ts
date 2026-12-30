// Who the site is about, and where else to find him.
export const site = {
	first: 'Cody',
	last: 'Wakeford',
	name: 'Cody Wakeford',
	title: 'Engineer',
	line: 'I build the runtime around AI agents.',
	// the card's picture: a file in media/, named without the extension. Empty, the initials stand in
	avatar: 'profile-pic',
	email: 'codypwakeford@gmail.com',
	// as it should read; clicking it in the sidebar copies it as written
	mobile: '07570 068765',
	place: 'Greater Manchester, UK',
	// where it's served, for the links and the picture a shared page carries: it has to be an address that answers
	url: 'https://portfolio-t53zrgvpga-ew.a.run.app',
	// the overview's facts strip, as a project page shows its role and years
	facts: [
		{ label: 'Based', value: 'Greater Manchester · remote or hybrid' },
		{ label: 'Looking for', value: 'Engineering roles in AI, dev tools, robotics software' },
		{ label: 'Available', value: 'Now' },
	],
	socials: [
		{ label: 'GitHub', href: 'https://github.com/codywakeford', icon: 'github' },
		{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/cody-wakeford-a184a430a/', icon: 'linkedin' },
		{ label: 'X', href: 'https://x.com/codywakeford', icon: 'x' },
		{ label: 'Email', href: 'mailto:codypwakeford@gmail.com', icon: 'mail' },
	],
} as const
