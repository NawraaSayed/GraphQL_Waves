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
      <h1>School Profile</h1>
      {jwt ? (
        <div>
          <Profile />
          <button onClick={handleLogout}>Log out</button>
        </div>
      ) : (
        <Login onLogin={setJwt} />
      )}
    </div>
  )
}

export default App