import { dateRange, formatMonth as month } from './dates.js'

// Exact A4 dimensions: 210mm x 297mm
export const A4_PT = { width: 595.28, height: 841.89 }
export const A4_TWIPS = { width: 11906, height: 16838 }

export const TEMPLATES = [
  {
    id: 'classic',
    label: 'Classic',
    description: 'Centered header, crisp rules, balanced spacing'
  },
  {
    id: 'modern',
    label: 'Modern',
    description: 'Left-aligned slate header, right-aligned dates'
  },
  {
    id: 'compact',
    label: 'Compact',
    description: 'Tighter margins & rhythm for one-page resumes'
  },
  {
    id: 'academic',
    label: 'Academic',
    description: 'Education-first CV layout in classic serif'
  }
]

const VALID_TEMPLATES = new Set(TEMPLATES.map(t => t.id))
export const FONT_OPTIONS = [
  // Sans-serif
  { id: 'Arial', label: 'Arial', css: 'Arial, Helvetica, sans-serif', pdf: 'helvetica', group: 'Sans-serif' },
  { id: 'Calibri', label: 'Calibri', css: 'Calibri, Arial, Helvetica, sans-serif', pdf: 'helvetica', group: 'Sans-serif' },
  { id: 'Helvetica', label: 'Helvetica', css: 'Helvetica, Arial, sans-serif', pdf: 'helvetica', group: 'Sans-serif' },
  { id: 'Verdana', label: 'Verdana', css: 'Verdana, Geneva, sans-serif', pdf: 'helvetica', group: 'Sans-serif' },
  { id: 'Tahoma', label: 'Tahoma', css: 'Tahoma, Geneva, sans-serif', pdf: 'helvetica', group: 'Sans-serif' },
  { id: 'Trebuchet MS', label: 'Trebuchet MS', css: '"Trebuchet MS", Helvetica, sans-serif', pdf: 'helvetica', group: 'Sans-serif' },
  { id: 'Segoe UI', label: 'Segoe UI', css: '"Segoe UI", Arial, sans-serif', pdf: 'helvetica', group: 'Sans-serif' },
  { id: 'Aptos', label: 'Aptos', css: 'Aptos, Calibri, Arial, sans-serif', pdf: 'helvetica', group: 'Sans-serif' },
  { id: 'Lato', label: 'Lato', css: 'Lato, Arial, sans-serif', pdf: 'helvetica', group: 'Sans-serif' },
  { id: 'Open Sans', label: 'Open Sans', css: '"Open Sans", Arial, sans-serif', pdf: 'helvetica', group: 'Sans-serif' },
  // Serif
  { id: 'Times New Roman', label: 'Times New Roman', css: '"Times New Roman", Times, serif', pdf: 'times', group: 'Serif' },
  { id: 'Georgia', label: 'Georgia', css: 'Georgia, "Times New Roman", serif', pdf: 'times', group: 'Serif' },
  { id: 'Garamond', label: 'Garamond', css: 'Garamond, "Times New Roman", serif', pdf: 'times', group: 'Serif' },
  { id: 'Cambria', label: 'Cambria', css: 'Cambria, Georgia, serif', pdf: 'times', group: 'Serif' },
  { id: 'Palatino Linotype', label: 'Palatino Linotype', css: '"Palatino Linotype", "Book Antiqua", Palatino, serif', pdf: 'times', group: 'Serif' },
  { id: 'Book Antiqua', label: 'Book Antiqua', css: '"Book Antiqua", Palatino, serif', pdf: 'times', group: 'Serif' },
  { id: 'Merriweather', label: 'Merriweather', css: 'Merriweather, Georgia, serif', pdf: 'times', group: 'Serif' },
  { id: 'Baskerville', label: 'Baskerville', css: 'Baskerville, "Times New Roman", serif', pdf: 'times', group: 'Serif' },
  { id: 'Century Schoolbook', label: 'Century Schoolbook', css: '"Century Schoolbook", Georgia, serif', pdf: 'times', group: 'Serif' },
  // Monospace
  { id: 'Courier New', label: 'Courier New', css: '"Courier New", Courier, monospace', pdf: 'courier', group: 'Monospace' },
  { id: 'Consolas', label: 'Consolas', css: 'Consolas, "Courier New", monospace', pdf: 'courier', group: 'Monospace' },
  { id: 'Lucida Console', label: 'Lucida Console', css: '"Lucida Console", "Courier New", monospace', pdf: 'courier', group: 'Monospace' }
]

