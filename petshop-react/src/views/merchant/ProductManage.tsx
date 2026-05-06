import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'

const ProductManage: React.FC = () => {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>商品管理</CardTitle>
        </CardHeader>
        <CardContent>
          <p>商品管理页面</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default ProductManage
