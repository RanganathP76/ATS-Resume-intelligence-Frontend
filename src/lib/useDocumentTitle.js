import { useEffect } from 'react'
import { BRAND } from '../config/brand.js'

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${BRAND.name}` : BRAND.name
  }, [title])
}