const FONT_MAP = new Map(FONT_OPTIONS.map(f => [f.id, f]))

export const VALID_FONTS = FONT_OPTIONS.map(f => f.id)
export const FONT_SIZES = ['default', '8', '8.5', '9', '9.5', '10', '10.5', '11', '12']
export const VALID_SPACING = ['compact', 'balanced', 'relaxed']

const densityFor = spacing =>
  spacing === 'compact' ? 0.9 : spacing === 'relaxed' ? 1.15 : 1

const resolveFontOption = font => FONT_MAP.get(font) || FONT_MAP.get('Arial')

const applyFontSize = (spec, fontSize) => {
  if (!fontSize || fontSize === 'default') return spec
  const parsed = Number(fontSize)
  if (!Number.isFinite(parsed) || parsed < 7 || parsed > 14) return spec
  const delta = parsed - spec.bodySize
  const clamp = (val, min, max) => Number(Math.min(max, Math.max(min, val)).toFixed(2))
  return {
    ...spec,
    fontSize: String(fontSize),
    bodySize: parsed,
    metaSize: clamp(spec.metaSize + delta * 0.85, 6.8, 12.5),
    contactSize: clamp(spec.contactSize + delta * 0.8, 6.8, 12),
    sectionHeadingSize: clamp(spec.sectionHeadingSize + delta * 0.9, 8, 14),
    titleSize: clamp(spec.titleSize + delta * 0.85, 8, 15),
    nameSize: clamp(spec.nameSize + delta * 1.1, 13, 24)
  }
}

/**
 * Single shared layout definition used by ResumePreview, exportPdf, and exportDocx.
 * All dimensions are in points (pt) where 72 pt = 1 inch.
 */
