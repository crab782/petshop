import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function CRMDashboard() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    activeCustomers: 0,
    newCustomers: 0,
    potentialCustomers: 0
  })

  useEffect(() => {
    setStats({
      totalCustomers: 2580,
      activeCustomers: 1860,
      newCustomers: 320,
      potentialCustomers: 450
    })
  }, [])

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-1">{stats.totalCustomers}</div>
              <div className="text-sm text-gray-500">总客户数</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-1">{stats.activeCustomers}</div>
              <div className="text-sm text-gray-500">活跃客户</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600 mb-1">{stats.newCustomers}</div>
              <div className="text-sm text-gray-500">新增客户</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-1">{stats.potentialCustomers}</div>
              <div className="text-sm text-gray-500">潜在客户</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>客户来源分布</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center bg-gray-50 rounded-lg">
              <p className="text-gray-500">客户来源饼图区域</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>客户增长趋势</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center bg-gray-50 rounded-lg">
              <p className="text-gray-500">客户增长折线图区域</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
