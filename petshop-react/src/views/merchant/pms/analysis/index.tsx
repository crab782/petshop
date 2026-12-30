import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { TrendingUp, TrendingDown, DollarSign, Users, Clock, Award, RefreshCw } from 'lucide-react'

interface AnalysisData {
  totalServices: number
  totalRevenue: number
  avgServiceTime: number
  customerSatisfaction: number
  serviceGrowth: number
  revenueGrowth: number
  topServices: { name: string; count: number; revenue: number }[]
  technicianPerformance: { name: string; services: number; revenue: number; rating: number }[]
  dailyTrend: { date: string; services: number; revenue: number }[]
  serviceTypeDistribution: { type: string; count: number; percentage: number }[]
}

const AnalysisPage: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [dateRange, setDateRange] = useState('7days')
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null)

  const mockData: AnalysisData = {
    totalServices: 1256,
    totalRevenue: 125600,
    avgServiceTime: 45,
    customerSatisfaction: 4.8,
    serviceGrowth: 12.5,
    revenueGrowth: 15.3,
    topServices: [
      { name: '宠物美容', count: 320, revenue: 32000 },
      { name: '宠物洗护', count: 280, revenue: 14000 },
      { name: '宠物寄养', count: 150, revenue: 45000 },
      { name: '宠物医疗', count: 120, revenue: 24000 },
      { name: '宠物训练', count: 86, revenue: 17200 }
    ],
    technicianPerformance: [
      { name: '张技师', services: 156, revenue: 23400, rating: 4.9 },
      { name: '李技师', services: 142, revenue: 21300, rating: 4.8 },
      { name: '王技师', services: 128, revenue: 19200, rating: 4.7 },
      { name: '赵技师', services: 115, revenue: 17250, rating: 4.6 },
      { name: '刘技师', services: 98, revenue: 14700, rating: 4.5 }
    ],
    dailyTrend: [
      { date: '2024-01-01', services: 42, revenue: 4200 },
      { date: '2024-01-02', services: 38, revenue: 3800 },
      { date: '2024-01-03', services: 45, revenue: 4500 },
      { date: '2024-01-04', services: 52, revenue: 5200 },
      { date: '2024-01-05', services: 48, revenue: 4800 },
      { date: '2024-01-06', services: 35, revenue: 3500 },
      { date: '2024-01-07', services: 40, revenue: 4000 }
    ],
    serviceTypeDistribution: [
      { type: '美容洗护', count: 600, percentage: 47.8 },
      { type: '寄养服务', count: 250, percentage: 19.9 },
      { type: '医疗服务', count: 200, percentage: 15.9 },
      { type: '训练服务', count: 120, percentage: 9.6 },
      { type: '其他服务', count: 86, percentage: 6.8 }
    ]
  }

  const fetchAnalysisData = async () => {
    setLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 500))
      setAnalysisData(mockData)
    } catch (error) {
      console.error('获取分析数据失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchAnalysisDataRef = useRef(fetchAnalysisData)
  fetchAnalysisDataRef.current = fetchAnalysisData

  useEffect(() => {
    fetchAnalysisDataRef.current()
  }, [dateRange, fetchAnalysisDataRef])

  const formatCurrency = (amount: number) => {
    return `¥${amount.toLocaleString()}`
  }

  const overviewCards = useMemo(() => {
    if (!analysisData) return []
    return [
      {
        title: '总服务数',
        value: analysisData.totalServices.toLocaleString(),
        change: analysisData.serviceGrowth,
        icon: Users,
        color: 'text-blue-600',
        bgColor: 'bg-blue-100'
      },
      {
        title: '总收入',
        value: formatCurrency(analysisData.totalRevenue),
        change: analysisData.revenueGrowth,
        icon: DollarSign,
        color: 'text-green-600',
        bgColor: 'bg-green-100'
      },
      {
        title: '平均服务时长',
        value: `${analysisData.avgServiceTime}分钟`,
        change: -5.2,
        icon: Clock,
        color: 'text-orange-600',
        bgColor: 'bg-orange-100'
      },
      {
        title: '客户满意度',
        value: analysisData.customerSatisfaction.toFixed(1),
        change: 2.1,
        icon: Award,
        color: 'text-purple-600',
        bgColor: 'bg-purple-100'
      }
    ]
  }, [analysisData])

  if (!analysisData) {
    return (
      <div className="p-6 flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900">服务数据分析</h2>
        <div className="flex items-center gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">最近7天</SelectItem>
              <SelectItem value="30days">最近30天</SelectItem>
              <SelectItem value="90days">最近90天</SelectItem>
              <SelectItem value="year">最近一年</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={fetchAnalysisData} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            刷新
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {overviewCards.map((card, index) => (
          <Card key={card.value}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <p className="text-2xl font-bold mt-1">{card.value}</p>
                  <div className={`flex items-center mt-2 text-sm ${card.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {card.change >= 0 ? (
                      <TrendingUp className="w-4 h-4 mr-1" />
                    ) : (
                      <TrendingDown className="w-4 h-4 mr-1" />
                    )}
                    {Math.abs(card.change)}%
                  </div>
                </div>
                <div className={`w-12 h-12 rounded-full ${card.bgColor} flex items-center justify-center`}>
                  <card.icon className={`w-6 h-6 ${card.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>热门服务排行</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analysisData.topServices.map((service, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${index < 3 ? 'bg-primary' : 'bg-gray-400'}`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{service.name}</p>
                      <p className="text-sm text-gray-500">{service.count}次服务</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">{formatCurrency(service.revenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>技师业绩排行</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analysisData.technicianPerformance.map((tech, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${index < 3 ? 'bg-yellow-500' : 'bg-gray-400'}`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{tech.name}</p>
                      <p className="text-sm text-gray-500">{tech.services}次服务</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">{formatCurrency(tech.revenue)}</p>
                    <div className="flex items-center gap-1 text-sm text-yellow-600">
                      <Award className="w-3 h-3" />
                      {tech.rating.toFixed(1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>服务趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analysisData.dailyTrend.map((day, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="w-24 text-sm text-gray-500">{day.date}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-gray-400">服务数</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full"
                          style={{ width: `${(day.services / 60) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium w-8">{day.services}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">收入</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${(day.revenue / 6000) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium w-16">{formatCurrency(day.revenue)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>服务类型分布</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analysisData.serviceTypeDistribution.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'][index % 5]
                      }}
                    />
                    <span className="text-sm">{item.type}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant="outline">{item.count}次</Badge>
                    <span className="text-sm font-medium w-12 text-right">{item.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t">
              <div className="flex h-4 rounded-full overflow-hidden">
                {analysisData.serviceTypeDistribution.map((item, index) => (
                  <div
                    key={index}
                    className="h-full"
                    style={{
                      width: `${item.percentage}%`,
                      backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'][index % 5]
                    }}
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default AnalysisPage