export const getTemplateSpec = (settings = {}) => {
  const template = VALID_TEMPLATES.has(settings.template) ? settings.template : 'classic'
  const font = VALID_FONTS.includes(settings.font) ? settings.font : template === 'academic' ? 'Times New Roman' : 'Arial'
  const fontOption = resolveFontOption(font)
  const spacing = VALID_SPACING.includes(settings.spacing) ? settings.spacing : 'balanced'
  const fontSize = FONT_SIZES.includes(String(settings.fontSize || 'default')) ? String(settings.fontSize || 'default') : 'default'
  const density = densityFor(spacing)

  const base = {
    template,
    font,
    fontSize,
    spacing,
    density,
    pdfFont: fontOption.pdf,
    cssFont: fontOption.css,
    pageWidth: A4_PT.width,
    pageHeight: A4_PT.height,
    lineHeight: Number((1.35 * (spacing === 'compact' ? 0.95 : spacing === 'relaxed' ? 1.08 : 1)).toFixed(2)),
    bulletIndent: 12,
    qrSize: 48
  }

  if (template === 'modern') {
    return applyFontSize({
      ...base,
      marginX: 46,
      marginY: 44,
      headerAlign: 'left',
      headerRuleWidth: 1.5,
      headerRuleColor: '#4c5969',
      headerRuleRgb: [76, 89, 105],
      nameSize: 18,
      nameColor: '#18202b',
      nameRgb: [24, 32, 43],
      nameUppercase: false,
      titleSize: 10.5,
      titleStyle: 'normal',
      titleColor: '#4c5969',
      titleRgb: [76, 89, 105],
      contactSize: 8.5,
      contactColor: '#374151',
      contactRgb: [55, 65, 81],
      sectionHeadingSize: 9.5,
      sectionHeadingColor: '#4a5869',
      sectionHeadingRgb: [74, 88, 105],
      sectionHeadingLetterSpacing: 0.06,
      sectionRuleWidth: 1,
      sectionRuleColor: '#536173',
      sectionRuleRgb: [83, 97, 115],
      bodySize: 9.5,
      bodyColor: '#18202b',
      bodyRgb: [24, 32, 43],
      metaSize: 8.5,
      metaStyle: 'italic',
      metaColor: '#505b69',
      metaRgb: [80, 91, 105],
      sectionGap: 12 * density,
      entryGap: 7 * density,
      paragraphGap: 3 * density,
      rightAlignDates: true,
      experienceHeading: 'WORK EXPERIENCE',
      skillsHeading: 'SKILLS',
      sectionOrder: ['SUMMARY', 'WORK EXPERIENCE', 'EDUCATION', 'SKILLS', 'PROJECTS', 'CERTIFICATIONS', 'AWARDS', 'LANGUAGES', 'VOLUNTEER WORK']
    }, fontSize)
  }

  if (template === 'compact') {
    return applyFontSize({
      ...base,
      marginX: 38,
      marginY: 34,
      headerAlign: 'left',
      headerRuleWidth: 1,
      headerRuleColor: '#222222',
      headerRuleRgb: [34, 34, 34],
      nameSize: 15,
      nameColor: '#111111',
      nameRgb: [17, 17, 17],
      nameUppercase: false,
      titleSize: 9.5,
      titleStyle: 'normal',
      titleColor: '#333333',
      titleRgb: [51, 51, 51],
      contactSize: 8,
      contactColor: '#222222',
      contactRgb: [34, 34, 34],
      sectionHeadingSize: 9,
      sectionHeadingColor: '#111111',
      sectionHeadingRgb: [17, 17, 17],
      sectionHeadingLetterSpacing: 0.05,
      sectionRuleWidth: 0.75,
      sectionRuleColor: '#222222',
      sectionRuleRgb: [34, 34, 34],
      bodySize: 8.8,
      bodyColor: '#171717',
      bodyRgb: [23, 23, 23],
      metaSize: 8,
      metaStyle: 'normal',
      metaColor: '#444444',
      metaRgb: [68, 68, 68],
      sectionGap: 8 * density,
      entryGap: 5 * density,
      paragraphGap: 2 * density,
      rightAlignDates: true,
      experienceHeading: 'WORK EXPERIENCE',
      skillsHeading: 'SKILLS',
      sectionOrder: ['SUMMARY', 'WORK EXPERIENCE', 'EDUCATION', 'SKILLS', 'PROJECTS', 'CERTIFICATIONS', 'AWARDS', 'LANGUAGES', 'VOLUNTEER WORK']
    }, fontSize)
  }

  if (template === 'academic') {
    return applyFontSize({
      ...base,
      marginX: 46,
      marginY: 40,
      headerAlign: 'left',
      headerRuleWidth: 0,
      headerRuleColor: '#111111',
      headerRuleRgb: [17, 17, 17],
      nameSize: 15,
      nameColor: '#090909',
      nameRgb: [9, 9, 9],
      nameUppercase: false,
      titleSize: 9.5,
      titleStyle: 'italic',
      titleColor: '#111111',
      titleRgb: [17, 17, 17],
      contactSize: 8,
      contactColor: '#111111',
      contactRgb: [17, 17, 17],
      sectionHeadingSize: 9,
      sectionHeadingColor: '#111111',
      sectionHeadingRgb: [17, 17, 17],
      sectionHeadingLetterSpacing: 0.03,
      sectionRuleWidth: 0.85,
      sectionRuleColor: '#111111',
      sectionRuleRgb: [17, 17, 17],
      bodySize: 9,
      bodyColor: '#090909',
      bodyRgb: [9, 9, 9],
      metaSize: 8,
      metaStyle: 'italic',
      metaColor: '#222222',
      metaRgb: [34, 34, 34],
      sectionGap: 10 * density,
      entryGap: 6 * density,
      paragraphGap: 2.5 * density,
      rightAlignDates: true,
      experienceHeading: 'RELEVANT EXPERIENCE',
      skillsHeading: 'TECHNICAL SKILLS',
      sectionOrder: ['EDUCATION', 'TECHNICAL SKILLS', 'RELEVANT EXPERIENCE', 'PROJECTS', 'CERTIFICATIONS', 'AWARDS', 'LANGUAGES', 'VOLUNTEER WORK', 'SUMMARY']
    }, fontSize)
  }

  // classic (default)
  return applyFontSize({
    ...base,
    marginX: 50,
    marginY: 48,
    headerAlign: 'center',
    headerRuleWidth: 0,
    headerRuleColor: '#222222',
    headerRuleRgb: [34, 34, 34],
    nameSize: 16,
    nameColor: '#141414',
    nameRgb: [20, 20, 20],
    nameUppercase: false,
    titleSize: 10.5,
    titleStyle: 'normal',
    titleColor: '#2f2f2f',
    titleRgb: [47, 47, 47],
    contactSize: 8.8,
    contactColor: '#222222',
    contactRgb: [34, 34, 34],
    sectionHeadingSize: 10,
    sectionHeadingColor: '#171717',
    sectionHeadingRgb: [23, 23, 23],
    sectionHeadingLetterSpacing: 0.05,
    sectionRuleWidth: 0.75,
    sectionRuleColor: '#222222',
    sectionRuleRgb: [34, 34, 34],
    bodySize: 9.8,
    bodyColor: '#171717',
    bodyRgb: [23, 23, 23],
    metaSize: 8.8,
    metaStyle: 'normal',
    metaColor: '#333333',
    metaRgb: [51, 51, 51],
    sectionGap: 13 * density,
    entryGap: 7 * density,
    paragraphGap: 3 * density,
    rightAlignDates: false,
    experienceHeading: 'WORK EXPERIENCE',
    skillsHeading: 'SKILLS',
    sectionOrder: ['SUMMARY', 'WORK EXPERIENCE', 'EDUCATION', 'SKILLS', 'CERTIFICATIONS', 'PROJECTS', 'AWARDS', 'LANGUAGES', 'VOLUNTEER WORK']
  }, fontSize)
}

