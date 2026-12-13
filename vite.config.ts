import { defineConfig } from 'vite'
import Vue from '@vitejs/plugin-vue'
import Markdown from 'unplugin-vue-markdown/vite'
import Icons from 'unplugin-icons/vite'
import Shiki from '@shikijs/markdown-exit'
import { headings } from './build/headings.ts'

export default defineConfig({
	plugins: [
		Vue({ include: [/\.vue$/, /\.md$/] }),
		Markdown({
			// every page renders inside DocPage, which gets the frontmatter as a prop
			wrapperComponent: 'DocPage',
			wrapperClasses: 'prose',
			markdownSetup(md) {
				md.use(headings)
				md.use(Shiki({ theme: 'vitesse-dark' }))
			},
		}),
		Icons({ compiler: 'vue3' }),
	],
	ssgOptions: {
		formatting: 'none',
	},
})
