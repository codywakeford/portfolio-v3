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
import Phone from '~icons/ri/phone-line'
import Pin from '~icons/ri/map-pin-line'
import Copy from '~icons/ri/file-copy-line'
import Check from '~icons/ri/check-line'
import Globe from '~icons/ri/global-line'
import Book from '~icons/ri/book-open-line'
import Play from '~icons/ri/play-line'
import Store from '~icons/ri/store-2-line'
import Paper from '~icons/ri/file-text-line'
import Cv from '~icons/ri/file-user-line'
import Download from '~icons/ri/download-line'
import Printer from '~icons/ri/printer-line'
import Box from '~icons/ri/box-3-line'
import Shield from '~icons/ri/shield-check-line'
import Map from '~icons/ri/road-map-line'

const ICONS = { github: Github, x: X, linkedin: Linkedin, mail: Mail, menu: Menu, close: Close, out: Out, info: Info, phone: Phone, pin: Pin, copy: Copy, check: Check, globe: Globe, book: Book, play: Play, store: Store, paper: Paper, cv: Cv, download: Download, printer: Printer, box: Box, shield: Shield, map: Map }

defineProps<{ name: keyof typeof ICONS }>()
</script>

<template>
	<component :is="ICONS[name]" class="icon" aria-hidden="true" />
</template>

<style scoped>
.icon { width: 1em; height: 1em; flex: none; }
</style>
