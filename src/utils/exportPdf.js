import { jsPDF } from 'jspdf'
import { buildSections, contactLine, getTemplateSpec, safeName } from './templates.js'
import { isValidQrDataUrl } from './normalize.js'

export const buildPdfDoc = d => {
  const spec = getTemplateSpec(d?.settings)
  const doc = new jsPDF({
    unit: 'pt',
    format: [spec.pageWidth, spec.pageHeight]
  })

  const { pageWidth: width, pageHeight: height, marginX, marginY, pdfFont: font, lineHeight } = spec
  const contentWidth = width - marginX * 2
  const maxY = height - marginY
  let y = marginY

  const measureLines = (text, size, style, maxWidth) => {
    doc.setFont(font, style)
    doc.setFontSize(size)
    return doc.splitTextToSize(String(text || ''), Math.max(20, maxWidth))
  }

  const measureTextBlock = (text, { size = spec.bodySize, style = 'normal', maxWidth = contentWidth, after = 0 } = {}) => {
    if (!text) return 0
    const lines = measureLines(text, size, style, maxWidth)
    return lines.length * size * lineHeight + after
  }

  const ensureSpace = needed => {
    if (y > marginY + 0.5 && y + needed > maxY) {
      doc.addPage([spec.pageWidth, spec.pageHeight])
      y = marginY
    }
  }

  const writeLines = (text, { size = spec.bodySize, style = 'normal', indent = 0, after = 0, color = spec.bodyRgb, align = 'left', maxWidth = contentWidth - indent } = {}) => {
    if (!text) return
    const lines = measureLines(text, size, style, maxWidth)
    const lh = size * lineHeight
    doc.setFont(font, style)
    doc.setFontSize(size)
    doc.setTextColor(...color)
    doc.setLineHeightFactor(lineHeight)

    const blockHeight = lines.length * lh
    if (blockHeight <= maxY - marginY) {
      ensureSpace(blockHeight)
      doc.text(lines, align === 'center' ? width / 2 : marginX + indent, y + size, { align })
      y += blockHeight + after
      return
    }

    for (const line of lines) {
      ensureSpace(lh)
      doc.text(line, align === 'center' ? width / 2 : marginX + indent, y + size, { align })
      y += lh
    }
    y += after
  }

  const entryHeadingHeight = item => {
    if (spec.rightAlignDates && item.right) {
      doc.setFont(font, 'bold')
      doc.setFontSize(spec.bodySize)
      const rightW = doc.getTextWidth(item.right) + 12
      const h = measureTextBlock(item.heading, { size: spec.bodySize, style: 'bold', maxWidth: Math.max(80, contentWidth - rightW) })
      return Math.max(h, spec.metaSize * lineHeight)
    }
    return measureTextBlock(item.heading, { size: spec.bodySize, style: 'bold' })
  }

  const writeEntry = (item, isLast) => {
    const headingH = entryHeadingHeight(item)
    const metaH = item.meta ? measureTextBlock(item.meta, { size: spec.metaSize, style: spec.metaStyle, after: 1 }) : 0
    const firstBulletH = item.bullets?.[0]
      ? measureTextBlock(`•  ${item.bullets[0]}`, { size: spec.bodySize, maxWidth: contentWidth - spec.bulletIndent, after: 1.5 })
      : 0

    ensureSpace(headingH + metaH + firstBulletH)

    if (spec.rightAlignDates && item.right) {
      doc.setFont(font, 'bold')
      doc.setFontSize(spec.metaSize)
      const rightW = doc.getTextWidth(item.right) + 12
      const headingMaxW = Math.max(80, contentWidth - rightW)
      const headingLines = measureLines(item.heading, spec.bodySize, 'bold', headingMaxW)
      const lh = spec.bodySize * lineHeight

      doc.setFont(font, 'bold')
      doc.setFontSize(spec.bodySize)
      doc.setTextColor(...spec.bodyRgb)
      doc.text(headingLines, marginX, y + spec.bodySize)

      doc.setFont(font, 'bold')
      doc.setFontSize(spec.metaSize)
      doc.setTextColor(...spec.metaRgb)
      doc.text(item.right, width - marginX, y + spec.bodySize, { align: 'right' })

      y += Math.max(headingLines.length * lh, spec.metaSize * lineHeight)
    } else {
      writeLines(item.heading, { size: spec.bodySize, style: 'bold', color: spec.bodyRgb })
    }

    if (item.meta) {
      writeLines(item.meta, {
        size: spec.metaSize,
        style: spec.metaStyle,
        color: spec.metaRgb,
        after: item.bullets?.length ? 2 : 0
      })
    }

    for (let i = 0; i < (item.bullets?.length || 0); i++) {
      writeLines(`•  ${item.bullets[i]}`, {
        size: spec.bodySize,
        color: spec.bodyRgb,
        indent: spec.bulletIndent,
        maxWidth: contentWidth - spec.bulletIndent,
        after: i < item.bullets.length - 1 ? 1.5 : 0
      })
    }

    if (!isLast) y += spec.entryGap
  }

  const estimateFirstItemHeight = item => {
    if (!item) return 0
    if (item.type === 'text' || item.type === 'skill') {
      return measureTextBlock(item.text, { size: spec.bodySize, after: spec.paragraphGap })
    }
    if (item.type === 'line') {
      const full = item.tail ? `${item.label} | ${item.tail}` : item.label
      return measureTextBlock(full, { size: spec.bodySize, after: spec.paragraphGap })
    }
    const h = entryHeadingHeight(item)
    const m = item.meta ? measureTextBlock(item.meta, { size: spec.metaSize, style: spec.metaStyle }) : 0
    return h + m
  }

  const writeSectionHeading = (title, firstItem) => {
    const headingH = spec.sectionHeadingSize * lineHeight + 6
    const firstH = estimateFirstItemHeight(firstItem)
    ensureSpace((y > marginY + 0.5 ? spec.sectionGap : 0) + headingH + Math.min(firstH, 60))

    if (y > marginY + 0.5) y += spec.sectionGap

    doc.setFont(font, 'bold')
    doc.setFontSize(spec.sectionHeadingSize)
    doc.setTextColor(...spec.sectionHeadingRgb)
    doc.text(title, marginX, y + spec.sectionHeadingSize)

    const ruleY = y + spec.sectionHeadingSize + 3
    if (spec.sectionRuleWidth > 0) {
      doc.setDrawColor(...spec.sectionRuleRgb)
      doc.setLineWidth(spec.sectionRuleWidth)
      doc.line(marginX, ruleY, width - marginX, ruleY)
    }
    y = ruleY + 5
  }

  const hasQr = isValidQrDataUrl(d?.contact?.portfolioQr)
  const headerMaxWidth = hasQr ? contentWidth - (spec.qrSize + 14) : contentWidth
  const headerAlign = spec.headerAlign === 'center' ? 'center' : 'left'
  const headerStartY = y

  writeLines(d?.contact?.name || 'Your Name', {
    size: spec.nameSize,
    style: 'bold',
    align: headerAlign,
    color: spec.nameRgb,
    maxWidth: headerMaxWidth,
    after: 2
  })

  if (d?.contact?.title) {
    writeLines(d.contact.title, {
      size: spec.titleSize,
      style: spec.titleStyle,
      align: headerAlign,
      color: spec.titleRgb,
      maxWidth: headerMaxWidth,
      after: 2
    })
  }

  const contact = contactLine(d?.contact)
  if (contact) {
    writeLines(contact, {
      size: spec.contactSize,
      align: headerAlign,
      color: spec.contactRgb,
      maxWidth: headerMaxWidth,
      after: 2
    })
  }

  if (hasQr) {
    try {
      const format = d.contact.portfolioQr.startsWith('data:image/jpeg') ? 'JPEG'
        : d.contact.portfolioQr.startsWith('data:image/webp') ? 'WEBP'
          : 'PNG'
      const qrX = width - marginX - spec.qrSize
      doc.addImage(d.contact.portfolioQr, format, qrX, headerStartY, spec.qrSize, spec.qrSize, undefined, 'FAST')
      if (spec.template !== 'academic') {
        doc.setFont(font, 'normal')
        doc.setFontSize(6.5)
        doc.setTextColor(...spec.metaRgb)
        doc.text('PORTFOLIO', qrX + spec.qrSize / 2, headerStartY + spec.qrSize + 7, { align: 'center' })
      }
      y = Math.max(y, headerStartY + spec.qrSize + (spec.template !== 'academic' ? 10 : 4))
    } catch {
      // Ignore corrupt image bytes so export still succeeds.
    }
  }

  if (spec.headerRuleWidth > 0) {
    y += 4
    doc.setDrawColor(...spec.headerRuleRgb)
    doc.setLineWidth(spec.headerRuleWidth)
    doc.line(marginX, y, width - marginX, y)
    y += 4
  }

  const sections = buildSections(d, spec)
  sections.forEach(([title, items]) => {
    writeSectionHeading(title, items[0])
    items.forEach((item, index) => {
      const isLast = index === items.length - 1
      if (item.type === 'text') {
        writeLines(item.text, {
          size: spec.bodySize,
          color: spec.bodyRgb,
          after: isLast ? 0 : spec.paragraphGap
        })
      } else if (item.type === 'skill') {
        const prefix = `${item.category}: `
        const values = item.text.slice(prefix.length)
        writeLines(`${prefix}${values}`, {
          size: spec.bodySize,
          color: spec.bodyRgb,
          after: isLast ? 0 : spec.paragraphGap
        })
      } else if (item.type === 'line') {
        const line = item.tail ? `${item.label} | ${item.tail}` : item.label
        writeLines(line, {
          size: spec.bodySize,
          color: spec.bodyRgb,
          after: isLast ? 0 : spec.paragraphGap
        })
      } else if (item.type === 'entry') {
        writeEntry(item, isLast)
      }
    })
  })

  return doc
}

export const exportPdf = async d => {
  const doc = buildPdfDoc(d)
  doc.save(`${safeName(d?.contact?.name)}.pdf`)
}
