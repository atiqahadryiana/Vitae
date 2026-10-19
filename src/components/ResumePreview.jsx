import { dateRange, formatMonth as fmt } from '../utils/dates'

const Section = ({ title, children }) => children ? <section className="resume-section"><h2>{title}</h2>{children}</section> : null

export default function ResumePreview({ data }) {
  const { contact: c, settings: s } = data
  const contact = [c.phone,c.email,c.location,c.linkedin,c.portfolio].filter(Boolean)
  return <article className={`resume-paper template-${s.template} spacing-${s.spacing}`} style={{ '--resume-font': s.font }} aria-label="Live resume preview">
    <header className="resume-header">
      <h1>{c.name || 'Your Name'}</h1>
      <p>{contact.length ? contact.join('  |  ') : 'Phone  |  Email  |  Location  |  LinkedIn'}</p>
    </header>
    <Section title="Summary">{data.summary && <p>{data.summary}</p>}</Section>
    <Section title="Work Experience">{data.experience.length > 0 && data.experience.map(x => <div className="resume-entry" key={x.id}>
      <div className="entry-head"><strong>{x.title || 'Job Title'}{x.company && ` | ${x.company}`}</strong><span>{dateRange(x)}</span></div>
      {x.location && <div className="entry-meta">{x.location}</div>}
      {x.bullets.filter(Boolean).length > 0 && <ul>{x.bullets.filter(Boolean).map((b,i) => <li key={i}>{b}</li>)}</ul>}
    </div>)}</Section>
    <Section title="Education">{data.education.length > 0 && data.education.map(x => <div className="resume-entry" key={x.id}>
      <div className="entry-head"><strong>{x.degree || 'Degree'}{x.institution && ` | ${x.institution}`}</strong><span>{fmt(x.graduation)}</span></div>
      <div className="entry-meta">{[x.location, x.gpa && `GPA: ${x.gpa}`].filter(Boolean).join(' | ')}</div>
    </div>)}</Section>
    <Section title="Skills">{data.skills.some(x => x.tags.length) && data.skills.map(x => x.tags.length > 0 && <p key={x.id}><strong>{x.category || 'Skills'}:</strong> {x.tags.join(', ')}</p>)}</Section>
    <Section title="Certifications">{data.certifications.length > 0 && data.certifications.map(x => <p key={x.id}><strong>{x.name}</strong>{[x.issuer,fmt(x.date)].filter(Boolean).length ? ` | ${[x.issuer,fmt(x.date)].filter(Boolean).join(' | ')}` : ''}</p>)}</Section>
    <Section title="Projects">{data.projects.length > 0 && data.projects.map(x => <div className="resume-entry" key={x.id}><strong>{x.name}{x.link && ` | ${x.link}`}</strong>{x.description && <p>{x.description}</p>}</div>)}</Section>
    <Section title="Awards">{data.awards.length > 0 && data.awards.map(x => <p key={x.id}><strong>{x.name}</strong>{[x.issuer,fmt(x.date)].filter(Boolean).length ? ` | ${[x.issuer,fmt(x.date)].filter(Boolean).join(' | ')}` : ''}</p>)}</Section>
    <Section title="Languages">{data.languages.length > 0 && <p>{data.languages.map(x => `${x.name}${x.level ? ` (${x.level})` : ''}`).join(', ')}</p>}</Section>
    <Section title="Volunteer Work">{data.volunteer.length > 0 && data.volunteer.map(x => <div className="resume-entry" key={x.id}><strong>{x.role}{x.organization && ` | ${x.organization}`}</strong>{x.description && <p>{x.description}</p>}</div>)}</Section>
  </article>
}
