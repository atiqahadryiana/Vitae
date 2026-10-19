export const formatMonth = value => value
  ? new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}-01T00:00:00Z`))
  : ''

export const dateRange = item => [formatMonth(item.start), item.present ? 'Present' : formatMonth(item.end)].filter(Boolean).join(' - ')
