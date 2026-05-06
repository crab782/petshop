import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'

const Settings: React.FC = () => {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>设置</CardTitle>
        </CardHeader>
        <CardContent>
          <p>设置页面</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default Settings
