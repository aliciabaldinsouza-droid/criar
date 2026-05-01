import '../styles/globals.css'
import '../styles/design-tokens.css'
import { useEffect } from 'react'
import { LanguageProvider } from '../components/LanguageProvider'

export default function App({ Component, pageProps }) {
  useEffect(() => {}, [])
  return (
    <LanguageProvider>
      <Component {...pageProps} />
    </LanguageProvider>
  )
}
