import { useState } from 'react'
import Login from './Login'
import Profile from './Profile'

function App() {
  const [jwt, setJwt] = useState(() => localStorage.getItem('jwt'))

  function handleLogout() {
    localStorage.removeItem('jwt')
    setJwt(null)
  }

  return (
    <div className="app">
      {jwt ? (
        <Profile onLogout={handleLogout} />
      ) : (
        <div className="login-page">
          <h1>GraphQL Waves</h1>
          <div className="card login-card">
            <Login onLogin={setJwt} />
          </div>
        </div>
      )}
    </div>
  )
}

export default App