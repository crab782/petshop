import React, { useState, useEffect } from 'react'
import { TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface PopularityData {
  serviceName: string
  views: number
  bookings: number
  conversionRate: number
  trend: 'up' | 'down' | 'stable'
}

export default function AnalysisPopularity() {
  const [data, setData] = useState<PopularityData[]>([])

  useEffect(() => {
    const mockData: PopularityData[] = [
      { serviceName: '宠物美容', views: 1200, bookings: 180, conversionRate: 15, trend: 'up' },
      { serviceName: '宠物洗澡', views: 980, bookings: 150, conversionRate: 15.3, trend: 'stable' },
      { serviceName: '宠物医疗', views: 750, bookings: 90, conversionRate: 12, trend: 'down' }
    ]
    setData(mockData)
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6" />
            <CardTitle>服务人气分析</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.map((item, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-semibold text-lg">{item.serviceName}</h3>
                  <Badge variant={item.trend === 'up' ? 'default' : item.trend === 'down' ? 'destructive' : 'secondary'}>
                    {item.trend === 'up' ? '↑ 上升' : item.trend === 'down' ? '↓ 下降' : '→ 稳定'}
                  </Badge>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-800">{item.views}</div>
                    <div className="text-sm text-gray-500">浏览量</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{item.bookings}</div>
                    <div className="text-sm text-gray-500">预订数</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{item.conversionRate}%</div>
                    <div className="text-sm text-gray-500">转化率</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
