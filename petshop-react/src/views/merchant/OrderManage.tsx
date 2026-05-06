import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'

const OrderManage: React.FC = () => {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>订单管理</CardTitle>
        </CardHeader>
        <CardContent>
          <p>订单管理页面</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default OrderManage
