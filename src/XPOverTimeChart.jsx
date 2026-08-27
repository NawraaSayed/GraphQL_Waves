const WIDTH = 800
const HEIGHT = 400
const MARGIN = { top: 20, right: 20, bottom: 40, left: 70 }
const CHART_WIDTH = WIDTH - MARGIN.left - MARGIN.right
const CHART_HEIGHT = HEIGHT - MARGIN.top - MARGIN.bottom
const LINE_COLOR = 'var(--accent-purple-deep)'
const TICK_COUNT = 4

function XPOverTimeChart({ xpTransactions }) {
  if (!xpTransactions || xpTransactions.length === 0) {
    return <p>No XP data yet.</p>
  }

  const sorted = [...xpTransactions].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  )

  const points = sorted.reduce((acc, tx) => {
    const previousTotal = acc.length > 0 ? acc[acc.length - 1].xp : 0
    return [...acc, { time: new Date(tx.createdAt).getTime(), xp: previousTotal + tx.amount }]
  }, [])

  const minTime = points[0].time
  const maxTime = points[points.length - 1].time
  const timeRange = maxTime - minTime

  const maxXP = points[points.length - 1].xp + 10000
  const minXP = 0
  const xpRange = maxXP - minXP

  function toX(time, index) {
    if (timeRange === 0) {
      return points.length === 1 ? CHART_WIDTH / 2 : (index / (points.length - 1)) * CHART_WIDTH
    }
    return ((time - minTime) / timeRange) * CHART_WIDTH
  }

  function toY(xp) {
    return CHART_HEIGHT - ((xp - minXP) / xpRange) * CHART_HEIGHT
  }

  const coords = points.map((p, i) => ({
    x: MARGIN.left + toX(p.time, i),
    y: MARGIN.top + toY(p.xp),
  }))

  const polylinePoints = coords.map((c) => `${c.x},${c.y}`).join(' ')

  const yTicks = Array.from({ length: TICK_COUNT + 1 }, (_, i) => (maxXP / TICK_COUNT) * i)

  const startDate = new Date(minTime).toLocaleDateString()
  // console.log('maxTime:', maxTime)
  // console.log('maxtime:', new Date(maxTime).toLocaleDateString())
  // console.log('minTime:', minTime)
  // console.log('mintime:', new Date(minTime).toLocaleDateString())
  const endDate = new Date(maxTime).toLocaleDateString()

  return (
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      {/* Y-axis ticks and grid lines */}
      {yTicks.map((tick) => {
        const y = MARGIN.top + toY(tick)
        return (
          <g key={tick}>
            <line
              x1={MARGIN.left}
              y1={y}
              x2={MARGIN.left + CHART_WIDTH}
              y2={y}
              stroke="#e0e0e0"
              strokeWidth="1"
            />
            <text x={MARGIN.left - 10} y={y} textAnchor="end" dominantBaseline="middle" fontSize="11">
              {Math.round(tick).toLocaleString()}
            </text>
          </g>
        )
      })}

      {/* Axes */}
      <line
        x1={MARGIN.left}
        y1={MARGIN.top + CHART_HEIGHT}
        x2={MARGIN.left + CHART_WIDTH}
        y2={MARGIN.top + CHART_HEIGHT}
        stroke="black"
        strokeWidth="1.5"
      />
      <line
        x1={MARGIN.left}
        y1={MARGIN.top}
        x2={MARGIN.left}
        y2={MARGIN.top + CHART_HEIGHT}
        stroke="black"
        strokeWidth="1.5"
      />

      {/* Axis labels */}
      <text x={MARGIN.left + CHART_WIDTH / 2} y={HEIGHT - 5} textAnchor="middle" fontSize="12">
        Time ({startDate} - {endDate})
      </text>
      <text
        x={15}
        y={MARGIN.top + CHART_HEIGHT / 2}
        textAnchor="middle"
        fontSize="12"
        transform={`rotate(-90, 15, ${MARGIN.top + CHART_HEIGHT / 2})`}
      >
        XP
      </text>

      {/* The XP growth line */}
      <polyline points={polylinePoints} fill="none" stroke={LINE_COLOR} strokeWidth="2.5" />

      {/* A dot at each transaction so individual points are readable */}
      {coords.map((c, i) => (
        <circle key={i} cx={c.x} cy={c.y} r="3.5" fill={LINE_COLOR} />
      ))}
    </svg>
  )
}

export default XPOverTimeChart
