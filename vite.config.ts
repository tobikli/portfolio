import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import matter from 'gray-matter'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    {
      name: 'portfolio-markdown',
      enforce: 'pre',
      transform(source, id) {
        if (!id.includes('/src/data/content/') || !id.endsWith('.md')) return
        const { data, content } = matter(source)
        return { code: `export default ${JSON.stringify({ data, content })}`, map: null }
      },
    },
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'vue-runtime', test: /node_modules\/(?:vue|@vue)\// }],
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
})
