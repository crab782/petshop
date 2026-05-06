import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'

const ServiceManage: React.FC = () => {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>服务管理</CardTitle>
        </CardHeader>
        <CardContent>
          <p>服务管理页面</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default ServiceManage
