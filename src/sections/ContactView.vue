<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { information } from '@/data/information'
import { config } from '@/data/config'

interface Turnstile {
  render: (element: HTMLElement, options: Record<string, unknown>) => string
  reset: (id: string) => void
  remove: (id: string) => void
}
declare global { interface Window { turnstile?: Turnstile } }
const email = ref('')
const message = ref('')
const website = ref('')
const token = ref('')
const feedback = ref('')
const pending = ref(false)
const ready = ref(false)
const widget = ref<HTMLElement | null>(null)
let widgetId: string | undefined
let disposed = false

onMounted(async () => {
  try {
    const response = await fetch(`${config.api}/contact/config`)
    if (!response.ok) throw new Error('unavailable')
    const { siteKey } = await response.json() as { siteKey: string }
    await new Promise<void>((resolve, reject) => {
      if (window.turnstile) return resolve()
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.onload = () => resolve()
      script.onerror = () => reject(new Error('verification unavailable'))
      document.head.appendChild(script)
    })
    if (disposed || !widget.value || !window.turnstile) return
    widgetId = window.turnstile.render(widget.value, {
      sitekey: siteKey, action: 'contact',
      callback: (value: string) => { token.value = value },
      'expired-callback': () => { token.value = '' },
      'error-callback': () => { token.value = ''; feedback.value = 'Verification failed. Please try again or email me directly.' },
    })
    ready.value = true
  } catch {
    feedback.value = 'The contact form is unavailable. Please email me directly.'
  }
})
onBeforeUnmount(() => {
  disposed = true
  if (widgetId && window.turnstile) window.turnstile.remove(widgetId)
})

async function sendMessage() {
  if (!token.value || pending.value) return
  pending.value = true
  feedback.value = ''
  try {
    const response = await fetch(`${config.api}/contact`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, message: message.value, website: website.value, token: token.value }),
    })
    if (!response.ok) {
      const result = await response.json().catch(() => ({})) as { error?: string }
      throw new Error(result.error || 'Unable to send your message. Please try again.')
    }
    email.value = ''
    message.value = ''
    website.value = ''
    feedback.value = 'Your message has been sent. Thank you!'
  } catch (error) {
    feedback.value = error instanceof Error ? error.message : 'Unable to send your message. Please try again.'
  } finally {
    token.value = ''
    if (widgetId && window.turnstile) window.turnstile.reset(widgetId)
    pending.value = false
  }
}
</script>

<template>
  <div class="flex flex-col items-center justify-start px-6 pb-20 md:pb-28">
    <div class="w-full max-w-sm text-center">
      <h1 class="text-3xl mb-12">Contact</h1>
      <p class="text-md mb-5">Contact me directly</p>
      <a class="hover:underline border border-black/40 dark:border-white/40 p-3" :href="'mailto:' + information.mail">{{ information.mail }}</a>
      <hr class="mt-10 border-black/40 dark:border-white/40" />
      <p class="mb-5 mt-5 text-md">or here</p>
      <form class="grid gap-4 p-6 bg-black/5 dark:bg-white/2 border border-black/20 dark:border-white/20 text-left" @submit.prevent="sendMessage">
        <label for="contact-email" class="sr-only">Your email</label>
        <input id="contact-email" v-model="email" class="border-b pb-2 bg-transparent focus:outline-none focus:placeholder-transparent" type="email" placeholder="Your email" maxlength="254" autocomplete="email" required />
        <label for="contact-message" class="sr-only">Your message</label>
        <textarea id="contact-message" v-model="message" class="min-h-30 border-b pb-2 bg-transparent focus:outline-none focus:placeholder-transparent" placeholder="Your message" maxlength="5000" required />
        <div class="honeypot" aria-hidden="true"><label for="contact-website">Website</label><input id="contact-website" v-model="website" tabindex="-1" autocomplete="off" /></div>
        <div ref="widget" class="flex justify-center overflow-hidden" />
        <button class="p-3 border border-current disabled:opacity-50" type="submit" :disabled="!ready || !token || pending">{{ pending ? 'Sending…' : 'Send message' }}</button>
        <p v-if="feedback" role="status" class="text-sm">{{ feedback }}</p>
      </form>
    </div>
  </div>
</template>

<style scoped>
.honeypot { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
</style>
