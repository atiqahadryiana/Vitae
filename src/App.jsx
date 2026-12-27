import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertCircle, Check, ChevronRight, Download, FileDown, FileJson, FileText, Loader2, Moon, RotateCcw, ShieldCheck, Sun, Upload } from 'lucide-react'
import { emptyData, exampleData, optionalDefinitions, uid } from './data'
import { AddButton, BulletEditor, EntryActions, Field, TextArea } from './components/Fields'
import ResumePreview from './components/ResumePreview'
import Insights from './components/Insights'
import { FONT_OPTIONS, FONT_SIZES, TEMPLATES, VALID_SPACING } from './utils/templates'
import {
  STORAGE_KEY,
  THEME_KEY,
  isValidQrDataUrl,
  loadSavedData,
  loadSavedTheme,
  validateImportData
} from './utils/normalize'

const steps = ['Contact', 'Summary', 'Experience', 'Education', 'Skills', 'Extras', 'Target job']
const sectionKeys = ['contact', 'summary', 'experience', 'education', 'skills', 'extras', 'job']

const GitHubIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
  </svg>
)

const LinkedInIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14Zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75ZM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68Zm1.39 9.94v-8.37H5.5v8.37h2.77Z" />
  </svg>
)

export default function App() {
  const [data, setData] = useState(loadSavedData)
  const [section, setSection] = useState('contact')
  const [theme, setTheme] = useState(loadSavedTheme)
  const [mobileTab, setMobileTab] = useState('edit')
  const [saveStatus, setSaveStatus] = useState('saved') // 'saved' | 'saving' | 'error'
  const [exporting, setExporting] = useState(null) // null | 'pdf' | 'docx'
  const [statusError, setStatusError] = useState('')
  const importRef = useRef(null)

  const update = (path, value) =>
    setData(prev => {
      const next = structuredClone(prev)
      let cur = next
      path.slice(0, -1).forEach(k => (cur = cur[k]))
      cur[path.at(-1)] = value
      return next
    })

  useEffect(() => {
    setSaveStatus('saving')
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
        setSaveStatus('saved')
      } catch {
        setSaveStatus('error')
      }
    }, 500)
    return () => clearTimeout(t)
  }, [data])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      // Theme preference is non-critical if storage is blocked.
    }
  }, [theme])

  const stepDone = useMemo(
    () => [
      Boolean(data.contact.name && data.contact.email && data.contact.phone),
      data.summary.length >= 80,
      data.experience.length > 0,
      data.education.length > 0,
      data.skills.some(s => s.tags.length > 0),
      data.certifications.length > 0 ||
        data.projects.length > 0 ||
        data.awards.length > 0 ||
        data.languages.length > 0 ||
        data.volunteer.length > 0,
      Boolean(data.jobDescription)
    ],
    [data]
  )

  const progress = useMemo(() => {
    const requiredDone = stepDone.filter((_, i) => i !== 5).filter(Boolean).length
    const complete = requiredDone + 1
    return Math.round((complete / 7) * 100)
  }, [stepDone])

  const isEmptyResume = useMemo(
    () =>
      !data.contact.name &&
      !data.summary &&
      data.experience.length === 0 &&
      data.education.length === 0 &&
      !data.skills.some(s => s.tags.length > 0),
    [data]
  )

  const move = (key, i, dir) =>
    setData(prev => {
      const next = structuredClone(prev)
      const a = next[key]
      const j = i + dir
      if (j < 0 || j >= a.length) return prev
      ;[a[i], a[j]] = [a[j], a[i]]
      return next
    })
  const remove = (key, i) => update([key], data[key].filter((_, n) => n !== i))
  const setEntry = (key, i, field, value) => update([key, i, field], value)
  const add = (key, entry) => update([key], [...data[key], { id: uid(), ...entry }])

  const downloadJson = () => {
    try {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const a = document.createElement('a')
      const url = URL.createObjectURL(blob)
      a.href = url
      a.download = 'vitae-resume-data.json'
      a.click()
      URL.revokeObjectURL(url)
      setStatusError('')
    } catch {
      setStatusError('Could not export JSON backup. Please try again.')
    }
  }

  const importJson = e => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''))
        const result = validateImportData(parsed)
        if (!result.ok) {
          setStatusError(result.error)
          return
        }
        setData(result.data)
        setStatusError('')
      } catch {
        setStatusError('That file is not valid Vitae resume data.')
      }
    }
    reader.onerror = () => {
      setStatusError('Could not read the selected file.')
    }
    reader.readAsText(file)
  }

  const handleExport = async format => {
    if (exporting) return
    setExporting(format)
    setStatusError('')
    try {
      if (format === 'pdf') {
        const { exportPdf } = await import('./utils/exportPdf')
        await exportPdf(data)
      } else {
        const { exportDocx } = await import('./utils/exportDocx')
        await exportDocx(data)
      }
    } catch (err) {
      setStatusError(
        `Could not export ${format.toUpperCase()}. ${err?.message || 'Please try again.'}`
      )
    } finally {
      setExporting(null)
    }
  }

  const renderSection = () => {
    if (section === 'contact')
      return (
        <FormSection
          title="Contact information"
          intro="Keep it simple. Contact details stay in the document body for reliable parsing."
        >
          <div className="form-grid two">
            <Field
              label="Full name"
              id="full-name"
              value={data.contact.name}
              onChange={e => update(['contact', 'name'], e.target.value)}
              required
              autoComplete="name"
            />
            <Field
              label="Professional title"
              id="professional-title"
              value={data.contact.title || ''}
              onChange={e => update(['contact', 'title'], e.target.value)}
              placeholder="Senior HR Business Partner"
            />
          </div>
          <div className="form-grid two">
            <Field
              label="Phone"
              id="phone"
              value={data.contact.phone}
              onChange={e => update(['contact', 'phone'], e.target.value)}
              required
              type="tel"
              autoComplete="tel"
            />
            <Field
              label="Email"
              id="email"
              value={data.contact.email}
              onChange={e => update(['contact', 'email'], e.target.value)}
              required
              type="email"
              autoComplete="email"
              error={
                data.contact.email && !/^\S+@\S+\.\S+$/.test(data.contact.email)
                  ? 'Enter a valid email address.'
                  : ''
              }
            />
          </div>
          <Field
            label="City, state or country"
            id="location"
            value={data.contact.location}
            onChange={e => update(['contact', 'location'], e.target.value)}
            autoComplete="address-level2"
          />
          <Field
            label="LinkedIn URL"
            id="linkedin"
            value={data.contact.linkedin}
            onChange={e => update(['contact', 'linkedin'], e.target.value)}
            placeholder="linkedin.com/in/yourname"
            inputMode="url"
          />
          <Field
            label="Portfolio or GitHub (optional)"
            id="portfolio"
            value={data.contact.portfolio}
            onChange={e => update(['contact', 'portfolio'], e.target.value)}
            placeholder="yourname.dev"
            inputMode="url"
          />
          <QrUploader
            value={data.contact.portfolioQr || ''}
            onChange={value => update(['contact', 'portfolioQr'], value)}
            onError={setStatusError}
          />
        </FormSection>
      )

    if (section === 'summary')
      return (
        <FormSection
          title="Professional summary"
          intro="Aim for 2–4 concise lines that connect your experience to the target role."
        >
          <TextArea
            label="Summary"
            id="summary"
            rows="6"
            maxLength="500"
            value={data.summary}
            onChange={e => update(['summary'], e.target.value)}
            count={`${data.summary.length}/500`}
            placeholder="Product-minded engineer with…"
          />
          <p className="form-note">A strong summary is usually 80–320 characters.</p>
        </FormSection>
      )

    if (section === 'experience')
      return (
        <FormSection
          title="Work experience"
          intro="Entries are shown in the order below. Put your most recent role first."
        >
          {data.experience.map((x, i) => (
            <div className="repeat-entry" key={x.id}>
              <EntryActions
                label={`experience ${i + 1}`}
                first={i === 0}
                last={i === data.experience.length - 1}
                onUp={() => move('experience', i, -1)}
                onDown={() => move('experience', i, 1)}
                onRemove={() => remove('experience', i)}
              />
              <div className="form-grid two">
                <Field
                  label="Job title"
                  id={`job-title-${i}`}
                  value={x.title}
                  onChange={e => setEntry('experience', i, 'title', e.target.value)}
                />
                <Field
                  label="Company"
                  id={`company-${i}`}
                  value={x.company}
                  onChange={e => setEntry('experience', i, 'company', e.target.value)}
                />
              </div>
              <Field
                label="Location"
                id={`job-location-${i}`}
                value={x.location}
                onChange={e => setEntry('experience', i, 'location', e.target.value)}
              />
              <div className="form-grid date-grid">
                <Field
                  label="Start date"
                  id={`start-${i}`}
                  type="month"
                  value={x.start}
                  onChange={e => setEntry('experience', i, 'start', e.target.value)}
                />
                <Field
                  label="End date"
                  id={`end-${i}`}
                  type="month"
                  value={x.end}
                  disabled={x.present}
                  onChange={e => setEntry('experience', i, 'end', e.target.value)}
                  error={
                    x.start && x.end && !x.present && x.end < x.start
                      ? 'End date must be after start date.'
                      : ''
                  }
                />
                <label className="check-field">
                  <input
                    type="checkbox"
                    checked={x.present}
                    onChange={e => setEntry('experience', i, 'present', e.target.checked)}
                  />{' '}
                  Present
                </label>
              </div>
              <BulletEditor
                bullets={x.bullets}
                onChange={v => setEntry('experience', i, 'bullets', v)}
              />
            </div>
          ))}
          <AddButton
            onClick={() =>
              add('experience', {
                title: '',
                company: '',
                location: '',
                start: '',
                end: '',
                present: false,
                bullets: ['', '', '']
              })
            }
          >
            Add experience
          </AddButton>
        </FormSection>
      )

    if (section === 'education')
      return (
        <FormSection
          title="Education"
          intro="List your highest or most relevant education first."
        >
          {data.education.map((x, i) => (
            <div className="repeat-entry" key={x.id}>
              <EntryActions
                label={`education ${i + 1}`}
                first={i === 0}
                last={i === data.education.length - 1}
                onUp={() => move('education', i, -1)}
                onDown={() => move('education', i, 1)}
                onRemove={() => remove('education', i)}
              />
              <div className="form-grid two">
                <Field
                  label="Degree"
                  id={`degree-${i}`}
                  value={x.degree}
                  onChange={e => setEntry('education', i, 'degree', e.target.value)}
                />
                <Field
                  label="Institution"
                  id={`institution-${i}`}
                  value={x.institution}
                  onChange={e => setEntry('education', i, 'institution', e.target.value)}
                />
              </div>
              <div className="form-grid two">
                <Field
                  label="Location"
                  id={`edu-location-${i}`}
                  value={x.location}
                  onChange={e => setEntry('education', i, 'location', e.target.value)}
                />
                <Field
                  label="Graduation date"
                  id={`graduation-${i}`}
                  type="month"
                  value={x.graduation}
                  onChange={e => setEntry('education', i, 'graduation', e.target.value)}
                />
              </div>
              <Field
                label="GPA (optional)"
                id={`gpa-${i}`}
                value={x.gpa}
                onChange={e => setEntry('education', i, 'gpa', e.target.value)}
              />
            </div>
          ))}
          <AddButton
            onClick={() =>
              add('education', {
                degree: '',
                institution: '',
                location: '',
                graduation: '',
                gpa: ''
              })
            }
          >
            Add education
          </AddButton>
        </FormSection>
      )

    if (section === 'skills')
      return (
        <FormSection
          title="Skills"
          intro="Group related keywords so both recruiters and ATS scanners can find them quickly."
        >
          {data.skills.map((x, i) => (
            <div className="repeat-entry skill-entry" key={x.id}>
              <EntryActions
                label={`skill group ${i + 1}`}
                first={i === 0}
                last={i === data.skills.length - 1}
                onUp={() => move('skills', i, -1)}
                onDown={() => move('skills', i, 1)}
                onRemove={() => remove('skills', i)}
              />
              <Field
                label="Category"
                id={`skill-cat-${i}`}
                value={x.category}
                onChange={e => setEntry('skills', i, 'category', e.target.value)}
              />
              <TagInput
                tags={x.tags}
                onChange={v => setEntry('skills', i, 'tags', v)}
              />
            </div>
          ))}
          <AddButton onClick={() => add('skills', { category: '', tags: [] })}>
            Add skill group
          </AddButton>
        </FormSection>
      )

    if (section === 'extras')
      return (
        <FormSection
          title="Optional sections"
          intro="Add only sections that strengthen your fit for the role."
        >
          {Object.entries(optionalDefinitions).map(([key, def]) => (
            <OptionalGroup
              key={key}
              groupKey={key}
              definition={def}
              entries={data[key]}
              onAdd={() =>
                add(
                  key,
                  Object.fromEntries(def.fields.map(([f]) => [f, '']))
                )
              }
              onMove={(i, d) => move(key, i, d)}
              onRemove={i => remove(key, i)}
              onChange={(i, f, v) => setEntry(key, i, f, v)}
            />
          ))}
        </FormSection>
      )

    return (
      <FormSection
        title="Target job"
        intro="Paste the job posting to compare its language with your resume. Analysis happens only in this browser."
      >
        <TextArea
          label="Job description"
          id="job-description"
          rows="12"
          value={data.jobDescription}
          onChange={e => update(['jobDescription'], e.target.value)}
          count={`${data.jobDescription.length} characters`}
          placeholder="Paste the full job description here…"
        />
        <Insights data={data} />
      </FormSection>
    )
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">V</span>
          <div>
            <strong>Vitae</strong>
            <small>ATS resume studio</small>
          </div>
        </div>
        <div className="top-actions">
          <span
            className={`save-state ${saveStatus === 'saved' ? 'is-saved' : saveStatus === 'error' ? 'is-error' : ''}`}
            role="status"
            aria-live="polite"
          >
            {saveStatus === 'error' ? <AlertCircle size={15} /> : <Check size={14} />}
            <span className="save-label">
              {saveStatus === 'error'
                ? 'Could not save locally. Export JSON to back up.'
                : saveStatus === 'saved'
                  ? 'Saved locally'
                  : 'Saving…'}
            </span>
          </span>
          <button
            type="button"
            className="icon-button theme-toggle"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>
      </header>

      <div className="privacy-strip">
        <ShieldCheck size={15} aria-hidden="true" />
        <span>Your resume stays in this browser. Nothing is sent to a server.</span>
      </div>

      {(saveStatus === 'error' || statusError) && (
        <div className="error-banner" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>
            {statusError || 'Could not save locally. Export JSON to back up.'}
          </span>
          {statusError && (
            <button
              type="button"
              className="banner-dismiss"
              onClick={() => setStatusError('')}
              aria-label="Dismiss error message"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      <div className="mobile-tabs" role="tablist" aria-label="Workspace view">
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'edit'}
          onClick={() => setMobileTab('edit')}
        >
          Edit
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'preview'}
          onClick={() => setMobileTab('preview')}
        >
          Preview
        </button>
      </div>

      <main id="workspace" className="workspace">
        <section
          className={`editor-pane ${mobileTab === 'edit' ? 'mobile-active' : ''}`}
          aria-label="Resume editor"
        >
          <div className="progress-wrap">
            <div className="progress-copy">
              <span>Resume progress</span>
              <strong>{progress}%</strong>
            </div>
            <div className="progress-track">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          <nav className="steps" aria-label="Resume sections">
            {steps.map((label, i) => {
              const isActive = section === sectionKeys[i]
              const isDone = stepDone[i]
              return (
                <button
                  type="button"
                  key={label}
                  className={`${isActive ? 'active' : ''} ${isDone ? 'is-done' : ''}`.trim()}
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => setSection(sectionKeys[i])}
                >
                  <span>{isDone && !isActive ? <Check size={12} aria-hidden="true" /> : i + 1}</span>
                  {label}
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              )
            })}
          </nav>

          <div className="form-panel">
            <div className="form-body">{renderSection()}</div>
            <div className="section-nav">
              <button
                type="button"
                className="secondary-button"
                disabled={sectionKeys.indexOf(section) === 0}
                onClick={() =>
                  setSection(sectionKeys[sectionKeys.indexOf(section) - 1])
                }
              >
                Previous
              </button>
              <span className="step-indicator" aria-hidden="true">
                Step {sectionKeys.indexOf(section) + 1} of {sectionKeys.length}
              </span>
              <button
                type="button"
                className="primary-button"
                disabled={sectionKeys.indexOf(section) === sectionKeys.length - 1}
                onClick={() =>
                  setSection(sectionKeys[sectionKeys.indexOf(section) + 1])
                }
              >
                Next section
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        <section
          className={`preview-pane ${mobileTab === 'preview' ? 'mobile-active' : ''}`}
          aria-label="Resume preview and exports"
        >
          <div className="preview-toolbar">
            <div className="style-controls">
              <FontSelect
                value={data.settings.font}
                onChange={v => update(['settings', 'font'], v)}
              />
              <Select
                id="resume-font-size"
                label="Size"
                value={String(data.settings.fontSize || 'default')}
                onChange={v => update(['settings', 'fontSize'], v)}
                options={FONT_SIZES.map(x => [x, x === 'default' ? 'Auto' : `${x} pt`])}
              />
              <Select
                id="resume-spacing"
                label="Spacing"
                value={data.settings.spacing}
                onChange={v => update(['settings', 'spacing'], v)}
                options={VALID_SPACING.map(x => [x, x[0].toUpperCase() + x.slice(1)])}
              />
            </div>
            <div className="export-buttons">
              <button
                type="button"
                className="secondary-button"
                disabled={Boolean(exporting)}
                onClick={() => handleExport('docx')}
              >
                {exporting === 'docx' ? (
                  <Loader2 size={16} className="spin" aria-hidden="true" />
                ) : (
                  <FileText size={16} aria-hidden="true" />
                )}
                {exporting === 'docx' ? 'Exporting…' : 'Word'}
              </button>
              <button
                type="button"
                className="primary-button"
                disabled={Boolean(exporting)}
                onClick={() => handleExport('pdf')}
              >
                {exporting === 'pdf' ? (
                  <Loader2 size={16} className="spin" aria-hidden="true" />
                ) : (
                  <Download size={16} aria-hidden="true" />
                )}
                {exporting === 'pdf' ? 'Exporting…' : 'PDF'}
              </button>
            </div>
          </div>

          <div className="template-picker" role="radiogroup" aria-label="Resume template">
            {TEMPLATES.map(t => {
              const selected = data.settings.template === t.id
              return (
                <button
                  type="button"
                  key={t.id}
                  role="radio"
                  aria-checked={selected}
                  className={`template-card ${selected ? 'is-selected' : ''}`}
                  onClick={() => update(['settings', 'template'], t.id)}
                >
                  <div className="template-card-head">
                    <strong>{t.label}</strong>
                    {selected && <Check size={13} aria-hidden="true" />}
                  </div>
                  <span>{t.description}</span>
                </button>
              )
            })}
          </div>

          {isEmptyResume && (
            <div className="quickstart-banner">
              <div>
                <strong>Start faster with a sample resume</strong>
                <span>Preview how sections, keywords, and A4 pages look before typing your own.</span>
              </div>
              <button
                type="button"
                className="secondary-button"
                onClick={() => setData(exampleData())}
              >
                <FileDown size={15} aria-hidden="true" />
                Try sample
              </button>
            </div>
          )}

          <ResumePreview data={data} />

          {/* Show only one Insights panel at every screen size */}
          {section !== 'job' && <Insights data={data} />}

          <div className="data-tools">
            <button type="button" onClick={() => setData(exampleData())}>
              <FileDown size={16} aria-hidden="true" />
              Load example
            </button>
            <button type="button" onClick={downloadJson}>
              <FileJson size={16} aria-hidden="true" />
              Export JSON
            </button>
            <button type="button" onClick={() => importRef.current?.click()}>
              <Upload size={16} aria-hidden="true" />
              Import JSON
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirm('Clear all resume data?')) {
                  setData(emptyData())
                  setStatusError('')
                }
              }}
            >
              <RotateCcw size={16} aria-hidden="true" />
              Start over
            </button>
            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              onChange={importJson}
              hidden
            />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>Created by <strong>atiqahadryiana</strong></span>
        <div className="footer-links">
          <a
            href="https://github.com/atiqahadryiana"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="atiqahadryiana on GitHub"
          >
            <GitHubIcon />
            <span>GitHub</span>
          </a>
          <a
            href="https://www.linkedin.com/in/sitinuratiqahadryiana"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="atiqahadryiana on LinkedIn"
          >
            <LinkedInIcon />
            <span>LinkedIn</span>
          </a>
        </div>
      </footer>
    </div>
  )
}

