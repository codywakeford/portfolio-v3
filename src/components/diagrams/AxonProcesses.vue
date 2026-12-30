<script setup lang="ts">
// What can a hostile agent take? The daemon's side of the line, and the agent's
import Diagram from './Diagram.vue'
</script>

<template>
	<Diagram
		:width="700" :height="400"
		caption="Two processes. What can't be un-stolen stays on the left."
		label="Terminal, CLI and Fleet talk to a daemon, which holds the provider credential, the session log and the approval decision. Two sockets, control and data, join it to a separate agent process holding the mind, its tools, the code the model writes and the kernel. Only the daemon talks to the model provider."
	>
		<rect class="box" x="20" y="4" width="210" height="40" rx="3" /><text class="mid" x="125" y="29">Terminal · CLI · Fleet</text>
		<path class="line" d="M125 44 V86" marker-end="url(#tip)" />

		<rect class="hot" x="0" y="90" width="250" height="214" rx="3" />
		<text class="tag accent" x="16" y="113">THE DAEMON</text>
		<g v-for="(name, i) in ['Provider credential', 'Session log', 'Approval decision']" :key="name">
			<rect class="box" x="16" :y="126 + i * 56" width="218" height="44" rx="3" />
			<text x="32" :y="153 + i * 56">{{ name }}</text>
		</g>
		<path class="line" d="M125 304 V346" marker-end="url(#tip)" />
		<rect class="box" x="20" y="350" width="210" height="40" rx="3" /><text class="mid" x="125" y="375">Model provider</text>

		<path class="line" d="M254 166 H406" marker-start="url(#tip)" marker-end="url(#tip)" />
		<text class="tag mid accent" x="330" y="140">control</text><text class="tag mid" x="330" y="156">start · stop · ask</text>
		<path class="line" d="M254 246 H406" marker-start="url(#tip)" marker-end="url(#tip)" />
		<text class="tag mid accent" x="330" y="220">data</text><text class="tag mid" x="330" y="236">tokens · events</text>

		<rect class="soft" x="410" y="90" width="288" height="214" rx="3" />
		<text class="tag" x="426" y="113">THE AGENT · its own process</text>
		<rect class="box" x="426" y="126" width="122" height="44" rx="3" /><text class="mid" x="487" y="153">Mind</text>
		<rect class="box" x="560" y="126" width="122" height="44" rx="3" /><text class="mid" x="621" y="153">Tools</text>
		<rect class="box" x="426" y="182" width="256" height="44" rx="3" /><text class="mid" x="554" y="209">Code the model writes</text>
		<rect class="box" x="426" y="238" width="256" height="50" rx="3" />
		<text class="mid" x="554" y="259">Kernel</text><text class="sub mid" x="554" y="277">schedules, checks, records</text>
		<text class="sub mid" x="554" y="328">Dashed: the Linux box, built round all of it</text>
		<text class="sub mid" x="554" y="346">when a policy asks for one</text>
	</Diagram>
</template>
