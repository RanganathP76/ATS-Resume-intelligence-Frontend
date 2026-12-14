import api from './client.js'

// The server checks the signature and asks the payment company for the real status.
// A "success" message from the payment window alone is never trusted.
export const verifyPayment = async (payload) => {
  const { data } = await api.post('/api/payments/verify', payload)
  return data.data
}

export const reportPaymentFailure = async (payload) => {
  const { data } = await api.post('/api/payments/report-failure', payload)
  return data.data
}

// Only works while the server runs its temporary test payment. It is refused in production.
export const simulateTestPayment = async (razorpayOrderId, success = true) => {
  const { data } = await api.post('/api/payments/dev/simulate', { razorpay_order_id: razorpayOrderId, success })
  return data.data
}
