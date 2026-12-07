import type { MarkdownEntry } from './markdown'

export interface WorkEntry {
  place: string
  role: string
  information: string
  time: string
  link: string
  image?: string
}

const workFiles = import.meta.glob<MarkdownEntry<WorkEntry>>('./content/work/*.md', {
  eager: true,
  import: 'default',
})

const workImageFiles = import.meta.glob('./content/work/images/*', {
  eager: true,
  import: 'default',
}) as Record<string, string>

function resolveWorkImage(image: string | undefined) {
  if (!image) {
    return ''
  }

  if (/^(https?:)?\/\//.test(image) || image.startsWith('/')) {
    return image
  }

  const normalizedImage = image.replace(/^\.\//, '')
  const imagePath = `./content/work/images/${normalizedImage}`

  return workImageFiles[imagePath] ?? ''
}

function parseWork({ data: frontmatter }: MarkdownEntry<WorkEntry>) {
  return {
    place: frontmatter.place ?? '',
    role: frontmatter.role ?? '',
    information: frontmatter.information ?? '',
    time: frontmatter.time ?? '',
    link: frontmatter.link ?? '',
    image: resolveWorkImage(frontmatter.image),
  }
}

export const work: WorkEntry[] = Object.entries(workFiles)
  .map(([path, entry]) => ({ path, entry: parseWork(entry) }))
  .sort((a, b) => (a.path < b.path ? 1 : -1))
  .map((item) => item.entry)
