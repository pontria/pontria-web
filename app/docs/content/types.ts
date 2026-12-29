export type Engine = {
  name: string
  role: string
  license?: string
  href?: string
}

export type StepItem = {
  title: string
  text: string
  code?: string
}

export type Block =
  | { type: 'p'; text: string }
  | { type: 'steps'; items: StepItem[] }
  | { type: 'code'; code: string; caption?: string }
  | { type: 'callout'; tone: 'note' | 'tip' | 'warning'; title?: string; text: string }
  | { type: 'screenshot'; src: string; alt: string; caption?: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'cards'; items: { title: string; text: string; href: string }[] }

export type DocSection = {
  id: string
  title: string
  blocks: Block[]
}

export type DocPage = {
  slug: string
  title: string
  navTitle?: string
  description: string
  engines?: Engine[]
  image?: { src: string; alt: string; caption?: string }
  intro: string[]
  sections: DocSection[]
}

export type DocCategory = {
  id: string
  title: string
  description: string
  pages: DocPage[]
}
