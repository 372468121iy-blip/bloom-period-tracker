import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { differenceInDays, parseISO } from 'date-fns'

export default function CycleLengthChart({ cycles }) {
  if (!cycles || cycles.length < 2) {
    return (
      <div className="flex items-center justify-center h-28 text-gray-400 text-sm">
        Log 2+ cycles to see chart
      </div>
    )
  }

  const sorted = [...cycles].sort((a, b) => a.start_date.localeCompare(b.start_date))
  const data = []
  for (let i = 1; i < sorted.length; i++) {
    const len = differenceInDays(parseISO(sorted[i].start_date), parseISO(sorted[i - 1].start_date))
    if (len > 0 && len < 90) {
      data.push({ name: `Cycle ${i}`, days: len })
    }
  }

  const avg = Math.round(data.reduce((s, d) => s + d.days, 0) / data.length)

  return (
    <div>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fce7f3" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#f9a8d4' }} />
          <YAxis tick={{ fontSize: 11, fill: '#f9a8d4' }} domain={[20, 36]} />
          <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#fbcfe8' }} />
          <ReferenceLine y={avg} stroke="#ec4899" strokeDasharray="4 2" label={{ value: `Avg ${avg}d`, fill: '#ec4899', fontSize: 11 }} />
          <Bar dataKey="days" fill="#f472b6" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
