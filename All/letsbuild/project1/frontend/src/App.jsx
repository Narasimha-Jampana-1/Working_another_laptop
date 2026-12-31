import { useState } from 'react'
import Login from './components/login.jsx'
import Dashboard from './components/Dashboard.jsx'
import './App.css'

function App() {
  const [user, setUser] = useState(null)

  const handleLogin = (credentials) => {
    setUser(credentials)
  }

  const handleLogout = () => {
    setUser(null)
  }

  return (
    <main className={user ? 'app-container app-container--dashboard' : 'app-container'}>
      {user ? (
        <Dashboard user={user} onLogout={handleLogout} />
      ) : (
        <Login onLogin={handleLogin} />
      )}
    </main>
  )
}

export default App
