import type { Component } from 'vue'
import { ViteSSG } from 'vite-ssg'
import App from './App.vue'
import DocPage from './components/DocPage.vue'
import Callout from './components/Callout.vue'
import Figure from './components/Figure.vue'
import Gallery from './components/Gallery.vue'
import Clip from './components/Clip.vue'
import Cv from './components/Cv.vue'
import Overview from './content/overview.md'
import { routes } from './content'

// pages for working on the site, only under bun dev: the build never sees them
const dev = import.meta.env.DEV ? [{ path: '/dev/assets', component: () => import('./dev/Assets.vue') }] : []
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@fontsource/silkscreen/latin-400.css'
import '@fontsource/silkscreen/latin-700.css'
import './styles/theme.css'
import './styles/prose.css'

// every drawing in diagrams/ is usable by its file's name, as <AxonLayers />; the parts they share are not pages' business
const diagrams = import.meta.glob<Component>(['./components/diagrams/*.vue', '!./components/diagrams/{Diagram,Node,Arrow}.vue'], { eager: true, import: 'default' })

export const createApp = ViteSSG(
	App,
	{
		routes: [{ path: '/', component: Overview }, { path: '/cv', component: Cv }, ...routes, ...dev],
		scrollBehavior(to, _from, saved) {
			if (saved) return saved
			if (to.hash) return { el: to.hash, top: 96, behavior: 'smooth' }
			return { top: 0, behavior: 'smooth' }
		},
	},
	({ app }) => {
		// the components a markdown page may use by name
		app.component('DocPage', DocPage)
		app.component('Callout', Callout)
		app.component('Figure', Figure)
		app.component('Gallery', Gallery)
		app.component('Clip', Clip)
		for (const [file, diagram] of Object.entries(diagrams)) app.component(file.replace(/^.*\/|\.vue$/g, ''), diagram)
	},
)