function FormSection({ title, intro, children }) {
  return (
    <>
      <div className="section-heading">
        <h1>{title}</h1>
        <p>{intro}</p>
      </div>
      {children}
    </>
  )
}

function Select({ id, label, value, onChange, options }) {
  return (
    <label className="compact-select" htmlFor={id}>
      <span>{label}</span>
      <select id={id} name={id} value={value} onChange={e => onChange(e.target.value)}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  )
}

function FontSelect({ value, onChange }) {
  const groups = ['Sans-serif', 'Serif', 'Monospace']
  return (
    <label className="compact-select" htmlFor="resume-font">
      <span>Font</span>
      <select
        id="resume-font"
        name="resume-font"
        value={value}
        onChange={e => onChange(e.target.value)}
      >
        {groups.map(group => (
          <optgroup key={group} label={group}>
            {FONT_OPTIONS.filter(f => f.group === group).map(f => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  )
}

function TagInput({ tags, onChange }) {
  const [draft, setDraft] = useState('')
  const addTag = () => {
    const next = draft
      .split(',')
      .map(x => x.trim())
      .filter(Boolean)
    if (next.length) {
      onChange([...new Set([...tags, ...next])])
      setDraft('')
    }
  }
  return (
    <div className="tag-field">
      <span>Skills</span>
      <div className="tag-box">
        {tags.map((t, i) => (
          <button
            type="button"
            key={`${t}-${i}`}
            onClick={() => onChange(tags.filter((_, n) => n !== i))}
            aria-label={`Remove ${t}`}
          >
            {t} ×
          </button>
        ))}
        <input
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault()
              addTag()
            }
          }}
          onBlur={addTag}
          placeholder="Type a skill, press Enter"
          aria-label="Add a skill"
        />
      </div>
    </div>
  )
}

function OptionalGroup({ groupKey, definition, entries, onAdd, onMove, onRemove, onChange }) {
  return (
    <details className="optional-group" open={entries.length > 0}>
      <summary>
        <span>{definition.title}</span>
        <small>{entries.length ? `${entries.length} added` : 'Optional'}</small>
      </summary>
      <div className="optional-body">
        {entries.map((x, i) => (
          <div className="repeat-entry" key={x.id}>
            <EntryActions
              label={`${definition.title} ${i + 1}`}
              first={i === 0}
              last={i === entries.length - 1}
              onUp={() => onMove(i, -1)}
              onDown={() => onMove(i, 1)}
              onRemove={() => onRemove(i)}
            />
            {definition.fields.map(([f, label, type]) => (
              <Field
                key={f}
                label={label}
                id={`${groupKey}-${f}-${i}`}
                type={type || 'text'}
                value={x[f]}
                onChange={e => onChange(i, f, e.target.value)}
              />
            ))}
          </div>
        ))}
        <AddButton onClick={onAdd}>
          Add {definition.title.toLowerCase().replace(/s$/, '')}
        </AddButton>
      </div>
    </details>
  )
}

function QrUploader({ value, onChange, onError }) {
  const readQr = event => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      onError?.('Upload a PNG, JPG, or WebP QR code.')
      return
    }
    if (file.size > 500 * 1024) {
      onError?.('Keep the QR code image under 500 KB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || '')
      if (!isValidQrDataUrl(result)) {
        onError?.('The selected file is not a valid PNG, JPG, or WebP QR image.')
        return
      }
      onChange(result)
      onError?.('')
    }
    reader.onerror = () => onError?.('Could not read the QR code image.')
    reader.readAsDataURL(file)
  }
  return (
    <div className="qr-uploader">
      <div>
        <strong>Portfolio QR code</strong>
        <small>Included in the PDF preview and PDF export. Word remains text-only.</small>
      </div>
      {value && <img src={value} alt="Uploaded portfolio QR code preview" />}
      <div className="qr-actions">
        <label className="secondary-button">
          Upload QR
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={readQr}
          />
        </label>
        {value && (
          <button type="button" className="secondary-button" onClick={() => onChange('')}>
            Remove
          </button>
        )}
      </div>
    </div>
  )
}