export const buildSections = (d, spec = getTemplateSpec(d?.settings)) => {
  const experience = (d.experience || []).map(x => {
    const range = dateRange(x)
    return {
      id: x.id,
      type: 'entry',
      heading: [x.title || 'Job Title', x.company].filter(Boolean).join(' | '),
      right: spec.rightAlignDates ? range : '',
      meta: (spec.rightAlignDates ? [x.location] : [x.location, range]).filter(Boolean).join(' | '),
      bullets: (x.bullets || []).filter(Boolean)
    }
  })

  const education = (d.education || []).map(x => {
    const grad = month(x.graduation)
    return {
      id: x.id,
      type: 'entry',
      heading: [x.degree || 'Degree', x.institution].filter(Boolean).join(' | '),
      right: spec.rightAlignDates ? grad : '',
      meta: (spec.rightAlignDates
        ? [x.location, x.gpa && `GPA: ${x.gpa}`]
        : [x.location, grad, x.gpa && `GPA: ${x.gpa}`]
      ).filter(Boolean).join(' | '),
      bullets: []
    }
  })

  const skills = (d.skills || [])
    .filter(x => (x.tags || []).length > 0)
    .map(x => ({
      id: x.id,
      type: 'skill',
      category: x.category || 'Skills',
      text: `${x.category || 'Skills'}: ${(x.tags || []).join(', ')}`
    }))

  const certifications = (d.certifications || []).map(x => ({
    id: x.id,
    type: 'line',
    label: x.name,
    tail: [x.issuer, month(x.date)].filter(Boolean).join(' | ')
  }))

  const projects = (d.projects || []).map(x => ({
    id: x.id,
    type: 'entry',
    heading: [x.name, x.link].filter(Boolean).join(' | '),
    right: '',
    meta: x.description || '',
    bullets: []
  }))

  const awards = (d.awards || []).map(x => ({
    id: x.id,
    type: 'line',
    label: x.name,
    tail: [x.issuer, month(x.date)].filter(Boolean).join(' | ')
  }))

  const languages = (d.languages || []).length > 0
    ? [{
        id: 'languages-line',
        type: 'text',
        text: (d.languages || []).map(x => `${x.name}${x.level ? ` (${x.level})` : ''}`).join(', ')
      }]
    : []

  const volunteer = (d.volunteer || []).map(x => ({
    id: x.id,
    type: 'entry',
    heading: [x.role, x.organization].filter(Boolean).join(' | '),
    right: '',
    meta: x.description || '',
    bullets: []
  }))

  const map = new Map([
    ['SUMMARY', d.summary ? [{ id: 'summary', type: 'text', text: d.summary }] : []],
    [spec.experienceHeading, experience],
    ['EDUCATION', education],
    [spec.skillsHeading, skills],
    ['CERTIFICATIONS', certifications],
    ['PROJECTS', projects],
    ['AWARDS', awards],
    ['LANGUAGES', languages],
    ['VOLUNTEER WORK', volunteer]
  ])

  return spec.sectionOrder
    .map(title => [title, map.get(title) || []])
    .filter(([, items]) => items.length > 0)
}

export const contactLine = contact =>
  [contact?.phone, contact?.email, contact?.location, contact?.linkedin, contact?.portfolio]
    .filter(Boolean)
    .join(' | ')

export const safeName = name => {
  const parts = (name || 'Resume').trim().split(/\s+/).filter(Boolean)
  const first = parts[0] || 'Resume'
  const last = parts.length > 1 ? parts[parts.length - 1] : 'Resume'
  return `${first}_${last}_Resume`.replace(/[^a-z0-9_-]/gi, '') || 'Resume'
}
