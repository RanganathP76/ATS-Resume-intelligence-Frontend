import api from './client.js'

const base = () => import.meta.env.VITE_API_URL || ''

// The token travels in a header, not in the address, when the page reads the report.
export const getReport = async (reference, token) => {
  const { data } = await api.get(`/api/reports/${encodeURIComponent(reference)}`, {
    headers: { 'x-report-token': token },
  })
  return data.data
}

// Downloads are plain links. The browser sends the token in the address for these.
export const downloadUrl = (reference, token, file, options = {}) => {
  const query = new URLSearchParams({ token })
  for (const [key, value] of Object.entries(options)) if (value) query.set(key, value)
  return `${base()}/api/reports/${encodeURIComponent(reference)}/${file}?${query.toString()}`
}

// ---- Plan 2: questions, answers, build, edit ----
const authed = (token) => ({ headers: { 'x-report-token': token } })
const path = (reference, rest) => `/api/reports/${encodeURIComponent(reference)}${rest}`

export const getGuided = async (reference, token) => (await api.get(path(reference, '/guided'), authed(token))).data.data

export const saveAnswers = async (reference, token, answers) =>
  (await api.put(path(reference, '/guided/answers'), { answers }, authed(token))).data.data

export const startBuild = async (reference, token, answers) =>
  (await api.post(path(reference, '/guided/build'), { answers }, authed(token))).data

export const rescoreResume = async (reference, token) =>
  (await api.post(path(reference, '/guided/rescore'), {}, authed(token))).data.data

export const saveResumeEdits = async (reference, token, content) =>
  (await api.put(path(reference, '/resume'), { content }, authed(token))).data.data
