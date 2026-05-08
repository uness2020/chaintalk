import { useCallback } from 'react'
import api from '../utils/api.js'
import { useLang } from '../context/LangContext.jsx'

export function useDocuments() {
  const { lang } = useLang()

  /**
   * Generate a PDF document via the backend.
   * Falls back to opening the HTML version if backend is unavailable.
   */
  const generatePDF = useCallback(async ({ type, transactionId, quoteId, data = {} }) => {
    try {
      const res = await api.post('/documents/generate', {
        type, transactionId, quoteId, lang, data,
      }, { responseType: 'blob' })

      const contentType = res.headers['content-type'] || ''
      const blob = new Blob([res.data], {
        type: contentType.includes('pdf') ? 'application/pdf' : 'text/html',
      })
      const url = URL.createObjectURL(blob)
      window.open(url, '_blank')
      setTimeout(() => URL.revokeObjectURL(url), 10000)
      return true
    } catch (err) {
      console.warn('Backend PDF generation unavailable, using client fallback:', err.message)
      return false
    }
  }, [lang])

  /**
   * Download a document as a text file (client-side fallback).
   */
  const downloadText = useCallback((content, filename) => {
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  return { generatePDF, downloadText }
}
