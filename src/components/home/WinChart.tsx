'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

const PLAYER_COLORS: Record<string, string> = {
  김요한: '#3b82f6',
  조승희: '#22c55e',
  백선미: '#f97316',
  조혜진: '#a855f7',
  조율:  '#ec4899',
}

const FALLBACK_COLORS = ['#3b82f6', '#22c55e', '#f97316', '#a855f7', '#ec4899']

export interface DayWinData {
  date: string
  [playerName: string]: number | string
}

interface WinChartProps {
  data: DayWinData[]
  players: string[]
}

export function WinChart({ data, players }: WinChartProps) {
  if (data.length === 0) return null

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-xl font-bold text-gray-800">날짜별 승리 현황</h2>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart
          data={data}
          margin={{ top: 8, right: 16, left: -16, bottom: 4 }}
        >
          <XAxis
            dataKey="date"
            tick={{ fontSize: 13, fill: '#6b7280' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 12, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
            width={20}
          />
          <Tooltip
            cursor={{ stroke: 'rgba(0,0,0,0.08)' }}
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              fontSize: 13,
            }}
            formatter={(value, name) =>
              (value as number) > 0 ? [`${value}승`, name as string] : null
            }
          />
          <Legend
            iconType="circle"
            iconSize={10}
            wrapperStyle={{ fontSize: 13, paddingTop: 8 }}
          />
          {players.map((name, i) => {
            const color = PLAYER_COLORS[name] ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length]
            return (
              <Line
                key={name}
                type="monotone"
                dataKey={name}
                name={name}
                stroke={color}
                strokeWidth={2.5}
                dot={{ r: 5, fill: color, strokeWidth: 0 }}
                activeDot={{ r: 7 }}
                connectNulls
              />
            )
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
