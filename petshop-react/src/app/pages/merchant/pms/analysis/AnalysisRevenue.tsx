import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function AnalysisRevenue() {
  const revenueData = [
    { month: '1 月', revenue: 85000 },
    { month: '2 月', revenue: 92000 },
    { month: '3 月', revenue: 78000 },
    { month: '4 月', revenue: 105000 }
  ]

  return (
    <div className="p-6">
      <Card>
        <CardHeader><CardTitle>收入分析</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center"><div className="text-2xl font-bold text-green-600">¥360,000</div><div className="text-sm text-gray-500">总收入</div></div>
            <div className="text-center"><div className="text-2xl font-bold text-blue-600">¥90,000</div><div className="text-sm text-gray-500">月均收入</div></div>
            <div className="text-center"><div className="text-2xl font-bold text-yellow-600">¥105,000</div><div className="text-sm text-gray-500">最高月收入</div></div>
            <div className="text-center"><div className="text-2xl font-bold text-purple-600">+8%</div><div className="text-sm text-gray-500">增长率</div></div>
          </div>
          <div className="h-[300px] flex items-center justify-center bg-gray-50 rounded-lg">
            <p className="text-gray-500">收入趋势图表区域</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
