export const uid = () => Math.random().toString(36).slice(2, 10)

export const emptyData = () => ({
  contact: { name: '', phone: '', email: '', location: '', linkedin: '', portfolio: '' },
  summary: '',
  experience: [],
  education: [],
  skills: [{ id: uid(), category: 'Technical', tags: [] }],
  certifications: [], projects: [], awards: [], languages: [], volunteer: [],
  jobDescription: '',
  settings: { template: 'classic', font: 'Arial', spacing: 'balanced', paper: 'a4' }
})

export const exampleData = () => ({
  contact: { name: 'Maya Chen', phone: '+65 9123 4567', email: 'maya.chen@example.com', location: 'Singapore', linkedin: 'linkedin.com/in/mayachen', portfolio: 'mayachen.dev' },
  summary: 'Product-minded software engineer with 6+ years of experience building reliable web platforms. Skilled at translating customer needs into accessible products and leading cross-functional delivery.',
  experience: [
    { id: uid(), title: 'Senior Software Engineer', company: 'Northstar Labs', location: 'Singapore', start: '2022-01', end: '', present: true, bullets: ['Led a 5-person team to rebuild the customer onboarding flow, increasing activation by 28%.', 'Reduced page load time by 42% by introducing code splitting, caching, and performance budgets.', 'Shipped an automated testing pipeline that cut regression defects by 35%.'] },
    { id: uid(), title: 'Software Engineer', company: 'ParcelWorks', location: 'Singapore', start: '2019-06', end: '2021-12', present: false, bullets: ['Built React dashboards used by 1,200+ logistics operators across Southeast Asia.', 'Partnered with design and support teams to improve task completion rates by 19%.', 'Mentored 3 junior engineers and introduced weekly code review workshops.'] }
  ],
  education: [{ id: uid(), degree: 'B.Sc. in Computer Science', institution: 'National University of Singapore', location: 'Singapore', graduation: '2019-05', gpa: '4.6/5.0' }],
  skills: [
    { id: uid(), category: 'Technical', tags: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'SQL'] },
    { id: uid(), category: 'Tools', tags: ['GitHub Actions', 'AWS', 'Docker', 'Figma'] },
    { id: uid(), category: 'Languages', tags: ['English', 'Mandarin'] }
  ],
  certifications: [{ id: uid(), name: 'AWS Certified Developer – Associate', issuer: 'Amazon Web Services', date: '2024-03' }],
  projects: [{ id: uid(), name: 'Accessibility Toolkit', link: 'github.com/mayachen/a11y-kit', description: 'Created an open-source React library with 600+ monthly downloads.' }],
  awards: [], languages: [], volunteer: [],
  jobDescription: 'We are seeking a Senior Software Engineer with React, TypeScript, Node.js, AWS, SQL, automated testing, leadership, and accessibility experience. You will lead cross-functional projects, improve web performance, mentor engineers, and build reliable customer-facing products.',
  settings: { template: 'modern', font: 'Arial', spacing: 'balanced', paper: 'a4' }
})

export const optionalDefinitions = {
  certifications: { title: 'Certifications', fields: [['name', 'Certification'], ['issuer', 'Issuer'], ['date', 'Date', 'month']] },
  projects: { title: 'Projects', fields: [['name', 'Project name'], ['link', 'Link'], ['description', 'Description']] },
  awards: { title: 'Awards', fields: [['name', 'Award'], ['issuer', 'Issuer'], ['date', 'Date', 'month']] },
  languages: { title: 'Languages', fields: [['name', 'Language'], ['level', 'Proficiency']] },
  volunteer: { title: 'Volunteer Work', fields: [['role', 'Role'], ['organization', 'Organization'], ['description', 'Contribution']] }
}
