import type { MarkdownEntry } from './markdown'

export interface EducationEntry {
  school: string
  degree: string
  information: string
  time: string
  link: string
  image?: string
}

const educationFiles = import.meta.glob<MarkdownEntry<EducationEntry>>('./content/education/*.md', {
  eager: true,
  import: 'default',
})

const educationImageFiles = import.meta.glob('./content/education/images/*', {
  eager: true,
  import: 'default',
}) as Record<string, string>

function resolveEducationImage(image: string | undefined) {
  if (!image) {
    return ''
  }

  if (/^(https?:)?\/\//.test(image) || image.startsWith('/')) {
    return image
  }

  const normalizedImage = image.replace(/^\.\//, '')
  const imagePath = `./content/education/images/${normalizedImage}`

  return educationImageFiles[imagePath] ?? ''
}

function parseEducation({ data: frontmatter }: MarkdownEntry<EducationEntry>) {
  return {
    school: frontmatter.school ?? '',
    degree: frontmatter.degree ?? '',
    information: frontmatter.information ?? '',
    time: frontmatter.time ?? '',
    link: frontmatter.link ?? '',
    image: resolveEducationImage(frontmatter.image),
  }
}

export const education: EducationEntry[] = Object.entries(educationFiles)
  .map(([path, entry]) => ({ path, entry: parseEducation(entry) }))
  .sort((a, b) => (a.path < b.path ? 1 : -1))
  .map((item) => item.entry)
