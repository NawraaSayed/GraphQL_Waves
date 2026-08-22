import { useState } from 'react'
import Login from './Login'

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
          <p>Logged in! (Profile component goes here)</p>
          <button onClick={handleLogout}>Log out</button>
        </div>
      ) : (
        <Login onLogin={setJwt} />
      )}
    </div>
  )
}

export default App