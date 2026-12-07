<script setup lang="ts">
import { watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import ToggleMenu from '@/components/ToggleMenu.vue'
import AppBadge from '@/components/AppBadge.vue'

const route = useRoute()

watch(
  () => route.path,
  (path) => {
    const url = new URL(path, window.location.origin).href
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url)
  },
  { immediate: true },
)
</script>

<template>
  <RouterView />
  <ToggleMenu />
  <AppBadge />
</template>
