import api from './client.js'

// Step 1: send the resume and job details. The server checks the file and keeps it only until the report is made.
export const createSession = async (formData) => {
  const { data } = await api.post('/api/checkout/sessions', formData)
  return data.data
}

// Step 2: ask the server to open a payment. The price is set on the server, never here.
export const startPayment = async (sessionId, authToken) => {
  // Plan 3 also sends the Google sign-in pass. Plans 1 and 2 send nothing extra.
  const config = authToken ? { headers: { Authorization: `Bearer ${authToken}` } } : undefined
  const { data } = await api.post(`/api/checkout/sessions/${sessionId}/pay`, null, config)
  return data.data
}

export const getSessionStatus = async (sessionId) => {
  const { data } = await api.get(`/api/checkout/sessions/${sessionId}/status`)
  return data.data
}
