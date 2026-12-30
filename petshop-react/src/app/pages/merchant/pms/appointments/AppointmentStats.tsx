import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function AppointmentStats() {
  const stats = [
    { title: '今日预约', value: 45, change: '+12%' },
    { title: '本周预约', value: 280, change: '+8%' },
    { title: '本月预约', value: 1200, change: '+15%' },
    { title: '取消率', value: '5.2%', change: '-1.2%' }
  ]

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <Card key={stat.value}>
            <CardContent className="p-4">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-2xl font-bold text-gray-800">{stat.value}</div>
                  <div className="text-sm text-gray-500">{stat.title}</div>
                </div>
                <Badge variant={stat.change.startsWith('+') ? 'default' : 'secondary'}>{stat.change}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>预约统计</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center bg-gray-50 rounded-lg">
            <p className="text-gray-500">预约统计图表区域</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
