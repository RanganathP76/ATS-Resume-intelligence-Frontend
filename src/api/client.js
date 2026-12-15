import axios from 'axios'

// One error shape for the whole app: an ApiError with a message that is safe to show.
export class ApiError extends Error {
  constructor(message, { status = 0, requestId = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.requestId = requestId
  }
}

let supportEmail = ''

// The settings provider calls this once it knows the support email, so error messages can mention it.
export const setSupportEmail = (email) => {
  supportEmail = email || ''
}

const helpText = () => (supportEmail ? ` If it keeps happening, write to ${supportEmail}.` : '')

const toApiError = (error) => {
  if (error.response) {
    const body = error.response.data
    const message =
      body && typeof body.message === 'string' ? body.message : 'Something went wrong on our side. Please try again.'
    return new ApiError(message, { status: error.response.status, requestId: body?.requestId || null })
  }
  if (error.code === 'ECONNABORTED') {
    return new ApiError(`This is taking longer than expected. Please try again.${helpText()}`)
  }
  return new ApiError(`We could not reach the server. Check your connection and try again.${helpText()}`)
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 90000,
})

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(toApiError(error)),
)

export default api
