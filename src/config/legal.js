// The facts the legal pages quote. Fill the VITE_ values in .env before launch.
// The numbers below match what the backend really does. Change them only if the backend changes too.
const env = import.meta.env

export const LEGAL = {
  businessName: env.VITE_BUSINESS_NAME || '[Business name]',
  businessAddress: env.VITE_BUSINESS_ADDRESS || '[Registered business address]',
  governingCity: env.VITE_GOVERNING_CITY || '[City]',
  grievanceName: env.VITE_GRIEVANCE_NAME || '[Grievance officer name]',
  supportEmail: env.VITE_SUPPORT_EMAIL || '[Support email]',
  // Set VITE_LEGAL_REVIEWED=true only after a qualified person has reviewed all three pages.
  reviewed: env.VITE_LEGAL_REVIEWED === 'true',
  updated: '15 December 2026',

  reportKeptDays: 30, // report and improved resume are deleted after this
  checkoutKeptHours: 72, // unfinished checkouts are deleted after this

  // Business decisions. Confirm these before launch.
  refundRequestDays: 7,
  refundProcessingDays: '5 to 7 working days',
  premiumContactWithinWorkingDays: 3,
}
