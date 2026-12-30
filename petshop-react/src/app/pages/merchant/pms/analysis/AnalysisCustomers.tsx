import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function AnalysisCustomers() {
  const customerStats = [
    { title: '总客户数', value: 2580 },
    { title: '新增客户', value: 320 },
    { title: '回头客', value: 1860 },
    { title: '流失客户', value: 180 }
  ]

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {customerStats.map((stat, index) => (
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
        <CardHeader><CardTitle>客户分析</CardTitle></CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center bg-gray-50 rounded-lg">
            <p className="text-gray-500">客户分析图表区域</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
