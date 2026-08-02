import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ClerkProvider } from '@clerk/clerk-react'
import './index.css'
import App from './App.jsx'

const envPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
const isPlaceholderKey = typeof envPublishableKey === 'string' && envPublishableKey.includes('your_clerk_key_here')
const clerkPublishableKey = (!envPublishableKey || isPlaceholderKey)
  ? "pk_test_dHJ1c3RpbmctYWlyZWRhbGUtNjguY2xlcmsuYWNjb3VudHMuZGV2JA"
  : envPublishableKey
const authRedirectUrl = '/'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClerkProvider
      publishableKey={clerkPublishableKey}
      signInForceRedirectUrl={authRedirectUrl}
      signUpForceRedirectUrl={authRedirectUrl}
      signInFallbackRedirectUrl={authRedirectUrl}
      signUpFallbackRedirectUrl={authRedirectUrl}
      afterSignOutUrl={authRedirectUrl}
    >
      <App className="min-h-screen bg-slate-900 text-white" />
    </ClerkProvider>
  </StrictMode>,
)
