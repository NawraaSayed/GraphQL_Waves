import { useState, useEffect } from 'react'
import { decodeJWT } from './utils/jwt'
import { graphqlQuery } from './utils/graphql'
import { formatXP, formatRatio } from './utils/format'
import {
  USER_INFO_QUERY,
  XP_QUERY,
  RESULTS_QUERY,
  PROGRESS_QUERY,
  ROOT_EVENT_QUERY,
  LEVEL_QUERY,
  SKILLS_QUERY,
} from './utils/queries'
import XPOverTimeChart from './XPOverTimeChart'
import PassFailChart from './PassFailChart'
import SkillsRadarChart from './SkillsRadarChart'

function pickPublicAttrs(attrs) {
  const { Degree, qualification, country } = attrs ?? {}
  return { degree: Degree, qualification, country }
}


function groupSkillsByMax(transactions) {
  const maxByType = new Map()
  for (const t of transactions) {
    const current = maxByType.get(t.type) ?? 0
    if (t.amount > current) {
      maxByType.set(t.type, t.amount)
    }
  }
  return Array.from(maxByType, ([type, amount]) => ({
    skill: type.replace(/^skill_/, ''),
    amount,
  }))
}

const PROCESS_SKILLS = ['prog', 'algo', 'front-end', 'back-end', 'stats', 'game', 'devops', 'tcp']
const LANGUAGE_SKILLS = ['go', 'js', 'html', 'css', 'unix', 'docker', 'sql']

function resolveRootEventId(rootEvents) {
  const moduleEvent = rootEvents.find((e) => e.object?.type === 'module')
  const piscineEvent = rootEvents.find((e) => e.object?.type === 'piscine')
  return (moduleEvent ?? piscineEvent)?.id ?? null
}

function Profile() {
  const [userInfo, setUserInfo] = useState(null)
  const [xpTransactions, setXpTransactions] = useState([])
  const [xpTotal, setXpTotal] = useState(0)
  const [results, setResults] = useState([])
  const [finishedProjects, setFinishedProjects] = useState([])
  const [passCount, setPassCount] = useState(0)
  const [failCount, setFailCount] = useState(0)
  const [level, setLevel] = useState(null)
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')


  useEffect(() => {
    async function loadProfile() {
      try {
        const token = localStorage.getItem('jwt')
        const decoded = decodeJWT(token)

        const userId = Number(decoded.sub)

        const [userData, xpData, resultsData, progressData, skillsData] = await Promise.all([
          graphqlQuery(USER_INFO_QUERY),
          graphqlQuery(XP_QUERY, { userId }),
          graphqlQuery(RESULTS_QUERY, { userId }),
          graphqlQuery(PROGRESS_QUERY, { userId }),
          graphqlQuery(SKILLS_QUERY, { userId }),
        ])

        const user = userData.user[0]
        // console.log('User info:', user)
        setUserInfo({
          id: user.id,
          login: user.login,
          auditRatio: user.auditRatio,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          campus: user.campus,
          ...pickPublicAttrs(user.attrs),
        })

        const transactions = xpData.transaction
        // console.log('XP transactions:', transactions)
        setXpTransactions(transactions)
        setXpTotal(transactions.reduce((sum, t) => sum + t.amount, 0))

        setResults(resultsData.result)
        // console.log('Results:', resultsData.result)

        const finished = progressData.progress.filter((p) => p.isDone && p.grade !== null)
        // console.log('Finished projects:', finished)
        setFinishedProjects(finished)
        setPassCount(finished.filter((p) => p.grade >= 1).length)
        setFailCount(finished.filter((p) => p.grade < 1).length)

        setSkills(groupSkillsByMax(skillsData.transaction))
        // console.log('Skills:', skillsData.transaction)
        // console.log('Skills:', groupSkillsByMax(skillsData.transaction))

        const eventData = await graphqlQuery(ROOT_EVENT_QUERY, { userId, campus: user.campus })
        const eventId = resolveRootEventId(eventData.event)
        // console.log('Root event ID:', eventId)
        // console.log('Root events:', eventData.event)

        if (eventId !== null) {
          const levelData = await graphqlQuery(LEVEL_QUERY, { userId, eventId })
          setLevel(levelData.transaction[0]?.amount ?? null)
          // console.log('Level:', levelData.transaction[0]?.amount ?? null)
        } else {
          setLevel(null)
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  useEffect(() => {
    // Push a duplicate entry so there's something for the browser to pop:
    // without this, pressing Back leaves the profile page entirely and
    // popstate never fires here.
    window.history.pushState(null, '', window.location.href)

    function handlePopState() {
      localStorage.removeItem('jwt')
      window.location.href = '/'
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  if (loading) {
    return <p>Loading profile...</p>
  }

  if (error) {
    return <p style={{ color: 'red' }}>{error}</p>
  }
  // console.log('XP Transactions:', xpTransactions)
  // console.log('Finished Projects:', passCount, failCount)
  // console.log('Skills:', skills.filter((s) => PROCESS_SKILLS.includes(s.skill)))
  // console.log('Skills:', skills.filter((s) => LANGUAGE_SKILLS.includes(s.skill)))
  return (
    <div>
      <h2>{userInfo.login}</h2>
      <p>ID: {userInfo.id}</p>
      <p>Name: {userInfo.firstName} {userInfo.lastName}</p>
      <p>Email: {userInfo.email}</p>
      <p>Audit Ratio: {formatRatio(userInfo.auditRatio)}</p>
      <p>Level: {level ?? 'N/A'}</p>
      <p>Degree: {userInfo.degree ?? 'N/A'}</p>
      <p>Qualification: {userInfo.qualification ?? 'N/A'}</p>
      <p>Country: {userInfo.country ?? 'N/A'}</p>
      <p>Total XP: {formatXP(xpTotal)}</p>
      <XPOverTimeChart xpTransactions={xpTransactions} />
      <PassFailChart passCount={passCount} failCount={failCount} />
      <SkillsRadarChart
        title="Technical / Process Skills"
        skills={skills.filter((s) => PROCESS_SKILLS.includes(s.skill))}
      />
      <SkillsRadarChart
        title="Language / Tech Skills"
        skills={skills.filter((s) => LANGUAGE_SKILLS.includes(s.skill))}
      />
    </div>
  )
}

export default Profile
