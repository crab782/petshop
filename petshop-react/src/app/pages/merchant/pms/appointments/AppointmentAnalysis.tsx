import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function AppointmentAnalysis() {
  const analysis = [
    { time: '09:00-10:00', count: 12, rate: 26.7 },
    { time: '10:00-11:00', count: 18, rate: 40 },
    { time: '11:00-12:00', count: 15, rate: 33.3 },
    { time: '14:00-15:00', count: 20, rate: 44.4 },
    { time: '15:00-16:00', count: 16, rate: 35.6 }
  ]

  return (
    <div className="p-6">
      <Card>
        <CardHeader><CardTitle>预约分析</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analysis.map((item, index) => (
              <div key={index}>
                <div className="flex justify-between mb-1">
                  <span>{item.time}</span>
                  <span>{item.count}人 (占用率 {item.rate}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div className="bg-blue-600 h-4 rounded-full" style={{ width: `${item.rate}%` }} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
