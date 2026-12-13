<script setup lang="ts">
// The few icons the site uses, by name, so no page imports icon files itself
import Github from '~icons/ri/github-fill'
import X from '~icons/ri/twitter-x-fill'
import Linkedin from '~icons/ri/linkedin-box-fill'
import Mail from '~icons/ri/mail-line'
import Menu from '~icons/ri/menu-line'
import Close from '~icons/ri/close-line'
import Out from '~icons/ri/arrow-right-up-line'
import Info from '~icons/ri/information-line'

const ICONS = { github: Github, x: X, linkedin: Linkedin, mail: Mail, menu: Menu, close: Close, out: Out, info: Info }

defineProps<{ name: keyof typeof ICONS }>()
</script>

<template>
	<component :is="ICONS[name]" class="icon" aria-hidden="true" />
</template>

<style scoped>
.icon { width: 1em; height: 1em; flex: none; }
</style>
