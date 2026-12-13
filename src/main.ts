import { ViteSSG } from 'vite-ssg'
import App from './App.vue'
import DocPage from './components/DocPage.vue'
import Callout from './components/Callout.vue'
import Figure from './components/Figure.vue'
import Overview from './content/overview.md'
import { routes } from './content'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import './styles/theme.css'
import './styles/prose.css'

export const createApp = ViteSSG(
	App,
	{
		routes: [{ path: '/', component: Overview }, ...routes],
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
	},
)
