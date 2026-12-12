import { useState, useCallback } from 'react'

interface DataRangeProps {
  begin?: string
  end?: string
  readonly?: boolean
  onChange?: (type: 'begin' | 'end', value: string) => void
}

const parse = (str: string) => {
  if (!str) return null
  const parts = str.split('.')
  if (parts.length !== 2) return null
  const y = +parts[0]
  const m = +parts[1]
  if (isNaN(y) || isNaN(m) || y < 1900 || y > 2100 || m < 1 || m > 12) return null
  return { year: y, month: m }
}

const format = (y: number, m: number) => `${y}.${String(m).padStart(2, '0')}`

const DataRange = ({ begin = '', end = '', readonly = false, onChange }: DataRangeProps) => {
  const b = parse(begin)
  const e = parse(end)
  const [bYear, setBYear] = useState(b ? String(b.year) : '')
  const [bMonth, setBMonth] = useState(b ? String(b.month).padStart(2, '0') : '')
  const [eYear, setEYear] = useState(e ? String(e.year) : '')
  const [eMonth, setEMonth] = useState(e ? String(e.month).padStart(2, '0') : '')

  const filter = (val: string, max: number) => val.replace(/\D/g, '').slice(0, max)

  const handleBlur = useCallback(
    (type: 'begin' | 'end') => {
      if (readonly || !onChange) return
      const year = type === 'begin' ? bYear : eYear
      const month = type === 'begin' ? bMonth : eMonth
      if (!year && !month) {
        onChange(type, '')
        return
      }
      const y = +year
      const m = +month
      if (isNaN(y) || isNaN(m) || y < 1900 || y > 2100 || m < 1 || m > 12) return
      onChange(type, format(y, m))
    },
    [readonly, onChange, bYear, bMonth, eYear, eMonth]
  )

  return (
    <span className="year-month-range" style={{ display: 'inline-flex', alignItems: 'center' }}>
      <span className="group" style={{ display: 'inline-flex', alignItems: 'center' }}>
        <input
          type="text"
          value={bYear}
          onChange={(e) => setBYear(filter(e.target.value, 4))}
          onBlur={() => handleBlur('begin')}
          maxLength={4}
          readOnly={readonly}
          placeholder="2022"
          style={{ width: '4ch', border: 'none', background: 'transparent', textAlign: 'center', outline: 'none' }}
        />
        <span style={{ margin: '0 1px', userSelect: 'none' }}>.</span>
        <input
          type="text"
          value={bMonth}
          onChange={(e) => setBMonth(filter(e.target.value, 2))}
          onBlur={() => handleBlur('begin')}
          maxLength={2}
          readOnly={readonly}
          placeholder="09"
          style={{ width: '2ch', border: 'none', background: 'transparent', textAlign: 'center', outline: 'none' }}
        />
      </span>
      <span style={{ margin: '0 4px', userSelect: 'none' }}> - </span>
      <span className="group" style={{ display: 'inline-flex', alignItems: 'center' }}>
        <input
          type="text"
          value={eYear}
          onChange={(e) => setEYear(filter(e.target.value, 4))}
          onBlur={() => handleBlur('end')}
          maxLength={4}
          readOnly={readonly}
          placeholder="2023"
          style={{ width: '4ch', border: 'none', background: 'transparent', textAlign: 'center', outline: 'none' }}
        />
        <span style={{ margin: '0 1px', userSelect: 'none' }}>.</span>
        <input
          type="text"
          value={eMonth}
          onChange={(e) => setEMonth(filter(e.target.value, 2))}
          onBlur={() => handleBlur('end')}
          maxLength={2}
          readOnly={readonly}
          placeholder="07"
          style={{ width: '2ch', border: 'none', background: 'transparent', textAlign: 'center', outline: 'none' }}
        />
      </span>
    </span>
  )
}

export default DataRange