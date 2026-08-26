export function formatXP(bytes) {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes)) return '0 B'
  if (bytes < 1000) return `${bytes} B`
  if (bytes < 1_000_000) return `${(bytes / 1000).toFixed(2)} kB`
  return `${(bytes / 1_000_000).toFixed(2)} MB`
}

export function formatRatio(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '0.0'
  return value.toFixed(1)
}
