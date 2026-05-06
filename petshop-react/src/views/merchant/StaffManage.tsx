import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'

const StaffManage: React.FC = () => {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>员工管理</CardTitle>
        </CardHeader>
        <CardContent>
          <p>员工管理页面</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default StaffManage
