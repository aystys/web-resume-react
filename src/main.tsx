import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './app/App'
import ErrorBoundary from './app/ErrorBoundary'
import './core/styles/global.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
})

window.addEventListener('unhandledrejection', (event) => {
  event.preventDefault()
  console.error('Unhandled Rejection:', event.reason)
})

window.addEventListener('error', (event) => {
  console.error('Global Error:', event.error)
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </QueryClientProvider>
  </React.StrictMode>,
)