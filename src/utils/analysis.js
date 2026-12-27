const stop = new Set('a an and are as at be by for from has have in is it its of on or our that the their this to we will with you your who into across'.split(' '))
const actionVerbs = ['achieved','accelerated','built','created','delivered','designed','developed','drove','enabled','engineered','established','expanded','generated','grew','implemented','improved','increased','launched','led','managed','mentored','optimized','orchestrated','reduced','resolved','saved','scaled','shipped','streamlined','transformed']

export const extractKeywords = (text = '') => {
  const words = text.toLowerCase().match(/[a-z][a-z0-9+#.-]{2,}/g) || []
  const counts = words.reduce((a, w) => { if (!stop.has(w) && !/^\d+$/.test(w)) a[w] = (a[w] || 0) + 1; return a }, {})
  return Object.entries(counts).sort((a,b) => b[1] - a[1]).map(([w]) => w)
}

export const resumeText = d => [d.summary, d.contact.name, d.contact.title, d.contact.phone, d.contact.email, d.contact.location, d.contact.linkedin, d.contact.portfolio, ...d.experience.flatMap(x => [x.title,x.company,x.location,...x.bullets]), ...d.education.flatMap(x => Object.values(x)), ...d.skills.flatMap(x => [x.category,...x.tags]), ...['certifications','projects','awards','languages','volunteer'].flatMap(k => d[k].flatMap(x => Object.values(x)))].join(' ')

export const atsAnalysis = d => {
  const jd = extractKeywords(d.jobDescription).slice(0, 24)
  const present = new Set(extractKeywords(resumeText(d)))
  const matched = jd.filter(k => present.has(k))
  const missing = jd.filter(k => !present.has(k))
  return { score: jd.length ? Math.round(matched.length / jd.length * 100) : 0, matched, missing }
}

export const bulletFeedback = bullet => {
  const value = bullet.trim()
  if (!value) return null
  const first = value.toLowerCase().split(/\s+/)[0].replace(/[^a-z]/g, '')
  const hasVerb = actionVerbs.includes(first)
  const hasMetric = /\b\d+[\d,.]*%?|\$\d+|\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(value)
  return { hasVerb, hasMetric, suggestion: `${hasVerb ? value.split(/\s+/)[0] : 'Improved'} [task or process] by [what you did], resulting in [number, %, time, or scale].` }
}

export const checklist = d => {
  const bullets = d.experience.flatMap(x => x.bullets)
  const invalidDates = d.experience.filter(x => x.start && x.end && !x.present && x.end < x.start).length
  const filledSections = [d.contact.name && d.contact.email, d.summary, d.experience.length, d.education.length, d.skills.some(s => s.tags.length)].filter(Boolean).length
  const chars = resumeText(d).length
  return [
    { ok: Boolean(d.contact.name && d.contact.email && d.contact.phone), text: 'Complete contact details' },
    { ok: Boolean(d.summary && d.summary.length >= 80), text: 'Focused professional summary' },
    { ok: d.experience.length > 0 && bullets.length >= 3, text: 'Experience with achievement bullets' },
    { ok: d.education.length > 0, text: 'Education included' },
    { ok: d.skills.some(s => s.tags.length > 0), text: 'Skills grouped by category' },
    { ok: invalidDates === 0, text: invalidDates ? 'Fix date order' : 'Dates are consistent' },
    { ok: bullets.every(b => b.length <= 180), text: 'Bullets stay under 180 characters' },
    { ok: chars < 7600, text: chars >= 7600 ? 'Resume may exceed two pages' : 'Length is ATS-friendly' },
  ].map(x => ({ ...x, relevant: filledSections > 0 }))
}
