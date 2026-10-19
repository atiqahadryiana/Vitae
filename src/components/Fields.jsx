import { ChevronDown, ChevronUp, GripVertical, Plus, Trash2, X } from 'lucide-react'
import { bulletFeedback } from '../utils/analysis'

export const Field = ({ label, id, error, hint, ...props }) => <label className="field" htmlFor={id}>
  <span>{label}{props.required && <b aria-hidden="true"> *</b>}</span>
  <input id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} {...props} />
  {error && <small className="field-error" id={`${id}-error`}>{error}</small>}
  {!error && hint && <small id={`${id}-hint`}>{hint}</small>}
</label>

export const TextArea = ({ label, id, count, error, ...props }) => <label className="field" htmlFor={id}>
  <span className="label-row"><span>{label}</span>{count !== undefined && <small className="counter">{count}</small>}</span>
  <textarea id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...props} />
  {error && <small className="field-error" id={`${id}-error`}>{error}</small>}
</label>

export function EntryActions({ onUp, onDown, onRemove, first, last, label }) {
  return <div className="entry-actions"><GripVertical size={16} aria-hidden="true" />
    <button type="button" className="icon-button" onClick={onUp} disabled={first} aria-label={`Move ${label} up`}><ChevronUp size={16}/></button>
    <button type="button" className="icon-button" onClick={onDown} disabled={last} aria-label={`Move ${label} down`}><ChevronDown size={16}/></button>
    <button type="button" className="icon-button danger" onClick={onRemove} aria-label={`Remove ${label}`}><Trash2 size={16}/></button>
  </div>
}

export const AddButton = ({ children, ...props }) => <button type="button" className="add-button" {...props}><Plus size={16} aria-hidden="true" />{children}</button>

export function BulletEditor({ bullets, onChange }) {
  const set = (i, value) => onChange(bullets.map((b,n) => n === i ? value : b))
  const remove = i => onChange(bullets.filter((_,n) => n !== i))
  return <div className="bullet-editor">
    <div className="sub-label">Achievement bullets <small>3–6 recommended</small></div>
    {bullets.map((b,i) => { const f = bulletFeedback(b); return <div className="bullet-row" key={i}>
      <textarea aria-label={`Bullet ${i+1}`} value={b} maxLength={220} onChange={e => set(i,e.target.value)} placeholder="Led a cross-functional team to…" />
      <button type="button" className="icon-button danger" onClick={() => remove(i)} aria-label={`Remove bullet ${i+1}`}><X size={15}/></button>
      {f && (!f.hasVerb || !f.hasMetric) && <div className="bullet-tip"><span>{!f.hasVerb ? 'Start with a strong action verb. ' : ''}{!f.hasMetric ? 'Add a measurable result.' : ''}</span><button type="button" onClick={() => set(i, f.suggestion)}>Use formula</button></div>}
    </div>})}
    {bullets.length < 6 && <AddButton onClick={() => onChange([...bullets, ''])}>Add bullet</AddButton>}
  </div>
}
