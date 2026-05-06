import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function AnalysisServiceVolume() {
  const services = [
    { name: '宠物美容', count: 450, percentage: 35 },
    { name: '宠物洗澡', count: 380, percentage: 30 },
    { name: '宠物医疗', count: 250, percentage: 20 },
    { name: '其他服务', count: 190, percentage: 15 }
  ]

  return (
    <div className="p-6">
      <Card>
        <CardHeader><CardTitle>服务量分析</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {services.map((service, index) => (
              <div key={index}>
                <div className="flex justify-between mb-1">
                  <span>{service.name}</span>
                  <span>{service.count}次 ({service.percentage}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div className="bg-blue-600 h-4 rounded-full" style={{ width: `${service.percentage}%` }} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
