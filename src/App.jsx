import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronRight, Download, FileDown, FileJson, FileText, Moon, RotateCcw, ShieldCheck, Sun, Upload } from 'lucide-react'
import { emptyData, exampleData, optionalDefinitions, uid } from './data'
import { AddButton, BulletEditor, EntryActions, Field, TextArea } from './components/Fields'
import ResumePreview from './components/ResumePreview'
import Insights from './components/Insights'

const STORAGE_KEY = 'clearcv-resume-v1'
const steps = ['Contact', 'Summary', 'Experience', 'Education', 'Skills', 'Extras', 'Target job']
const sectionKeys = ['contact','summary','experience','education','skills','extras','job']

const loadSaved = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || emptyData() } catch { return emptyData() } }

export default function App() {
  const [data, setData] = useState(loadSaved)
  const [section, setSection] = useState('contact')
  const [theme, setTheme] = useState(() => localStorage.getItem('clearcv-theme') || 'light')
  const [mobileTab, setMobileTab] = useState('edit')
  const [saved, setSaved] = useState(true)
  const importRef = useRef(null)
  const update = (path, value) => setData(prev => { const next = structuredClone(prev); let cur = next; path.slice(0,-1).forEach(k => cur = cur[k]); cur[path.at(-1)] = value; return next })
  useEffect(() => { setSaved(false); const t = setTimeout(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); setSaved(true) }, 500); return () => clearTimeout(t) }, [data])
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('clearcv-theme', theme) }, [theme])

  const progress = useMemo(() => {
    const complete = [data.contact.name && data.contact.email && data.contact.phone, data.summary.length >= 80, data.experience.length, data.education.length, data.skills.some(s => s.tags.length), true, data.jobDescription].filter(Boolean).length
    return Math.round(complete / 7 * 100)
  }, [data])

  const move = (key, i, dir) => setData(prev => { const next = structuredClone(prev); const a = next[key]; const j = i + dir; if (j < 0 || j >= a.length) return prev; [a[i],a[j]] = [a[j],a[i]]; return next })
  const remove = (key, i) => update([key], data[key].filter((_,n) => n !== i))
  const setEntry = (key, i, field, value) => update([key,i,field], value)
  const add = (key, entry) => update([key], [...data[key], { id: uid(), ...entry }])

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = 'clearcv-resume-data.json'; a.click(); URL.revokeObjectURL(a.href)
  }
  const importJson = e => { const file = e.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { try { const parsed = JSON.parse(reader.result); if (!parsed.contact || !parsed.settings) throw new Error(); setData(parsed) } catch { alert('That file is not valid ClearCV resume data.') } }; reader.readAsText(file); e.target.value = '' }

  const renderSection = () => {
    if (section === 'contact') return <FormSection title="Contact information" intro="Keep it simple. Contact details stay in the document body for reliable parsing.">
      <div className="form-grid two"><Field label="Full name" id="full-name" value={data.contact.name} onChange={e => update(['contact','name'],e.target.value)} required autoComplete="name"/><Field label="Phone" id="phone" value={data.contact.phone} onChange={e => update(['contact','phone'],e.target.value)} required type="tel" autoComplete="tel"/></div>
      <div className="form-grid two"><Field label="Email" id="email" value={data.contact.email} onChange={e => update(['contact','email'],e.target.value)} required type="email" autoComplete="email" error={data.contact.email && !/^\S+@\S+\.\S+$/.test(data.contact.email) ? 'Enter a valid email address.' : ''}/><Field label="City, state or country" id="location" value={data.contact.location} onChange={e => update(['contact','location'],e.target.value)} autoComplete="address-level2"/></div>
      <Field label="LinkedIn URL" id="linkedin" value={data.contact.linkedin} onChange={e => update(['contact','linkedin'],e.target.value)} placeholder="linkedin.com/in/yourname" inputMode="url"/><Field label="Portfolio or GitHub (optional)" id="portfolio" value={data.contact.portfolio} onChange={e => update(['contact','portfolio'],e.target.value)} placeholder="yourname.dev" inputMode="url"/>
    </FormSection>
    if (section === 'summary') return <FormSection title="Professional summary" intro="Aim for 2–4 concise lines that connect your experience to the target role."><TextArea label="Summary" id="summary" rows="6" maxLength="500" value={data.summary} onChange={e => update(['summary'],e.target.value)} count={`${data.summary.length}/500`} placeholder="Product-minded engineer with…"/><p className="form-note">A strong summary is usually 80–320 characters.</p></FormSection>
    if (section === 'experience') return <FormSection title="Work experience" intro="Entries are shown in the order below. Put your most recent role first.">
      {data.experience.map((x,i) => <div className="repeat-entry" key={x.id}><EntryActions label={`experience ${i+1}`} first={i===0} last={i===data.experience.length-1} onUp={() => move('experience',i,-1)} onDown={() => move('experience',i,1)} onRemove={() => remove('experience',i)}/>
        <div className="form-grid two"><Field label="Job title" id={`job-title-${i}`} value={x.title} onChange={e=>setEntry('experience',i,'title',e.target.value)}/><Field label="Company" id={`company-${i}`} value={x.company} onChange={e=>setEntry('experience',i,'company',e.target.value)}/></div>
        <Field label="Location" id={`job-location-${i}`} value={x.location} onChange={e=>setEntry('experience',i,'location',e.target.value)}/>
        <div className="form-grid date-grid"><Field label="Start date" id={`start-${i}`} type="month" value={x.start} onChange={e=>setEntry('experience',i,'start',e.target.value)}/><Field label="End date" id={`end-${i}`} type="month" value={x.end} disabled={x.present} onChange={e=>setEntry('experience',i,'end',e.target.value)} error={x.start && x.end && !x.present && x.end < x.start ? 'End date must be after start date.' : ''}/><label className="check-field"><input type="checkbox" checked={x.present} onChange={e=>setEntry('experience',i,'present',e.target.checked)}/> Present</label></div>
        <BulletEditor bullets={x.bullets} onChange={v=>setEntry('experience',i,'bullets',v)}/>
      </div>)}
      <AddButton onClick={() => add('experience',{ title:'',company:'',location:'',start:'',end:'',present:false,bullets:['','',''] })}>Add experience</AddButton>
    </FormSection>
    if (section === 'education') return <FormSection title="Education" intro="List your highest or most relevant education first.">
      {data.education.map((x,i) => <div className="repeat-entry" key={x.id}><EntryActions label={`education ${i+1}`} first={i===0} last={i===data.education.length-1} onUp={()=>move('education',i,-1)} onDown={()=>move('education',i,1)} onRemove={()=>remove('education',i)}/><div className="form-grid two"><Field label="Degree" id={`degree-${i}`} value={x.degree} onChange={e=>setEntry('education',i,'degree',e.target.value)}/><Field label="Institution" id={`institution-${i}`} value={x.institution} onChange={e=>setEntry('education',i,'institution',e.target.value)}/></div><div className="form-grid two"><Field label="Location" id={`edu-location-${i}`} value={x.location} onChange={e=>setEntry('education',i,'location',e.target.value)}/><Field label="Graduation date" id={`graduation-${i}`} type="month" value={x.graduation} onChange={e=>setEntry('education',i,'graduation',e.target.value)}/></div><Field label="GPA (optional)" id={`gpa-${i}`} value={x.gpa} onChange={e=>setEntry('education',i,'gpa',e.target.value)}/></div>)}
      <AddButton onClick={() => add('education',{degree:'',institution:'',location:'',graduation:'',gpa:''})}>Add education</AddButton>
    </FormSection>
    if (section === 'skills') return <FormSection title="Skills" intro="Group related keywords so both recruiters and ATS scanners can find them quickly.">
      {data.skills.map((x,i) => <div className="repeat-entry skill-entry" key={x.id}><EntryActions label={`skill group ${i+1}`} first={i===0} last={i===data.skills.length-1} onUp={()=>move('skills',i,-1)} onDown={()=>move('skills',i,1)} onRemove={()=>remove('skills',i)}/><Field label="Category" id={`skill-cat-${i}`} value={x.category} onChange={e=>setEntry('skills',i,'category',e.target.value)}/><TagInput tags={x.tags} onChange={v=>setEntry('skills',i,'tags',v)}/></div>)}
      <AddButton onClick={() => add('skills',{category:'',tags:[]})}>Add skill group</AddButton>
    </FormSection>
    if (section === 'extras') return <FormSection title="Optional sections" intro="Add only sections that strengthen your fit for the role.">{Object.entries(optionalDefinitions).map(([key,def]) => <OptionalGroup key={key} groupKey={key} definition={def} entries={data[key]} onAdd={() => add(key,Object.fromEntries(def.fields.map(([f])=>[f,''])))} onMove={(i,d)=>move(key,i,d)} onRemove={i=>remove(key,i)} onChange={(i,f,v)=>setEntry(key,i,f,v)}/>)}</FormSection>
    return <FormSection title="Target job" intro="Paste the job posting to compare its language with your resume. Analysis happens only in this browser."><TextArea label="Job description" id="job-description" rows="15" value={data.jobDescription} onChange={e=>update(['jobDescription'],e.target.value)} count={`${data.jobDescription.length} characters`} placeholder="Paste the full job description here…"/><Insights data={data}/></FormSection>
  }

  return <div className="app-shell">
    <header className="topbar"><div className="brand"><span className="brand-mark">C</span><div><strong>ClearCV</strong><small>ATS resume builder</small></div></div><div className="top-actions"><span className={`save-state ${saved ? 'is-saved' : ''}`}><Check size={14}/>{saved ? 'Saved locally' : 'Saving…'}</span><button className="icon-button theme-toggle" onClick={()=>setTheme(theme==='light'?'dark':'light')} aria-label={`Switch to ${theme==='light'?'dark':'light'} mode`}>{theme==='light'?<Moon size={18}/>:<Sun size={18}/>}</button></div></header>
    <div className="privacy-strip"><ShieldCheck size={15}/><span>Your resume stays in this browser. Nothing is sent to a server.</span></div>
    <div className="mobile-tabs" role="tablist"><button role="tab" aria-selected={mobileTab==='edit'} onClick={()=>setMobileTab('edit')}>Edit</button><button role="tab" aria-selected={mobileTab==='preview'} onClick={()=>setMobileTab('preview')}>Preview</button></div>
    <main id="workspace" className="workspace">
      <section className={`editor-pane ${mobileTab==='edit'?'mobile-active':''}`} aria-label="Resume editor">
        <div className="progress-wrap"><div className="progress-copy"><span>Resume progress</span><strong>{progress}%</strong></div><div className="progress-track"><span style={{width:`${progress}%`}}/></div></div>
        <nav className="steps" aria-label="Resume sections">{steps.map((label,i)=><button key={label} className={section===sectionKeys[i]?'active':''} onClick={()=>setSection(sectionKeys[i])}><span>{i+1}</span>{label}<ChevronRight size={15}/></button>)}</nav>
        <div className="form-panel">{renderSection()}<div className="section-nav"><button type="button" className="secondary-button" disabled={sectionKeys.indexOf(section)===0} onClick={()=>setSection(sectionKeys[sectionKeys.indexOf(section)-1])}>Previous</button><button type="button" className="primary-button" disabled={sectionKeys.indexOf(section)===sectionKeys.length-1} onClick={()=>setSection(sectionKeys[sectionKeys.indexOf(section)+1])}>Next section<ChevronRight size={16}/></button></div></div>
      </section>
      <section className={`preview-pane ${mobileTab==='preview'?'mobile-active':''}`} aria-label="Resume preview and exports">
        <div className="preview-toolbar"><div className="style-controls"><Select label="Template" value={data.settings.template} onChange={v=>update(['settings','template'],v)} options={[['classic','Classic'],['modern','Modern'],['compact','Compact']]}/><Select label="Font" value={data.settings.font} onChange={v=>update(['settings','font'],v)} options={['Arial','Calibri','Times New Roman','Georgia'].map(x=>[x,x])}/><Select label="Spacing" value={data.settings.spacing} onChange={v=>update(['settings','spacing'],v)} options={[['compact','Compact'],['balanced','Balanced'],['relaxed','Relaxed']]}/></div><div className="export-buttons"><button className="secondary-button" onClick={async()=>{const {exportDocx}=await import('./utils/exporters'); exportDocx(data)}}><FileText size={16}/>Word</button><button className="primary-button" onClick={async()=>{const {exportPdf}=await import('./utils/exporters'); exportPdf(data)}}><Download size={16}/>PDF</button></div></div>
        <div className="paper-stage"><ResumePreview data={data}/></div>
        <Insights data={data}/>
        <div className="data-tools"><button onClick={()=>setData(exampleData())}><FileDown size={16}/>Load example</button><button onClick={downloadJson}><FileJson size={16}/>Export JSON</button><button onClick={()=>importRef.current?.click()}><Upload size={16}/>Import JSON</button><button onClick={()=>{ if(confirm('Clear all resume data?')) setData(emptyData()) }}><RotateCcw size={16}/>Start over</button><input ref={importRef} type="file" accept="application/json" onChange={importJson} hidden/></div>
      </section>
    </main>
  </div>
}

