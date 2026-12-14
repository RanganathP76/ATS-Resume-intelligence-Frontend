import api from './client.js'

const bearer = (token) => ({ headers: { Authorization: `Bearer ${token}` } })

// Plan 3, before paying: the server checks the Google sign-in. No account is created yet.
export const googleSignIn = async (idToken) => {
  const { data } = await api.post('/api/auth/google', { idToken })
  return data.data
}

export const createPremiumSession = async (formData, authToken) => {
  const { data } = await api.post('/api/checkout/premium-sessions', formData, bearer(authToken))
  return data.data
}

// Returning Plan 3 customers.
export const customerLogin = async (idToken) => {
  const { data } = await api.post('/api/customer/login', { idToken })
  return data.data
}

export const getMyCases = async (token) => {
  const { data } = await api.get('/api/customer/cases', bearer(token))
  return data.data
}

export const decideJob = async (token, jobId, decision) => {
  const { data } = await api.post(`/api/customer/jobs/${jobId}/decision`, { decision }, bearer(token))
  return data.data.job
}

export const requestDeletion = async (token) => {
  const { data } = await api.post('/api/customer/deletion-request', null, bearer(token))
  return data.data
}
