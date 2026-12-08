<script setup lang="ts">
// Our own thumb for the subclass vote (Marco, 2026-12-08: no emoji). Drawn in the site's gold; `down` turns it over.
defineProps<{ down?: boolean }>()
</script>

<template>
  <svg class="thumb" :class="{ down }" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
    <rect x="2" y="10" width="4" height="11" rx="1" />
    <path d="M6 11 L10 4 Q11 2 13 3 Q14.5 4 14 6 L13 9.5 H19.5 Q21.5 9.5 21 12 L19.5 19 Q19 21 17 21 H6 Z" />
  </svg>
</template>

<style scoped>
.thumb { fill: rgba(201, 168, 76, 0.18); stroke: #c9a84c; stroke-width: 1.6; stroke-linejoin: round; vertical-align: -4px; }
.thumb.down { transform: rotate(180deg); fill: rgba(139, 37, 0, 0.25); stroke: #c46a4a; }
</style>
