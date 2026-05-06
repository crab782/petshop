import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'

const StatsOverview: React.FC = () => {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>数据统计</CardTitle>
        </CardHeader>
        <CardContent>
          <p>数据统计页面</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default StatsOverview
