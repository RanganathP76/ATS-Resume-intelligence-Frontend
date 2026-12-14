const SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js'
let loading = null

export const loadRazorpay = () => {
  if (window.Razorpay) return Promise.resolve(window.Razorpay)
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = SCRIPT_URL
      script.async = true
      script.onload = () => resolve(window.Razorpay)
      script.onerror = () => {
        loading = null
        reject(new Error('The payment window could not load. Check your connection and try again.'))
      }
      document.body.appendChild(script)
    })
  }
  return loading
}

// Opens the payment window. Resolves with the payment fields on success, rejects on failure or when the person closes it.
export const openRazorpay = async ({ pay, email, planName }) => {
  const Razorpay = await loadRazorpay()
  return new Promise((resolve, reject) => {
    const checkout = new Razorpay({
      key: pay.keyId,
      order_id: pay.razorpayOrderId,
      amount: pay.amount,
      currency: pay.currency,
      name: 'ATS Resume Intelligence',
      description: planName,
      prefill: email ? { email } : undefined,
      theme: { color: '#0F1F3D' },
      handler: (response) => resolve(response),
      modal: {
        ondismiss: () => {
          const error = new Error('Payment was not completed.')
          error.dismissed = true
          reject(error)
        },
      },
    })
    checkout.on('payment.failed', (event) => {
      const error = new Error(event?.error?.description || 'The payment failed.')
      error.failure = {
        razorpay_order_id: event?.error?.metadata?.order_id || pay.razorpayOrderId,
        razorpay_payment_id: event?.error?.metadata?.payment_id,
      }
      reject(error)
    })
    checkout.open()
  })
}
