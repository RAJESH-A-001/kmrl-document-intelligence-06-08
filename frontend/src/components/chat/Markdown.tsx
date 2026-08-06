import type { ReactNode } from 'react'

// Renders inline markdown (**bold**, *italic*, `code`, [text](url)) as React nodes.
function renderInline(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*.+?\*\*|\*.+?\*|`.+?`|\[.+?\]\(.+?\))/g).filter(Boolean)

  return tokens.map((token, index) => {
    if (token.startsWith('**') && token.endsWith('**')) {
      return <strong key={index}>{token.slice(2, -2)}</strong>
    }
    if (token.startsWith('`') && token.endsWith('`')) {
      return (
        <code key={index} className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.85em]">
          {token.slice(1, -1)}
        </code>
      )
    }
    const linkMatch = token.match(/^\[(.+)\]\((.+)\)$/)
    if (linkMatch) {
      return (
        <a
          key={index}
          href={linkMatch[2]}
          target="_blank"
          rel="noreferrer"
          className="text-kmrl-teal underline"
        >
          {linkMatch[1]}
        </a>
      )
    }
    if (token.startsWith('*') && token.endsWith('*')) {
      return <em key={index}>{token.slice(1, -1)}</em>
    }
    return token
  })
}

/** Minimal markdown → JSX. Supports paragraphs, headings, bullet/numbered
 * lists, fenced code blocks, and basic inline formatting — enough for the
 * AI chat answers without pulling in a markdown dependency. */
export default function Markdown({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let listBuffer: { ordered: boolean; items: string[] } | null = null
  let codeBuffer: string[] | null = null
  let paragraphBuffer: string[] = []

  const flushParagraph = () => {
    if (paragraphBuffer.length > 0) {
      blocks.push(<p key={blocks.length}>{renderInline(paragraphBuffer.join(' '))}</p>)
      paragraphBuffer = []
    }
  }

  const flushList = () => {
    if (listBuffer) {
      const Tag = listBuffer.ordered ? 'ol' : 'ul'
      blocks.push(
        <Tag key={blocks.length} className={listBuffer.ordered ? 'list-decimal pl-5' : 'list-disc pl-5'}>
          {listBuffer.items.map((item, index) => (
            <li key={index}>{renderInline(item)}</li>
          ))}
        </Tag>
      )
      listBuffer = null
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trimEnd()

    if (line.trim().startsWith('```')) {
      if (codeBuffer === null) {
        flushParagraph()
        flushList()
        codeBuffer = []
      } else {
        blocks.push(
          <pre key={blocks.length} className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs text-slate-100">
            <code>{codeBuffer.join('\n')}</code>
          </pre>
        )
        codeBuffer = null
      }
      continue
    }
    if (codeBuffer !== null) {
      codeBuffer.push(rawLine)
      continue
    }

    const heading = line.match(/^(#{1,3})\s+(.*)/)
    if (heading) {
      flushParagraph()
      flushList()
      const level = heading[1].length
      const sizeClass = level === 1 ? 'text-lg' : level === 2 ? 'text-base' : 'text-sm'
      blocks.push(
        <p key={blocks.length} className={`${sizeClass} font-semibold text-kmrl-navy`}>
          {renderInline(heading[2])}
        </p>
      )
      continue
    }

    const bullet = line.match(/^[-*]\s+(.*)/)
    const numbered = line.match(/^\d+[.)]\s+(.*)/)
    if (bullet || numbered) {
      flushParagraph()
      const ordered = Boolean(numbered)
      const itemText = (bullet ?? numbered)![1]
      if (!listBuffer || listBuffer.ordered !== ordered) {
        flushList()
        listBuffer = { ordered, items: [] }
      }
      listBuffer.items.push(itemText)
      continue
    }

    if (line.trim() === '') {
      flushParagraph()
      flushList()
      continue
    }

    paragraphBuffer.push(line.trim())
  }

  flushParagraph()
  flushList()
  if (codeBuffer !== null && codeBuffer.length > 0) {
    blocks.push(
      <pre key={blocks.length} className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs text-slate-100">
        <code>{codeBuffer.join('\n')}</code>
      </pre>
    )
  }

  return <div className="space-y-2 text-sm leading-relaxed">{blocks}</div>
}
