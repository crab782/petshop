import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'

const AppointmentManage: React.FC = () => {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>预约管理</CardTitle>
        </CardHeader>
        <CardContent>
          <p>预约管理页面</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default AppointmentManage
