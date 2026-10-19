import { jsPDF } from 'jspdf'
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, LevelFormat } from 'docx'
import { saveAs } from 'file-saver'
import { dateRange, formatMonth as month } from './dates'

export const safeName = name => `${(name || 'Resume').trim().split(/\s+/)[0]}_${(name || '').trim().split(/\s+/).slice(-1)[0] || 'Resume'}_Resume`.replace(/[^a-z0-9_-]/gi, '')

const sections = d => [
  ['SUMMARY', d.summary ? [d.summary] : []],
  ['WORK EXPERIENCE', d.experience.flatMap(x => [{ heading: `${x.title} | ${x.company}`, meta: [x.location, dateRange(x)].filter(Boolean).join(' | ') }, ...x.bullets.map(b => ({ bullet: b }))])],
  ['EDUCATION', d.education.map(x => ({ heading: `${x.degree} | ${x.institution}`, meta: [x.location, month(x.graduation), x.gpa && `GPA: ${x.gpa}`].filter(Boolean).join(' | ') }))],
  ['SKILLS', d.skills.filter(x => x.category || x.tags.length).map(x => `${x.category}: ${x.tags.join(', ')}`)],
  ['CERTIFICATIONS', d.certifications.map(x => `${x.name}${x.issuer ? ` | ${x.issuer}` : ''}${x.date ? ` | ${month(x.date)}` : ''}`)],
  ['PROJECTS', d.projects.map(x => ({ heading: `${x.name}${x.link ? ` | ${x.link}` : ''}`, meta: x.description }))],
  ['AWARDS', d.awards.map(x => `${x.name}${x.issuer ? ` | ${x.issuer}` : ''}${x.date ? ` | ${month(x.date)}` : ''}`)],
  ['LANGUAGES', d.languages.map(x => `${x.name}${x.level ? ` — ${x.level}` : ''}`)],
  ['VOLUNTEER WORK', d.volunteer.map(x => ({ heading: `${x.role}${x.organization ? ` | ${x.organization}` : ''}`, meta: x.description }))],
].filter(([, content]) => content.length)

export const exportPdf = d => {
  const isLetter = d.settings.paper === 'letter'
  const doc = new jsPDF({ unit: 'pt', format: isLetter ? 'letter' : 'a4' })
  const width = doc.internal.pageSize.getWidth(), height = doc.internal.pageSize.getHeight(), margin = 54, max = width - margin * 2
  const font = d.settings.font === 'Times New Roman' ? 'times' : d.settings.font === 'Georgia' ? 'times' : 'helvetica'
  const gap = d.settings.spacing === 'compact' ? 8 : d.settings.spacing === 'relaxed' ? 14 : 11
  let y = margin
  const write = (text, size = 10, bold = false, indent = 0, lineGap = 4) => {
    doc.setFont(font, bold ? 'bold' : 'normal'); doc.setFontSize(size)
    const lines = doc.splitTextToSize(String(text), max - indent)
    const h = lines.length * (size + lineGap)
    if (y + h > height - margin) { doc.addPage(); y = margin }
    doc.text(lines, margin + indent, y); y += h
  }
  doc.setTextColor(25,25,25); write(d.contact.name || 'Your Name', 16, true, 0, 5)
  const contact = [d.contact.phone,d.contact.email,d.contact.location,d.contact.linkedin,d.contact.portfolio].filter(Boolean).join(' | ')
  if (contact) write(contact, 9, false, 0, 3)
  y += gap
  sections(d).forEach(([title, content]) => {
    write(title, 11, true, 0, 3); doc.setDrawColor(70); doc.line(margin, y - 2, width - margin, y - 2); y += 4
    content.forEach(item => {
      if (typeof item === 'string') write(item, 10, false, 0, 4)
      else if (item.bullet) write(`• ${item.bullet}`, 10, false, 10, 4)
      else { write(item.heading, 10, true, 0, 3); if (item.meta) write(item.meta, 9, false, 0, 3) }
    }); y += gap
  })
  doc.save(`${safeName(d.contact.name)}.pdf`)
}

export const exportDocx = async d => {
  const children = [
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: d.contact.name || 'Your Name', bold: true, size: 32, font: d.settings.font })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: [d.contact.phone,d.contact.email,d.contact.location,d.contact.linkedin,d.contact.portfolio].filter(Boolean).join(' | '), size: 19, font: d.settings.font })] })
  ]
  sections(d).forEach(([title, content]) => {
    children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 180, after: 60 }, children: [new TextRun({ text: title, bold: true, size: 22, font: d.settings.font })] }))
    content.forEach(item => {
      if (typeof item === 'string') children.push(new Paragraph({ children: [new TextRun({ text: item, size: 20, font: d.settings.font })] }))
      else if (item.bullet) children.push(new Paragraph({ numbering: { reference: 'resume-bullets', level: 0 }, children: [new TextRun({ text: item.bullet, size: 20, font: d.settings.font })] }))
      else children.push(new Paragraph({ keepNext: true, children: [new TextRun({ text: item.heading, bold: true, size: 20, font: d.settings.font }), new TextRun({ text: item.meta ? `\n${item.meta}` : '', size: 19, font: d.settings.font })] }))
    })
  })
  const doc = new Document({ numbering: { config: [{ reference: 'resume-bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 180 } } } }] }] }, sections: [{ properties: { page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } } }, children }] })
  saveAs(await Packer.toBlob(doc), `${safeName(d.contact.name)}.docx`)
}
