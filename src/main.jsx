import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { AppointmentProvider } from './context/AppointmentContext'
import { ToastContainer } from './components/ui/Toast'
import './styles/index.css'
import App from './App.jsx'

// Keep router paths in sync with Vite's `base` (e.g. '/aidocare-app/' on GitHub Pages, '/' elsewhere).
const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={routerBasename}>
      <AuthProvider>
        <AppointmentProvider>
          <App />
          <ToastContainer />
        </AppointmentProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)