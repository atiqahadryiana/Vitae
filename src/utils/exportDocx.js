import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  LevelFormat,
  Packer,
  Paragraph,
  TabStopType,
  TextRun
} from 'docx'
import { saveAs } from 'file-saver'
import { A4_TWIPS, buildSections, contactLine, getTemplateSpec, safeName } from './templates.js'

const PT_TO_TWIP = 20
const PT_TO_HALF_PT = 2

const hexNoHash = hex => String(hex || '#000000').replace('#', '')

export const buildDocxDocument = d => {
  const spec = getTemplateSpec(d?.settings)
  const docxFont = spec.template === 'academic' ? 'Times New Roman' : spec.font
  const align = spec.headerAlign === 'center' ? AlignmentType.CENTER : AlignmentType.LEFT
  const contentWidthTwips = Math.round((spec.pageWidth - spec.marginX * 2) * PT_TO_TWIP)
  const bodySize = Math.round(spec.bodySize * PT_TO_HALF_PT)
  const metaSize = Math.round(spec.metaSize * PT_TO_HALF_PT)
  const lineTwips = Math.round(spec.lineHeight * 240)

  const children = [
    new Paragraph({
      alignment: align,
      spacing: { after: 40, line: lineTwips },
      children: [
        new TextRun({
          text: d?.contact?.name || 'Your Name',
          bold: true,
          size: Math.round(spec.nameSize * PT_TO_HALF_PT),
          font: docxFont,
          color: hexNoHash(spec.nameColor)
        })
      ]
    })
  ]

  if (d?.contact?.title) {
    children.push(
      new Paragraph({
        alignment: align,
        spacing: { after: 40, line: lineTwips },
        children: [
          new TextRun({
            text: d.contact.title,
            italics: spec.titleStyle === 'italic',
            size: Math.round(spec.titleSize * PT_TO_HALF_PT),
            font: docxFont,
            color: hexNoHash(spec.titleColor)
          })
        ]
      })
    )
  }

  const contact = contactLine(d?.contact)
  children.push(
    new Paragraph({
      alignment: align,
      spacing: { after: spec.headerRuleWidth > 0 ? 120 : 80, line: lineTwips },
      border: spec.headerRuleWidth > 0
        ? {
            bottom: {
              style: BorderStyle.SINGLE,
              size: Math.max(4, Math.round(spec.headerRuleWidth * 6)),
              color: hexNoHash(spec.headerRuleColor),
              space: 4
            }
          }
        : undefined,
      children: [
        new TextRun({
          text: contact || '',
          size: Math.round(spec.contactSize * PT_TO_HALF_PT),
          font: docxFont,
          color: hexNoHash(spec.contactColor)
        })
      ]
    })
  )

  const sections = buildSections(d, spec)
  sections.forEach(([title, items]) => {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        keepNext: true,
        spacing: {
          before: Math.round(spec.sectionGap * PT_TO_TWIP),
          after: 80
        },
        border: spec.sectionRuleWidth > 0
          ? {
              bottom: {
                style: BorderStyle.SINGLE,
                size: Math.max(4, Math.round(spec.sectionRuleWidth * 6)),
                color: hexNoHash(spec.sectionRuleColor),
                space: 2
              }
            }
          : undefined,
        children: [
          new TextRun({
            text: title,
            bold: true,
            size: Math.round(spec.sectionHeadingSize * PT_TO_HALF_PT),
            font: docxFont,
            color: hexNoHash(spec.sectionHeadingColor)
          })
        ]
      })
    )

    items.forEach((item, index) => {
      const isLast = index === items.length - 1

      if (item.type === 'text') {
        children.push(
          new Paragraph({
            spacing: { after: isLast ? 0 : Math.round(spec.paragraphGap * PT_TO_TWIP), line: lineTwips },
            children: [
              new TextRun({
                text: item.text,
                size: bodySize,
                font: docxFont,
                color: hexNoHash(spec.bodyColor)
              })
            ]
          })
        )
      } else if (item.type === 'skill') {
        const prefix = `${item.category}: `
        const values = item.text.slice(prefix.length)
        children.push(
          new Paragraph({
            spacing: { after: isLast ? 0 : Math.round(spec.paragraphGap * PT_TO_TWIP), line: lineTwips },
            children: [
              new TextRun({ text: prefix, bold: true, size: bodySize, font: docxFont, color: hexNoHash(spec.bodyColor) }),
              new TextRun({ text: values, size: bodySize, font: docxFont, color: hexNoHash(spec.bodyColor) })
            ]
          })
        )
      } else if (item.type === 'line') {
        children.push(
          new Paragraph({
            spacing: { after: isLast ? 0 : Math.round(spec.paragraphGap * PT_TO_TWIP), line: lineTwips },
            children: [
              new TextRun({ text: item.label, bold: true, size: bodySize, font: docxFont, color: hexNoHash(spec.bodyColor) }),
              ...(item.tail
                ? [new TextRun({ text: ` | ${item.tail}`, size: bodySize, font: docxFont, color: hexNoHash(spec.bodyColor) })]
                : [])
            ]
          })
        )
      } else if (item.type === 'entry') {
        const headingRuns = [
          new TextRun({
            text: item.heading,
            bold: true,
            size: bodySize,
            font: docxFont,
            color: hexNoHash(spec.bodyColor)
          })
        ]
        if (item.right) {
          headingRuns.push(
            new TextRun({
              text: `\t${item.right}`,
              bold: true,
              size: metaSize,
              font: docxFont,
              color: hexNoHash(spec.metaColor)
            })
          )
        }

        children.push(
          new Paragraph({
            keepNext: Boolean(item.meta || item.bullets?.length),
            tabStops: item.right
              ? [{ type: TabStopType.RIGHT, position: contentWidthTwips }]
              : undefined,
            spacing: {
              after: item.meta || item.bullets?.length ? 20 : isLast ? 0 : Math.round(spec.entryGap * PT_TO_TWIP),
              line: lineTwips
            },
            children: headingRuns
          })
        )

        if (item.meta) {
          children.push(
            new Paragraph({
              keepNext: Boolean(item.bullets?.length),
              spacing: {
                after: item.bullets?.length ? 30 : isLast ? 0 : Math.round(spec.entryGap * PT_TO_TWIP),
                line: lineTwips
              },
              children: [
                new TextRun({
                  text: item.meta,
                  italics: spec.metaStyle === 'italic',
                  size: metaSize,
                  font: docxFont,
                  color: hexNoHash(spec.metaColor)
                })
              ]
            })
          )
        }

        (item.bullets || []).forEach((bullet, bIndex) => {
          const isLastBullet = bIndex === item.bullets.length - 1
          children.push(
            new Paragraph({
              numbering: { reference: 'resume-bullets', level: 0 },
              spacing: {
                after: isLastBullet ? (isLast ? 0 : Math.round(spec.entryGap * PT_TO_TWIP)) : 20,
                line: lineTwips
              },
              children: [
                new TextRun({
                  text: bullet,
                  size: bodySize,
                  font: docxFont,
                  color: hexNoHash(spec.bodyColor)
                })
              ]
            })
          )
        })
      }
    })
  })

  return new Document({
    numbering: {
      config: [
        {
          reference: 'resume-bullets',
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: '•',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 320, hanging: 160 } } }
            }
          ]
        }
      ]
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: A4_TWIPS.width, height: A4_TWIPS.height },
            margin: {
              top: Math.round(spec.marginY * PT_TO_TWIP),
              right: Math.round(spec.marginX * PT_TO_TWIP),
              bottom: Math.round(spec.marginY * PT_TO_TWIP),
              left: Math.round(spec.marginX * PT_TO_TWIP)
            }
          }
        },
        children
      }
    ]
  })
}

export const exportDocx = async d => {
  const doc = buildDocxDocument(d)
  const blob = await Packer.toBlob(doc)
  saveAs(blob, `${safeName(d?.contact?.name)}.docx`)
}
