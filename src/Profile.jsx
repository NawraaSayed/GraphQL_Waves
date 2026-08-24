import { useState, useEffect } from 'react'
import { decodeJWT } from './utils/jwt'
import { graphqlQuery } from './utils/graphql'
import { USER_INFO_QUERY, XP_QUERY, RESULTS_QUERY } from './utils/queries'

function Profile() {
  const [userInfo, setUserInfo] = useState(null)
  const [xpTransactions, setXpTransactions] = useState([])
  const [xpTotal, setXpTotal] = useState(0)
  const [results, setResults] = useState([])
  const [passCount, setPassCount] = useState(0)
  const [failCount, setFailCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadProfile() {
      try {
        const token = localStorage.getItem('jwt')
        const decoded = decodeJWT(token)
        const userId = Number(decoded.sub)

        const [userData, xpData, resultsData] = await Promise.all([
          graphqlQuery(USER_INFO_QUERY),
          graphqlQuery(XP_QUERY, { userId, type: 'xp' }),
          graphqlQuery(RESULTS_QUERY, { userId }),
        ])

        setUserInfo(userData.user[0])

        const transactions = xpData.transaction
        setXpTransactions(transactions)
        setXpTotal(transactions.reduce((sum, t) => sum + t.amount, 0))

        const resultList = resultsData.result
        setResults(resultList)
        setPassCount(resultList.filter((r) => r.grade >= 1).length)
        setFailCount(resultList.filter((r) => r.grade < 1).length)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  if (loading) {
    return <p>Loading profile...</p>
  }

  if (error) {
    return <p style={{ color: 'red' }}>{error}</p>
  }

  return (
    <div>
      <h2>{userInfo.login}</h2>
      <p>ID: {userInfo.id}</p>
      <p>Audit Ratio: {userInfo.auditRatio}</p>
      <p>Total XP: {xpTotal.toLocaleString()}</p>
      <p>
        Pass: {passCount} / Fail: {failCount}
      </p>
    </div>
  )
}

export default Profile
