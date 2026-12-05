import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CHART } from '../utils/colors.js'
import { Empty } from './StateViews.jsx'

const axis = { fontSize: 11, fill: '#8392a0' }
const tip = { contentStyle: { borderRadius: 10, border: '1px solid rgb(var(--line))', background: 'rgb(var(--surface))', color: 'rgb(var(--ink))', fontSize: 12 }, itemStyle: { color: 'rgb(var(--ink))' }, labelStyle: { color: 'rgb(var(--muted))' } }
const GRID = { stroke: 'currentColor', strokeOpacity: 0.13 }

export function TrendChart({ data, unit = '', color = CHART.green, domain, height = 240, name = 'Value' }) {
  const rows = (data || []).filter((d) => d.value !== null && d.value !== undefined)
  if (!rows.length) return <Empty>No valid observations in this range (cloud cover or no data).</Empty>
  const id = `g${color.replace('#', '')}`
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={rows} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={color} stopOpacity={0.3} /><stop offset="95%" stopColor={color} stopOpacity={0} /></linearGradient></defs>
        <CartesianGrid {...GRID} vertical={false} />
        <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} />
        <YAxis tick={axis} tickLine={false} axisLine={false} domain={domain || ['auto', 'auto']} />
        <Tooltip {...tip} formatter={(v) => [`${v}${unit}`, name]} />
        <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2.5} fill={`url(#${id})`} dot={{ r: 3 }} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function LineTrend(props) { return <TrendChart {...props} /> }

export function SimpleBars({ data, xKey, yKey, unit = '', color = CHART.blue, height = 240, colorBy, horizontal = false, name = 'Value' }) {
  const rows = (data || []).filter((d) => d[yKey] !== null && d[yKey] !== undefined)
  if (!rows.length) return <Empty>No data to display.</Empty>
  const Chart = BarChart
  return (
    <ResponsiveContainer width="100%" height={height}>
      <Chart data={rows} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ top: 8, right: 12, left: horizontal ? 24 : -8, bottom: 0 }}>
        <CartesianGrid {...GRID} vertical={horizontal} horizontal={!horizontal} />
        {horizontal ? <><XAxis type="number" tick={axis} axisLine={false} tickLine={false} /><YAxis type="category" dataKey={xKey} tick={axis} width={90} axisLine={false} tickLine={false} interval={0} /></>
          : <><XAxis dataKey={xKey} tick={axis} axisLine={false} tickLine={false} interval={0} angle={rows.length > 8 ? -45 : 0} textAnchor={rows.length > 8 ? 'end' : 'middle'} height={rows.length > 8 ? 70 : 30} /><YAxis tick={axis} axisLine={false} tickLine={false} /></>}
        <Tooltip {...tip} formatter={(v) => [`${v}${unit}`, name]} />
        <Bar dataKey={yKey} radius={horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]} isAnimationActive={false}>
          {rows.map((r, i) => <Cell key={i} fill={colorBy ? colorBy(r) : color} />)}
        </Bar>
      </Chart>
    </ResponsiveContainer>
  )
}

export function Donut({ data, height = 230 }) {
  const rows = (data || []).filter((d) => d.value > 0)
  if (!rows.length) return <Empty>No data to display.</Empty>
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie data={rows} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="85%" paddingAngle={2} isAnimationActive={false}>
          {rows.map((r, i) => <Cell key={i} fill={r.color} />)}
        </Pie>
        <Tooltip {...tip} formatter={(v, n) => [`${v} districts`, n]} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function MultiLine({ data, lines, height = 240 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
        <CartesianGrid {...GRID} vertical={false} />
        <XAxis dataKey="label" tick={axis} axisLine={false} tickLine={false} />
        <YAxis tick={axis} axisLine={false} tickLine={false} />
        <Tooltip {...tip} /><Legend wrapperStyle={{ fontSize: 12 }} />
        {lines.map((l) => <Line key={l.key} type="monotone" dataKey={l.key} name={l.name} stroke={l.color} strokeWidth={2.5} dot={{ r: 3 }} isAnimationActive={false} connectNulls />)}
      </LineChart>
    </ResponsiveContainer>
  )
}
