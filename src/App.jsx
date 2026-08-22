import { useState } from 'react'
import Login from './Login'
import './App.css'

function App() {
  const [jwt, setJwt] = useState(null)

  return (
    <div className="app">
      <h1>School Profile</h1>
      {jwt ? (
        <p>Logged in! (Profile component goes here)</p>
      ) : (
        <Login onLogin={setJwt} />
      )}
    </div>
  )
}

export default App