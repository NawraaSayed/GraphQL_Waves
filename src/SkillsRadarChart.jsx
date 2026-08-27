const SIZE = 320
const CENTER = SIZE / 2
const MAX_RADIUS = 110
const RING_FRACTIONS = [1 / 3, 2 / 3, 1] // reference gridlines at 33% / 66% / 100%
const GRID_COLOR = '#d1d5db'
const AXIS_COLOR = '#9ca3af'
const FILL_COLOR = 'var(--accent-purple-deep)'
const STROKE_COLOR = 'var(--accent-purple-deep)'
const EMPTY_COLOR = '#d1d5db'
const LABEL_GAP = 18


function angleToPoint(angleDeg, radius, cx, cy) {
  const rad = (angleDeg - 90) * (Math.PI / 180)
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  }
}


function toPolygonPoints(points) {
  return points.map((p) => `${p.x},${p.y}`).join(' ')
}

function SkillsRadarChart({ skills, title }) {
  if (!skills || skills.length === 0) {
    return (
      <div>
        {title && <h3>{title}</h3>}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
            <circle cx={CENTER} cy={CENTER} r={MAX_RADIUS} fill={EMPTY_COLOR} opacity="0.3" />
          </svg>
          <p>No skills data yet.</p>
        </div>
      </div>
    )
  }

  const axisStep = 360 / skills.length
  const angles = skills.map((_, i) => i * axisStep)

  const rings = RING_FRACTIONS.map((fraction) =>
    toPolygonPoints(angles.map((angle) => angleToPoint(angle, MAX_RADIUS * fraction, CENTER, CENTER)))
  )

  const axisPoints = angles.map((angle) => angleToPoint(angle, MAX_RADIUS, CENTER, CENTER))

  const dataPoints = skills.map((s, i) => angleToPoint(angles[i], (s.amount / 100) * MAX_RADIUS, CENTER, CENTER))

  const labelPoints = angles.map((angle) => angleToPoint(angle, MAX_RADIUS + LABEL_GAP, CENTER, CENTER))

  return (
    <div>
      {title && <h3>{title}</h3>}
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        {rings.map((ring, i) => (
          <polygon key={i} points={ring} fill="none" stroke={GRID_COLOR} strokeWidth="1" />
        ))}

        {axisPoints.map((point, i) => (
          <line key={i} x1={CENTER} y1={CENTER} x2={point.x} y2={point.y} stroke={AXIS_COLOR} strokeWidth="1" />
        ))}

        <polygon
          points={toPolygonPoints(dataPoints)}
          fill={FILL_COLOR}
          fillOpacity="0.4"
          stroke={STROKE_COLOR}
          strokeWidth="2"
        />

        {skills.map((s, i) => (
          <text
            key={s.skill}
            x={labelPoints[i].x}
            y={labelPoints[i].y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="11"
          >
            {s.skill}
          </text>
        ))}
      </svg>
    </div>
  )
}

export default SkillsRadarChart
