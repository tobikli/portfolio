<script setup lang="ts">
import { useDark, useToggle } from '@vueuse/core'
import { nextTick, onMounted, ref } from 'vue'
import bg from '@/assets/bg.mp3'

const isDark = useDark({
  storageKey: 'vueuse-color-scheme',
  valueDark: 'dark',
  valueLight: 'light',
  initialValue: 'dark',
})
const toggleDark = useToggle(isDark)

const toggleTheme = async () => {
  toggleDark()

  // iOS Safari only recalculates the status bar color when a full-screen
  // compositing layer is inserted/removed (exactly what the popup overlay does).
  // Briefly inject a transparent fixed overlay to force that recalculation.
  await nextTick()
  const overlay = document.createElement('div')
  const previousOverflow = document.body.style.overflow
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:99999;pointer-events:none;backdrop-filter:blur(0px);-webkit-backdrop-filter:blur(0px)'
  document.body.style.overflow = 'hidden'
  document.body.appendChild(overlay)
  await new Promise((r) => requestAnimationFrame(r))
  await new Promise((r) => requestAnimationFrame(r))
  document.body.removeChild(overlay)
  document.body.style.overflow = previousOverflow
}
const audio = new Audio(bg)
onMounted(() => {
  audio.volume = 0.05
  audio.loop = true
})
const isMusicOn = ref(false)
const toggleMusic = () => {
  isMusicOn.value = !isMusicOn.value
  if (isMusicOn.value) {
    audio.play()
  } else {
    audio.pause()
  }
}

</script>

<template>
  <div class="toggle-menu fixed z-8999 bg-gray-600/7 backdrop-blur-xs grid grid-cols-1">
    <button
      @click="toggleMusic"
      :aria-label="isMusicOn ? 'Mute music' : 'Play music'"
      class="inline-flex items-center justify-center w-10 h-10 hover:scale-105 transform-gpu transition cursor-hover"
    >
      <font-awesome-icon :icon="isMusicOn ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark'" />
    </button>
    <div class="w-6 h-px bg-gray-500/40 mx-auto" />
    <button
      @click="toggleTheme"
      class="inline-flex items-center justify-center w-10 h-10 hover:scale-105 transform-gpu transition cursor-hover"
    >
      <Transition name="icon-cross" mode="out-in">
        <span :key="isDark ? 'sun' : 'moon'" class="icon-cross-wrap">
          <font-awesome-icon :icon="isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon'" />
        </span>
      </Transition>
    </button>
  </div>
</template>

<style>
.toggle-menu {
  bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
  right: calc(1rem + env(safe-area-inset-right, 0px));
}

.icon-cross-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.icon-cross-enter-active,
.icon-cross-leave-active {
  transition: opacity 0.2s ease;
}
.icon-cross-enter-from,
.icon-cross-leave-to {
  opacity: 0;
}
</style>
