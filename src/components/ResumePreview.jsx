import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { buildSections, contactLine, getTemplateSpec } from '../utils/templates'
import { isValidQrDataUrl } from '../utils/normalize'

const PT_TO_PX = 96 / 72

function buildFlatBlocks(data, spec) {
  const blocks = []
  const contact = data?.contact || {}
  const hasQr = isValidQrDataUrl(contact.portfolioQr)
  const text = contactLine(contact)

  blocks.push({
    key: 'header',
    kind: 'header',
    keepWithNext: false,
    spaceBefore: 0,
    contact,
    hasQr,
    contactText: text
  })

  const sections = buildSections(data, spec)
  sections.forEach(([title, items]) => {
    blocks.push({
      key: `heading-${title}`,
      kind: 'heading',
      title,
      keepWithNext: true,
      spaceBefore: spec.sectionGap
    })

    items.forEach((item, index) => {
      const isLast = index === items.length - 1
      blocks.push({
        key: `${title}-${item.id || index}`,
        kind: item.type,
        item,
        keepWithNext: false,
        spaceBefore: 0,
        spaceAfter: isLast
          ? 0
          : item.type === 'entry'
            ? spec.entryGap
            : spec.paragraphGap
      })
    })
  })

  return blocks
}

function renderBlock(block, spec) {
  if (block.kind === 'header') {
    const { contact, hasQr, contactText } = block
    const headerAlign = spec.headerAlign === 'center' ? 'center' : 'left'
    const qrReserve = hasQr ? spec.qrSize + 14 : 0
    return (
      <header
        className="resume-header"
        style={{
          textAlign: headerAlign,
          paddingRight: hasQr && headerAlign === 'left' ? `${qrReserve}pt` : hasQr ? `${qrReserve}pt` : 0,
          paddingLeft: hasQr && headerAlign === 'center' ? `${qrReserve}pt` : 0,
          minHeight: hasQr ? `${spec.qrSize + (spec.template !== 'academic' ? 10 : 4)}pt` : undefined,
          borderBottom: spec.headerRuleWidth > 0 ? `${spec.headerRuleWidth}pt solid ${spec.headerRuleColor}` : 'none',
          paddingBottom: spec.headerRuleWidth > 0 ? '4pt' : 0,
          marginBottom: spec.headerRuleWidth > 0 ? '4pt' : '2pt'
        }}
      >
        <h1
          style={{
            fontSize: `${spec.nameSize}pt`,
            color: spec.nameColor,
            lineHeight: spec.lineHeight,
            margin: '0 0 2pt'
          }}
        >
          {contact.name || 'Your Name'}
        </h1>
        {contact.title && (
          <div
            className="resume-title"
            style={{
              fontSize: `${spec.titleSize}pt`,
              fontStyle: spec.titleStyle,
              color: spec.titleColor,
              lineHeight: spec.lineHeight,
              margin: '0 0 2pt'
            }}
          >
            {contact.title}
          </div>
        )}
        <p
          style={{
            fontSize: `${spec.contactSize}pt`,
            color: spec.contactColor,
            lineHeight: spec.lineHeight,
            margin: '0 0 2pt'
          }}
        >
          {contactText || 'Phone | Email | Location | LinkedIn'}
        </p>
        {hasQr && (
          <div className="resume-qr" style={{ width: `${spec.qrSize}pt` }}>
            <img
              src={contact.portfolioQr}
              alt="QR code linking to portfolio"
              style={{ width: `${spec.qrSize}pt`, height: `${spec.qrSize}pt` }}
            />
            {spec.template !== 'academic' && (
              <span style={{ color: spec.metaColor }}>PORTFOLIO</span>
            )}
          </div>
        )}
      </header>
    )
  }

  if (block.kind === 'heading') {
    return (
      <div className="resume-section-heading">
        <h2
          style={{
            fontSize: `${spec.sectionHeadingSize}pt`,
            color: spec.sectionHeadingColor,
            letterSpacing: `${spec.sectionHeadingLetterSpacing}em`,
            lineHeight: spec.lineHeight,
            borderBottom: spec.sectionRuleWidth > 0 ? `${spec.sectionRuleWidth}pt solid ${spec.sectionRuleColor}` : 'none',
            paddingBottom: '2pt',
            margin: '0 0 5pt'
          }}
        >
          {block.title}
        </h2>
      </div>
    )
  }

  const { item } = block

  if (block.kind === 'text') {
    return (
      <p
        style={{
          fontSize: `${spec.bodySize}pt`,
          color: spec.bodyColor,
          lineHeight: spec.lineHeight,
          margin: 0
        }}
      >
        {item.text}
      </p>
    )
  }

  if (block.kind === 'skill') {
    const prefix = `${item.category}: `
    const values = item.text.slice(prefix.length)
    return (
      <p
        style={{
          fontSize: `${spec.bodySize}pt`,
          color: spec.bodyColor,
          lineHeight: spec.lineHeight,
          margin: 0
        }}
      >
        <strong>{prefix}</strong>
        {values}
      </p>
    )
  }

  if (block.kind === 'line') {
    return (
      <p
        style={{
          fontSize: `${spec.bodySize}pt`,
          color: spec.bodyColor,
          lineHeight: spec.lineHeight,
          margin: 0
        }}
      >
        <strong>{item.label}</strong>
        {item.tail ? ` | ${item.tail}` : ''}
      </p>
    )
  }

  // entry
  return (
    <div className="resume-entry" style={{ margin: 0 }}>
      <div className="entry-head">
        <strong
          style={{
            fontSize: `${spec.bodySize}pt`,
            color: spec.bodyColor,
            lineHeight: spec.lineHeight
          }}
        >
          {item.heading}
        </strong>
        {spec.rightAlignDates && item.right && (
          <span
            className="entry-right"
            style={{
              fontSize: `${spec.metaSize}pt`,
              color: spec.metaColor,
              lineHeight: spec.lineHeight
            }}
          >
            {item.right}
          </span>
        )}
      </div>
      {item.meta && (
        <div
          className="entry-meta"
          style={{
            fontSize: `${spec.metaSize}pt`,
            fontStyle: spec.metaStyle,
            color: spec.metaColor,
            lineHeight: spec.lineHeight,
            margin: item.bullets?.length ? '0 0 2pt' : 0
          }}
        >
          {item.meta}
        </div>
      )}
      {item.bullets?.length > 0 && (
        <ul
          style={{
            margin: 0,
            paddingLeft: `${spec.bulletIndent}pt`,
            fontSize: `${spec.bodySize}pt`,
            color: spec.bodyColor,
            lineHeight: spec.lineHeight
          }}
        >
          {item.bullets.map((b, i) => (
            <li
              key={i}
              style={{
                margin: i < item.bullets.length - 1 ? '0 0 1.5pt' : 0,
                paddingLeft: '2pt'
              }}
            >
              {b}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function ResumePreview({ data }) {
  const spec = useMemo(() => getTemplateSpec(data?.settings), [data?.settings])
  const blocks = useMemo(() => buildFlatBlocks(data, spec), [data, spec])
  const stageRef = useRef(null)
  const measureRef = useRef(null)
  const [scale, setScale] = useState(1)
  const [pages, setPages] = useState(() => [blocks.map((_, i) => i)])

  const pageWidthPx = spec.pageWidth * PT_TO_PX
  const pageHeightPx = spec.pageHeight * PT_TO_PX
  const usableHeightPx = (spec.pageHeight - spec.marginY * 2) * PT_TO_PX

  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return

    const updateScale = () => {
      const style = window.getComputedStyle(el)
      const padX = parseFloat(style.paddingLeft || '0') + parseFloat(style.paddingRight || '0')
      const available = Math.max(200, el.clientWidth - padX)
      const nextScale = Math.min(1, available / pageWidthPx)
      setScale(nextScale)
    }

    updateScale()
    const observer = new ResizeObserver(updateScale)
    observer.observe(el)
    return () => observer.disconnect()
  }, [pageWidthPx])

  useLayoutEffect(() => {
    const container = measureRef.current
    if (!container) return

    const nodes = Array.from(container.children)
    if (nodes.length !== blocks.length) {
      setPages([blocks.map((_, i) => i)])
      return
    }

    const heights = nodes.map(node => node.getBoundingClientRect().height)
    const nextPages = [[]]
    let y = 0

    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i]
      const h = heights[i]
      const gap = y > 0 ? block.spaceBefore * PT_TO_PX : 0
      const after = (block.spaceAfter || 0) * PT_TO_PX
      const nextBlockH = block.keepWithNext && i + 1 < blocks.length ? Math.min(heights[i + 1], 60 * PT_TO_PX) : 0
      const needed = gap + h + nextBlockH

      if (y > 0 && y + needed > usableHeightPx + 0.5) {
        nextPages.push([i])
        y = h + after
      } else {
        nextPages[nextPages.length - 1].push(i)
        y += gap + h + after
      }
    }

    setPages(nextPages)
  }, [blocks, usableHeightPx, spec])

  const pageStyle = {
    width: `${spec.pageWidth}pt`,
    height: `${spec.pageHeight}pt`,
    padding: `${spec.marginY}pt ${spec.marginX}pt`,
    fontFamily: spec.cssFont,
    fontSize: `${spec.bodySize}pt`,
    lineHeight: spec.lineHeight,
    color: spec.bodyColor
  }

  return (
    <div className="paper-stage" ref={stageRef}>
      <div className="page-count-bar" aria-live="polite">
        <span>A4 Preview (210 × 297 mm)</span>
        <strong>{pages.length} {pages.length === 1 ? 'page' : 'pages'}</strong>
      </div>

      {/* Offscreen exact-A4 measurement container for deterministic pagination */}
      <div className="resume-measure" aria-hidden="true" style={{ width: `${spec.pageWidth}pt`, padding: `0 ${spec.marginX}pt`, fontFamily: spec.cssFont, fontSize: `${spec.bodySize}pt`, lineHeight: spec.lineHeight }} ref={measureRef}>
        {blocks.map(block => (
          <div key={`m-${block.key}`}>
            {renderBlock(block, spec)}
          </div>
        ))}
      </div>

      <div className="pages-stack" style={{ '--preview-scale': scale }}>
        {pages.map((indices, pageIndex) => (
          <div
            className="page-scale-frame"
            key={`page-${pageIndex}`}
            style={{
              width: `${pageWidthPx * scale}px`,
              height: `${pageHeightPx * scale}px`
            }}
          >
            <article
              className={`resume-paper template-${spec.template} spacing-${spec.spacing}`}
              style={{
                ...pageStyle,
                transform: `scale(${scale})`,
                transformOrigin: 'top left'
              }}
              aria-label={`Resume preview page ${pageIndex + 1} of ${pages.length}`}
            >
              {indices.map((blockIdx, posInPage) => {
                const block = blocks[blockIdx]
                const gapTop = posInPage > 0 && block.spaceBefore > 0 ? `${block.spaceBefore}pt` : 0
                const gapBottom = block.spaceAfter > 0 && posInPage < indices.length - 1 ? `${block.spaceAfter}pt` : 0
                return (
                  <div
                    key={block.key}
                    style={{
                      marginTop: gapTop,
                      marginBottom: gapBottom
                    }}
                  >
                    {renderBlock(block, spec)}
                  </div>
                )
              })}
            </article>
            {pages.length > 1 && (
              <div className="page-badge" aria-hidden="true">
                Page {pageIndex + 1} of {pages.length}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
