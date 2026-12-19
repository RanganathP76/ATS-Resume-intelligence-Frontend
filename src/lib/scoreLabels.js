// Plain names for the eight scores, in the order they are shown.
export const SCORE_LABELS = [
  ['atsReadability', 'ATS readability'],
  ['jobDescriptionMatch', 'Job description match'],
  ['skillsMatch', 'Skills match'],
  ['experienceRelevance', 'Experience relevance'],
  ['projectRelevance', 'Project relevance'],
  ['keywordCoverage', 'Keyword coverage'],
  ['resumeStructure', 'Resume structure'],
  ['recruiterReadiness', 'Recruiter readiness'],
]

// In role mode there is no posting, so the same score is shown as "Role match".
export const scoreLabelsFor = (roleMode) =>
  SCORE_LABELS.map(([key, label]) => [key, key === 'jobDescriptionMatch' && roleMode ? 'Role match' : label])

export const band = (value) => (value >= 75 ? 'good' : value >= 50 ? 'fair' : 'weak')

export const REQUIREMENT_TYPES = {
  REQUIRED_SKILL: 'Required skill',
  PREFERRED_SKILL: 'Preferred skill',
  TOOL: 'Tool',
  EXPERIENCE: 'Experience',
  EDUCATION: 'Education',
  CERTIFICATION: 'Certification',
  RESPONSIBILITY: 'Responsibility',
}

export const STATUS_TEXT = { MATCHED: 'Met', WEAK: 'Partly met', MISSING: 'Missing' }
export const PRIORITY_TEXT = { HIGH: 'Fix first', MEDIUM: 'Next', LOW: 'If time allows' }
