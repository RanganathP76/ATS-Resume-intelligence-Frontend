// Small, short-lived values kept for this browser tab only. Every read and write is guarded,
// because storage can be blocked, and the page must still work without it.
const read = (key) => {
  try {
    const raw = window.sessionStorage.getItem(key)
    if (!raw) return null
    const value = JSON.parse(raw)
    if (value.expiresAt && value.expiresAt < Date.now()) {
      window.sessionStorage.removeItem(key)
      return null
    }
    return value
  } catch {
    return null
  }
}

const write = (key, value) => {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage is blocked: carry on without it */
  }
}

const clear = (key) => {
  try {
    window.sessionStorage.removeItem(key)
  } catch {
    /* nothing to clear */
  }
}

export const CHECKOUT_PASS = 'ats.checkoutPass'
export const CUSTOMER_PASS = 'ats.customerPass'
export const passStore = { read, write, clear }
