<script setup lang="ts">
// Which layer stops what? The kernel's check covers what's asked for; the box covers everything
import Diagram from './Diagram.vue'
</script>

<template>
	<Diagram
		:width="700" :height="250"
		caption="The kernel's check answers politely. The box is what holds."
		label="Code the model wrote reaches the machine two ways. Tools and commands go through the kernel's check, which allows, asks a person or denies with a typed error. A direct runtime call skips that check. Both must pass through the Linux box, which limits files, network and memory."
	>
		<rect class="box" x="1" y="98" width="140" height="58" rx="3" />
		<text class="mid" x="71" y="123">Code the</text><text class="mid" x="71" y="141">model wrote</text>

		<path class="line" d="M71 98 V50 H221" marker-end="url(#tip)" /><text class="tag" x="80" y="40">tool or command</text>
		<rect class="box" x="225" y="22" width="180" height="56" rx="3" />
		<text class="mid" x="315" y="46">Kernel's check</text><text class="sub mid" x="315" y="64">allow · ask · deny</text>
		<path class="line" d="M405 50 H456" marker-end="url(#tip)" />
		<path class="line" d="M315 78 V112" marker-end="url(#tip)" />
		<rect class="box" x="225" y="116" width="180" height="44" rx="3" />
		<text class="sub mid" x="315" y="143">denied: a typed error</text>

		<path class="line" d="M71 156 V210 H456" marker-end="url(#tip)" /><text class="tag" x="80" y="200">a direct call to the runtime</text>

		<rect class="hot" x="460" y="10" width="124" height="230" rx="3" />
		<text class="mid" x="522" y="98">Linux box</text>
		<text class="sub mid" x="522" y="124">files</text><text class="sub mid" x="522" y="142">network</text><text class="sub mid" x="522" y="160">memory</text>
		<path class="line" d="M584 127 H614" marker-end="url(#tip)" />
		<rect class="box" x="618" y="98" width="81" height="58" rx="3" /><text class="mid" x="658" y="132">Machine</text>
	</Diagram>
</template>
