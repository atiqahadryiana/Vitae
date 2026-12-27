import { emptyData, uid } from '../data.js'
import { FONT_SIZES, TEMPLATES, VALID_FONTS, VALID_SPACING } from './templates.js'

export const STORAGE_KEY = 'vitae-resume-v1'
export const THEME_KEY = 'vitae-theme'
export const LEGACY_STORAGE_KEY = 'clearcv-resume-v1'
export const LEGACY_THEME_KEY = 'clearcv-theme'
export const BACKUP_PREFIX = 'vitae-resume-backup-'

const VALID_TEMPLATE_IDS = new Set(TEMPLATES.map(t => t.id))
const QR_DATA_URL_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/
const MAX_QR_DATA_URL_LEN = 800_000

const asString = (value, fallback = '') => (typeof value === 'string' ? value : fallback)
const isPlainObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)

export const isValidQrDataUrl = value =>
  typeof value === 'string' && value.length <= MAX_QR_DATA_URL_LEN && QR_DATA_URL_RE.test(value)

const ensureId = value => (typeof value === 'string' && value.trim() ? value : uid())

const normalizeStringArray = value =>
  Array.isArray(value) ? value.filter(item => typeof item === 'string') : []

const normalizeArray = (value, mapFn) =>
  Array.isArray(value) ? value.filter(isPlainObject).map(mapFn) : []

export function normalizeData(raw) {
  const base = emptyData()
  if (!isPlainObject(raw)) return base

  const c = isPlainObject(raw.contact) ? raw.contact : {}
  const s = isPlainObject(raw.settings) ? raw.settings : {}

  const skills = normalizeArray(raw.skills, item => ({
    id: ensureId(item.id),
    category: asString(item.category),
    tags: normalizeStringArray(item.tags)
  }))

  return {
    contact: {
      name: asString(c.name),
      title: asString(c.title),
      phone: asString(c.phone),
      email: asString(c.email),
      location: asString(c.location),
      linkedin: asString(c.linkedin),
      portfolio: asString(c.portfolio),
      portfolioQr: isValidQrDataUrl(c.portfolioQr) ? c.portfolioQr : ''
    },
    summary: asString(raw.summary),
    experience: normalizeArray(raw.experience, item => ({
      id: ensureId(item.id),
      title: asString(item.title),
      company: asString(item.company),
      location: asString(item.location),
      start: asString(item.start),
      end: asString(item.end),
      present: Boolean(item.present),
      bullets: normalizeStringArray(item.bullets)
    })),
    education: normalizeArray(raw.education, item => ({
      id: ensureId(item.id),
      degree: asString(item.degree),
      institution: asString(item.institution),
      location: asString(item.location),
      graduation: asString(item.graduation),
      gpa: asString(item.gpa)
    })),
    skills: skills.length > 0 ? skills : base.skills,
    certifications: normalizeArray(raw.certifications, item => ({
      id: ensureId(item.id),
      name: asString(item.name),
      issuer: asString(item.issuer),
      date: asString(item.date)
    })),
    projects: normalizeArray(raw.projects, item => ({
      id: ensureId(item.id),
      name: asString(item.name),
      link: asString(item.link),
      description: asString(item.description)
    })),
    awards: normalizeArray(raw.awards, item => ({
      id: ensureId(item.id),
      name: asString(item.name),
      issuer: asString(item.issuer),
      date: asString(item.date)
    })),
    languages: normalizeArray(raw.languages, item => ({
      id: ensureId(item.id),
      name: asString(item.name),
      level: asString(item.level)
    })),
    volunteer: normalizeArray(raw.volunteer, item => ({
      id: ensureId(item.id),
      role: asString(item.role),
      organization: asString(item.organization),
      description: asString(item.description)
    })),
    jobDescription: asString(raw.jobDescription),
    settings: {
      template: VALID_TEMPLATE_IDS.has(s.template) ? s.template : base.settings.template,
      font: VALID_FONTS.includes(s.font) ? s.font : base.settings.font,
      fontSize: FONT_SIZES.includes(String(s.fontSize || 'default')) ? String(s.fontSize || 'default') : 'default',
      spacing: VALID_SPACING.includes(s.spacing) ? s.spacing : base.settings.spacing
    }
  }
}

export function validateImportData(raw) {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'The file does not contain a valid JSON object.' }
  }
  if (!isPlainObject(raw.contact) || !isPlainObject(raw.settings)) {
    return { ok: false, error: 'That file is not valid Vitae resume data.' }
  }
  const arrayKeys = ['experience', 'education', 'skills', 'certifications', 'projects', 'awards', 'languages', 'volunteer']
  for (const key of arrayKeys) {
    if (key in raw && !Array.isArray(raw[key])) {
      return { ok: false, error: `Invalid resume data: "${key}" must be a list.` }
    }
  }
  if (Array.isArray(raw.experience)) {
    for (const item of raw.experience) {
      if (!isPlainObject(item) || ('bullets' in item && !Array.isArray(item.bullets))) {
        return { ok: false, error: 'Invalid resume data: experience entries must have a valid bullets list.' }
      }
    }
  }
  if (raw.contact.portfolioQr && !isValidQrDataUrl(raw.contact.portfolioQr)) {
    return { ok: false, error: 'Invalid resume data: portfolio QR must be a base64 PNG, JPG, or WebP image.' }
  }
  return { ok: true, data: normalizeData(raw) }
}

const backupRawValue = (rawString) => {
  if (typeof rawString !== 'string' || !rawString.trim()) return
  try {
    localStorage.setItem(`${BACKUP_PREFIX}${Date.now()}`, rawString)
  } catch {
    // Ignore backup errors when storage is unavailable or full.
  }
}

export function loadSavedData() {
  try {
    let rawString = localStorage.getItem(STORAGE_KEY)
    let migratedFromLegacy = false

    if (rawString === null) {
      const legacyString = localStorage.getItem(LEGACY_STORAGE_KEY)
      if (legacyString !== null) {
        rawString = legacyString
        migratedFromLegacy = true
      }
    }

    if (rawString === null) return emptyData()

    let parsed
    try {
      parsed = JSON.parse(rawString)
    } catch {
      backupRawValue(rawString)
      return emptyData()
    }

    if (!isPlainObject(parsed)) {
      backupRawValue(rawString)
      return emptyData()
    }

    const normalized = normalizeData(parsed)

    if (migratedFromLegacy) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized))
        localStorage.removeItem(LEGACY_STORAGE_KEY)
      } catch {
        // Keep legacy data intact if write fails.
      }
    }

    return normalized
  } catch {
    return emptyData()
  }
}

export function loadSavedTheme() {
  try {
    const current = localStorage.getItem(THEME_KEY)
    if (current === 'light' || current === 'dark') return current
    const legacy = localStorage.getItem(LEGACY_THEME_KEY)
    if (legacy === 'light' || legacy === 'dark') {
      try {
        localStorage.setItem(THEME_KEY, legacy)
        localStorage.removeItem(LEGACY_THEME_KEY)
      } catch {
        // Keep legacy theme intact if write fails.
      }
      return legacy
    }
    return 'light'
  } catch {
    return 'light'
  }
}
