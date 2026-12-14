const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

// 4900 (paise) -> "₹49"
export const formatRupees = (paise) => rupees.format(paise / 100)
