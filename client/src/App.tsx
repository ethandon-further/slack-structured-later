import { useEffect, useState } from 'react'

function App() {
  const [serverStatus, setServerStatus] = useState<'loading' | 'connected' | 'error'>('loading')

  useEffect(() => {
    fetch('/api/tabs')
      .then(r => r.json())
      .then(() => setServerStatus('connected'))
      .catch(() => setServerStatus('error'))
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Structured Later</h1>
        <p className="mt-2 text-gray-500">
          Server:{' '}
          <span className={serverStatus === 'connected' ? 'text-green-600' : serverStatus === 'error' ? 'text-red-600' : 'text-gray-400'}>
            {serverStatus}
          </span>
        </p>
      </div>
    </div>
  )
}

export default App
