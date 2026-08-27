const SIZE = 200
const CENTER = SIZE / 2
const OUTER_RADIUS = 80
const INNER_RADIUS = 50
const PASS_COLOR = 'var(--accent-blue-deep)'
const FAIL_COLOR = 'var(--accent-pink-deep)'
const EMPTY_COLOR = '#d1d5db'

function angleToPoint(angleDeg, radius, cx, cy) {
  const rad = (angleDeg - 90) * (Math.PI / 180)
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  }
}


function describeSegment(startAngle, endAngle) {
  const outerStart = angleToPoint(startAngle, OUTER_RADIUS, CENTER, CENTER)
  const outerEnd = angleToPoint(endAngle, OUTER_RADIUS, CENTER, CENTER)
  const innerStart = angleToPoint(startAngle, INNER_RADIUS, CENTER, CENTER)
  const innerEnd = angleToPoint(endAngle, INNER_RADIUS, CENTER, CENTER)

  const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0

  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${OUTER_RADIUS} ${OUTER_RADIUS} 0 ${largeArcFlag} 1 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${INNER_RADIUS} ${INNER_RADIUS} 0 ${largeArcFlag} 0 ${innerStart.x} ${innerStart.y}`,
    'Z',
  ].join(' ')
}

function PassFailChart({ passCount, failCount }) {
  const total = passCount + failCount

  if (total === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          <path d={describeSegment(0, 359.99)} fill={EMPTY_COLOR} />
        </svg>
        <p>No graded projects yet</p>
      </div>
    )
  }

  const passAngle = (passCount / total) * 360
  const passPercent = Math.round((passCount / total) * 100)

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        {passCount > 0 && (
          <path d={describeSegment(0, passAngle)} fill={PASS_COLOR} stroke="white" strokeWidth="2" />
        )}
        {failCount > 0 && (
          <path d={describeSegment(passAngle, 360)} fill={FAIL_COLOR} stroke="white" strokeWidth="2" />
        )}
        <text
          x={CENTER}
          y={CENTER}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="24"
          fontWeight="bold"
        >
          {passPercent}%
        </text>
      </svg>
      <div>
        <p style={{ color: PASS_COLOR }}>&#9632; Pass: {passCount}</p>
        <p style={{ color: FAIL_COLOR }}>&#9632; Fail: {failCount}</p>
      </div>
    </div>
  )
}

export default PassFailChart
