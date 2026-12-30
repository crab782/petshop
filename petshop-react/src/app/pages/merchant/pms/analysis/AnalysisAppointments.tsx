import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function AnalysisAppointments() {
  const stats = [
    { title: '总预约数', value: 856 },
    { title: '已完成', value: 720 },
    { title: '待确认', value: 86 },
    { title: '已取消', value: 50 }
  ]

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <Card key={stat.value}>
            <CardContent className="p-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-800">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.title}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>预约趋势</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center bg-gray-50 rounded-lg">
            <p className="text-gray-500">预约趋势图表区域</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