function FormSection({ title, intro, children }) { return <><div className="section-heading"><h1>{title}</h1><p>{intro}</p></div>{children}</> }
function Select({ label, value, onChange, options }) { return <label className="compact-select"><span>{label}</span><select value={value} onChange={e=>onChange(e.target.value)}>{options.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label> }
function TagInput({ tags, onChange }) { const [draft,setDraft]=useState(''); const addTag=()=>{ const next=draft.split(',').map(x=>x.trim()).filter(Boolean); if(next.length){ onChange([...new Set([...tags,...next])]); setDraft('') } }; return <div className="tag-field"><span>Skills</span><div className="tag-box">{tags.map((t,i)=><button type="button" key={`${t}-${i}`} onClick={()=>onChange(tags.filter((_,n)=>n!==i))} aria-label={`Remove ${t}`}>{t} ×</button>)}<input value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'||e.key===','){e.preventDefault();addTag()}}} onBlur={addTag} placeholder="Type a skill, press Enter" aria-label="Add a skill"/></div></div> }
function OptionalGroup({ groupKey, definition, entries, onAdd, onMove, onRemove, onChange }) { return <details className="optional-group" open={entries.length>0}><summary><span>{definition.title}</span><small>{entries.length ? `${entries.length} added` : 'Optional'}</small></summary><div className="optional-body">{entries.map((x,i)=><div className="repeat-entry" key={x.id}><EntryActions label={`${definition.title} ${i+1}`} first={i===0} last={i===entries.length-1} onUp={()=>onMove(i,-1)} onDown={()=>onMove(i,1)} onRemove={()=>onRemove(i)}/>{definition.fields.map(([f,label,type])=><Field key={f} label={label} id={`${groupKey}-${f}-${i}`} type={type||'text'} value={x[f]} onChange={e=>onChange(i,f,e.target.value)}/>)}</div>)}<AddButton onClick={onAdd}>Add {definition.title.toLowerCase().replace(/s$/,'')}</AddButton></div></details> }
