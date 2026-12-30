import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function AnalysisPerformance() {
  const stats = [
    { title: '总服务次数', value: 1280, trend: '+12%' },
    { title: '总收入', value: '¥128,000', trend: '+8%' },
    { title: '平均评分', value: 4.8, trend: '+0.2' },
    { title: '客户满意度', value: '96%', trend: '+2%' }
  ]

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <Card key={stat.value}>
            <CardContent className="p-4">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-2xl font-bold text-gray-800">{stat.value}</div>
                  <div className="text-sm text-gray-500">{stat.title}</div>
                </div>
                <Badge variant="default">{stat.trend}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>绩效趋势</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center bg-gray-50 rounded-lg">
            <p className="text-gray-500">图表区域 (可使用 Recharts 或 ECharts)</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
