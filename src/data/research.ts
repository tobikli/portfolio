import type { MarkdownEntry } from './markdown'

export interface ResearchEntry {
  title: string
  description: string
  date: string
  pdfthesis: string
  pdfpresentation: string | null
  link?: string
}

const researchFiles = import.meta.glob<MarkdownEntry<ResearchEntry>>('./content/research/*.md', {
  eager: true,
  import: 'default',
})

const pdfFiles = import.meta.glob('./content/research/papers/*', {
  eager: true,
  import: 'default',
})

function resolvePdf(name?: string | null) {
  if (!name) return null

  const match = Object.entries(pdfFiles).find(([path]) => path.endsWith(`/${name}`))
  return (match?.[1] as string) ?? null
}

function parseResearch({ data: frontmatter }: MarkdownEntry<ResearchEntry>): ResearchEntry {
  const pdfthesis = resolvePdf(frontmatter.pdfthesis) ?? ''
  const pdfpresentation = resolvePdf(frontmatter.pdfpresentation)

  return {
    title: frontmatter.title ?? '',
    description: frontmatter.description ?? '',
    date: frontmatter.date ?? '',
    pdfthesis,
    pdfpresentation,
    link: frontmatter.link,
  }
}

export const researches: ResearchEntry[] = Object.entries(researchFiles)
  .map(([path, entry]) => ({ path, entry: parseResearch(entry) }))
  .sort((a, b) => (a.path < b.path ? 1 : -1))
  .map((item) => item.entry)
