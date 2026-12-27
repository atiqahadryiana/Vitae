export const uid = () => Math.random().toString(36).slice(2, 10)

export const emptyData = () => ({
  contact: { name: '', title: '', phone: '', email: '', location: '', linkedin: '', portfolio: '', portfolioQr: '' },
  summary: '',
  experience: [],
  education: [],
  skills: [{ id: uid(), category: 'Technical', tags: [] }],
  certifications: [], projects: [], awards: [], languages: [], volunteer: [],
  jobDescription: '',
  settings: { template: 'classic', font: 'Arial', spacing: 'balanced' }
})

export const exampleData = () => ({
  contact: { name: 'Patricia Henderson', title: 'Senior HR Business Partner', phone: '+1 (312) 555-0192', email: 'patricia.henderson@email.com', location: 'Chicago, USA', linkedin: 'linkedin.com/in/patriciahenderson', portfolio: '', portfolioQr: '' },
  summary: 'Results-driven HR Business Partner with 9 years of experience supporting Fortune 500 organizations. Proven track record in talent acquisition, employee relations, and organizational development. Skilled in HRIS systems, compliance, and driving HR strategy aligned with business objectives.',
  experience: [
    { id: uid(), title: 'Senior HR Business Partner', company: 'Midwest Financial Group', location: 'Chicago, IL', start: '2019-06', end: '', present: true, bullets: ['Partnered with 6 business units supporting 1,200+ employees on talent planning and workforce strategy.', 'Reduced voluntary turnover by 18% through structured stay-interview programs.', 'Led full-cycle recruiting for 80+ roles annually across finance, compliance, and operations.'] },
    { id: uid(), title: 'HR Generalist', company: 'Allied Health Systems', location: 'Chicago, IL', start: '2015-03', end: '2019-05', present: false, bullets: ['Managed onboarding, performance reviews, and benefits enrollment for 400 employees.', 'Administered ADP Workforce Now and maintained 100% compliance with FMLA/ADA regulations.'] }
  ],
  education: [{ id: uid(), degree: 'Bachelor of Science in Human Resource Management', institution: 'DePaul University', location: 'Chicago, IL', graduation: '2015-05', gpa: '3.7' }],
  skills: [
    { id: uid(), category: 'HR Systems', tags: ['ADP Workforce Now', 'Workday HRIS', 'SAP SuccessFactors'] },
    { id: uid(), category: 'Core', tags: ['Employee Relations', 'Conflict Resolution', 'Strategic Planning', 'Microsoft Excel'] }
  ],
  certifications: [{ id: uid(), name: 'SHRM-CP', issuer: 'SHRM', date: '2017-09' }],
  projects: [],
  awards: [], languages: [], volunteer: [],
  jobDescription: 'We are seeking a Senior HR Business Partner with experience in talent planning, employee relations, organizational development, HRIS, compliance, recruiting, workforce strategy, and stakeholder partnership.',
  settings: { template: 'modern', font: 'Arial', spacing: 'balanced' }
})

export const optionalDefinitions = {
  certifications: { title: 'Certifications', fields: [['name', 'Certification'], ['issuer', 'Issuer'], ['date', 'Date', 'month']] },
  projects: { title: 'Projects', fields: [['name', 'Project name'], ['link', 'Link'], ['description', 'Description']] },
  awards: { title: 'Awards', fields: [['name', 'Award'], ['issuer', 'Issuer'], ['date', 'Date', 'month']] },
  languages: { title: 'Languages', fields: [['name', 'Language'], ['level', 'Proficiency']] },
  volunteer: { title: 'Volunteer Work', fields: [['role', 'Role'], ['organization', 'Organization'], ['description', 'Contribution']] }
}
