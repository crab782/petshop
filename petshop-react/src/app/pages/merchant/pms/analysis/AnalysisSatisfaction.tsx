import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function AnalysisSatisfaction() {
  const metrics = [
    { name: '服务态度', score: 98 },
    { name: '专业技能', score: 95 },
    { name: '环境卫生', score: 92 },
    { name: '价格合理性', score: 88 }
  ]

  return (
    <div className="p-6">
      <Card>
        <CardHeader><CardTitle>满意度分析</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {metrics.map((metric, index) => (
              <div key={index}>
                <div className="flex justify-between mb-1">
                  <span>{metric.name}</span>
                  <span className="font-semibold">{metric.score}分</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-blue-600 h-3 rounded-full" style={{ width: `${metric.score}%` }} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
