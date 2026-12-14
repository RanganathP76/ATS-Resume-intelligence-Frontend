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
