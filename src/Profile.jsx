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

const ROW_ACCENTS = ['blue', 'yellow', 'purple', 'pink']

function InfoList({ title, rows }) {
  return (
    <div className="card">
      <div className="card-header">
        <h3>{title}</h3>
        <span className="card-menu">&#8943;</span>
      </div>
      {rows.map((row, i) => (
        <div key={row.label} className={`list-row row-${ROW_ACCENTS[i % ROW_ACCENTS.length]}`}>
          <span className="row-label">
            <span className="row-dot" />
            {row.label}
          </span>
          <span className="row-value">{row.value}</span>
        </div>
      ))}
    </div>
  )
}

function Profile({ onLogout }) {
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
    window.history.pushState(null, '', window.location.href)

    function handlePopState() {
      localStorage.removeItem('jwt')
      window.location.href = '/'
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  if (loading) {
    return <p className="loading-text">Loading profile...</p>
  }

  if (error) {
    return <p className="form-error">{error}</p>
  }

  const auditRatio = userInfo.auditRatio ?? 0
  const auditRatioGood = auditRatio >= 1
  const auditRatioPercent = Math.min(100, Math.max(0, (auditRatio / 2) * 100))

  return (
    <div>
      <div className="page-header">
        <h1>Welcome, {userInfo.firstName || userInfo.login}</h1>
        <button className="logout-btn" onClick={onLogout}>Log out</button>
      </div>
      <div className="dashboard-grid">
        <div className="dashboard-row">
          <InfoList
            title="Profile"
            rows={[
              { label: 'Username', value: userInfo.login },
              { label: 'ID', value: userInfo.id },
              { label: 'Name', value: `${userInfo.firstName} ${userInfo.lastName}` },
              { label: 'Email', value: userInfo.email },
            ]}
          />
          <InfoList
            title="Academic Info"
            rows={[
              { label: 'Level', value: level ?? 'N/A' },
              { label: 'Degree', value: userInfo.degree ?? 'N/A' },
              { label: 'Qualification', value: userInfo.qualification ?? 'N/A' },
              { label: 'Country', value: userInfo.country ?? 'N/A' },
            ]}
          />
        </div>
        <div className="card">
          <div className="card-header">
            <h3>XP Over Time</h3>
            <span className="card-menu">&#8943;</span>
          </div>
          <p className="stat-hero">{formatXP(xpTotal)}</p>
          <XPOverTimeChart xpTransactions={xpTransactions} />
        </div>
        <div className="dashboard-row">
          <div className="card">
            <div className="card-header">
              <h3>Pass / Fail</h3>
              <span className="card-menu">&#8943;</span>
            </div>
            <PassFailChart passCount={passCount} failCount={failCount} />
          </div>
          <div className="card">
            <div className="card-header">
              <h3>Audit Ratio</h3>
              <span className="card-menu">&#8943;</span>
            </div>
            <p className="stat-hero">{formatRatio(userInfo.auditRatio)}</p>
          </div>
        </div>
        <div className="dashboard-row">
          <div className="card">
            <div className="card-header">
              <h3>Technical / Process Skills</h3>
              <span className="card-menu">&#8943;</span>
            </div>
            <SkillsRadarChart skills={skills.filter((s) => PROCESS_SKILLS.includes(s.skill))} />
          </div>
          <div className="card">
            <div className="card-header">
              <h3>Language / Tech Skills</h3>
              <span className="card-menu">&#8943;</span>
            </div>
            <SkillsRadarChart skills={skills.filter((s) => LANGUAGE_SKILLS.includes(s.skill))} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
