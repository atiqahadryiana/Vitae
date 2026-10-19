import { Check, CircleAlert, Target } from 'lucide-react'
import { atsAnalysis, checklist } from '../utils/analysis'

export default function Insights({ data }) {
  const ats = atsAnalysis(data), checks = checklist(data)
  return <aside className="insights" aria-label="Resume insights">
    <div className="score-block">
      <div className="score-ring" style={{ '--score': `${ats.score * 3.6}deg` }}><strong>{ats.score}%</strong></div>
      <div><h3>ATS match</h3><p>{data.jobDescription ? 'Based on the job description' : 'Paste a job description to score'}</p></div>
    </div>
    {data.jobDescription && <div className="keyword-grid">
      <div><span>Matched keywords</span><p>{ats.matched.slice(0,10).join(', ') || 'None yet'}</p></div>
      <div><span>Missing keywords</span><p>{ats.missing.slice(0,10).join(', ') || 'Great coverage'}</p></div>
    </div>}
    <div className="checklist"><h3><Target size={17}/> Resume check</h3>{checks.map((x,i) => <div className={x.ok ? 'check-ok' : 'check-warn'} key={i}>{x.ok ? <Check size={15}/> : <CircleAlert size={15}/>}<span>{x.text}</span></div>)}</div>
  </aside>
}
