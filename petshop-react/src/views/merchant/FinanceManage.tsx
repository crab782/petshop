import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'

const FinanceManage: React.FC = () => {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>财务管理</CardTitle>
        </CardHeader>
        <CardContent>
          <p>财务管理页面</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default FinanceManage
