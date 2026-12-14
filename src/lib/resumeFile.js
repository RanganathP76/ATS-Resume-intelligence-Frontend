export const MAX_RESUME_BYTES = 5 * 1024 * 1024
const ALLOWED = ['.pdf', '.docx', '.txt', '.jpg', '.jpeg', '.png']

export const formatSize = (bytes) =>
  bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`

// A first check in the browser, so a wrong file fails at once. The server checks the real contents again.
export const checkResumeFile = (file) => {
  if (!file) return 'Choose your resume file.'
  const name = file.name.toLowerCase()
  if (!ALLOWED.some((ext) => name.endsWith(ext))) return 'Please upload a PDF, DOCX, TXT, JPG or PNG file.'
  if (file.size > MAX_RESUME_BYTES) return `This file is ${formatSize(file.size)}. The limit is 5 MB.`
  if (file.size === 0) return 'This file is empty.'
  return null
}
