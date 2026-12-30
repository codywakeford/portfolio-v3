// The CV, as one page. A job holds several pieces of work, each named, so a year alone at ArcLabs reads as the
// five products it was. The page of each says the rest: this only has to earn the click.
export type Work = { name: string, kind: string, text: string, to?: string }
export type Job = { role: string, at: string, years: string, text?: string, work?: Work[] }

export const cv = {
	title: 'Software engineer · AI agents and developer tools',
	profile: 'I design and build whole systems: the runtime an AI agent lives in, the tools to see inside it, and the product around them. I’m self-taught, and I’ve taken an open-source agent platform from first idea to published product on my own. I’m looking for a team with hard problems in AI, developer tools or robotics software.',
	jobs: [
		{
			role: 'Founder and engineer', at: 'ArcLabs', years: '2025 – present',
			text: 'Open-source tools for building AI agents and seeing how they think. I design, build, ship and run all of it.',
			work: [
				{ name: 'Axon', kind: 'agent runtime and framework', to: '/projects/axon', text: 'Runs each agent as its own operating-system process, so it can be contained, stopped, and picked up again from another app. The same agent works with models from OpenAI, Anthropic, Google or your own machine.' },
				{ name: 'Cognet', kind: 'engine for agents’ minds', to: '/projects/cognet', text: 'Each part declares what it reads and writes; the engine works out the order, and runs fast reflexes alongside slow model calls. Parts can be written in TypeScript, Rust or Python.' },
				{ name: 'Fleet', kind: 'debugger, as a VS Code extension', to: '/projects/fleet', text: 'Shows what an agent senses, decides and does as it happens, and traces any belief back to where it came from.' },
				{ name: 'Platform', kind: 'accounts, registry and releases', to: '/projects/platform', text: 'A Bun and PostgreSQL backend with billing, and a package registry that speaks npm’s protocol. My release tool tests against a real stack, publishes, then checks what users will get.' },
				{ name: 'Terraverse', kind: 'voxel world for people and agents', to: '/projects/terraverse', text: 'A fork of the Luanti engine with round planets and its own chemistry, a TypeScript API for making games in it, and a launcher for Windows and Linux.' },
			],
		},
		{
			role: 'Freelance software developer', at: 'Self-employed', years: '2023 – 2025',
			work: [
				{ name: 'AI assistant', kind: 'for a wealth manager', to: '/projects/freelance', text: 'Chat, connected services, tools and memory, built in a two-person partnership where I did the engineering. The runtime I started for it grew into Axon.' },
				{ name: 'Client sites', kind: 'design and build', to: '/projects/freelance', text: 'An online store with Stripe payments and its own dashboard, and an estate agency’s site with property management, whose owner wrote: “I can’t recommend him highly enough!”' },
				{ name: 'Gourmai', kind: 'AI recipe generator, my own', to: '/projects/gourmai', text: 'Split one unreliable GPT prompt into fourteen smaller calls, run in parallel wherever one didn’t need another.' },
			],
		},
		{
			role: 'Catering equipment engineer', at: 'MCFT, UNOX, Marren', years: '2018 – 2023',
			text: 'From trainee at 16 to field engineer with my own route. Ran UNOX’s service workshop for over a year and trained a colleague. Found electrical and mechanical faults on live equipment, with the customer waiting.',
		},
	] satisfies Job[] as Job[],
	skills: [
		{ label: 'Languages', text: 'TypeScript (main), Rust, Python, SQL, some C++' },
		{ label: 'AI', text: 'Agent runtimes, tool use, running several models together, tracing; OpenAI, Anthropic, Google, Ollama' },
		{ label: 'Backend', text: 'Node, Bun, PostgreSQL, Stripe, Docker, Google Cloud Run' },
		{ label: 'Interfaces', text: 'Vue, Nuxt, CSS, VS Code extensions, terminal apps' },
		{ label: 'Systems', text: 'Linux process isolation, IPC, profiling, automated testing and releases' },
	],
}
