// Words and prices for display only. The server sets the real price when the payment starts.
export const PLANS = [
  {
    code: 'PLAN_1',
    slug: 'plan-1',
    kind: 'instant',
    name: 'ATS report',
    pricePaise: 4900,
    summary: 'Find out how well your resume fits one job, and what to fix first.',
    points: [
      'Eight scores, from ATS readability to recruiter readiness',
      'Each job requirement marked as met, partly met or missing, with the line that proves it',
      'Weak sentences quoted, with a better way to write each one',
      'A fix list in priority order and a short action plan',
    ],
    cta: 'Get the report',
  },
  {
    code: 'PLAN_2',
    slug: 'plan-2',
    kind: 'instant',
    name: 'ATS report and improved resume',
    pricePaise: 14900,
    summary: 'The full report, plus your resume rewritten for the job.',
    points: [
      'Everything in the ATS report',
      'A new resume as PDF and Word, written for this job',
      'Three layouts and three colour themes to choose from',
      'It rephrases what you wrote. It never adds experience, skills or numbers you did not give',
    ],
    cta: 'Get report and resume',
  },
  {
    code: 'PLAN_3',
    slug: 'plan-3',
    kind: 'assisted',
    name: 'Human-assisted career service',
    pricePaise: 49900,
    summary: 'A person works on your job search with you.',
    points: [
      'A team member reviews your resume and the roles you want',
      '10 to 15 roles that fit you, shortlisted for you',
      'We apply only after you approve each job',
      'We contact you by phone, WhatsApp or email',
    ],
    note: 'No job or interview is guaranteed.',
    cta: 'Start with this plan',
  },
]

export const planBySlug = (slug) => PLANS.find((plan) => plan.slug === slug)
