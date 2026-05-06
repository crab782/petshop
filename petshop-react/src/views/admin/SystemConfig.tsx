import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'

const SystemConfig: React.FC = () => {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>系统配置</CardTitle>
        </CardHeader>
        <CardContent>
          <p>系统配置页面</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default SystemConfig
