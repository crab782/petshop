import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { TrendingUp, TrendingDown, FileText, Users, Calendar, CheckCircle, Clock, BarChart3, RefreshCw } from 'lucide-react'

interface StatisticsData {
  approvals: {
    total: number
    pending: number
    approved: number
    rejected: number
    avgProcessTime: number
    approvalRate: number
  }
  documents: {
    total: number
    published: number
    totalRead: number
    avgReadPerDoc: number
  }
  meetings: {
    total: number
    completed: number
    cancelled: number
    totalDuration: number
  }
  tasks: {
    total: number
    completed: number
    inProgress: number
    overdue: number
    completionRate: number
  }
  materials: {
    total: number
    totalSize: number
    totalDownloads: number
  }
  trends: {
    date: string
    approvals: number
    documents: number
    meetings: number
    tasks: number
  }[]
}

const StatisticsPage: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [dateRange, setDateRange] = useState('7days')
  const [statisticsData, setStatisticsData] = useState<StatisticsData | null>(null)

  const mockData: StatisticsData = {
    approvals: {
      total: 156,
      pending: 12,
      approved: 128,
      rejected: 16,
      avgProcessTime: 2.5,
      approvalRate: 82.1
    },
    documents: {
      total: 89,
      published: 72,
      totalRead: 12560,
      avgReadPerDoc: 141
    },
    meetings: {
      total: 45,
      completed: 38,
      cancelled: 7,
      totalDuration: 1560
    },
    tasks: {
      total: 234,
      completed: 189,
      inProgress: 35,
      overdue: 10,
      completionRate: 80.8
    },
    materials: {
      total: 67,
      totalSize: 2456789000,
      totalDownloads: 890
    },
    trends: [
      { date: '2024-01-01', approvals: 12, documents: 5, meetings: 3, tasks: 18 },
      { date: '2024-01-02', approvals: 15, documents: 8, meetings: 4, tasks: 22 },
      { date: '2024-01-03', approvals: 10, documents: 6, meetings: 2, tasks: 15 },
      { date: '2024-01-04', approvals: 18, documents: 10, meetings: 5, tasks: 28 },
      { date: '2024-01-05', approvals: 14, documents: 7, meetings: 3, tasks: 20 },
      { date: '2024-01-06', approvals: 8, documents: 4, meetings: 2, tasks: 12 },
      { date: '2024-01-07', approvals: 11, documents: 6, meetings: 3, tasks: 16 }
    ]
  }

  const fetchStatisticsData = async () => {
    setLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 500))
      setStatisticsData(mockData)
    } catch (error) {
      console.error('获取统计数据失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchStatisticsDataRef = useRef(fetchStatisticsData)
  fetchStatisticsDataRef.current = fetchStatisticsData

  useEffect(() => {
    fetchStatisticsDataRef.current()
  }, [dateRange, fetchStatisticsDataRef])

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
  }

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }

  if (!statisticsData) {
    return (
      <div className="p-6 flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900">OA 统计分析</h2>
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
          <Button variant="outline" onClick={fetchStatisticsData} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            刷新
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">审批总数</p>
                <p className="text-2xl font-bold">{statisticsData.approvals.total}</p>
                <div className="flex items-center mt-1 text-sm text-green-600">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +12%
                </div>
              </div>
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">文档总数</p>
                <p className="text-2xl font-bold">{statisticsData.documents.total}</p>
                <div className="flex items-center mt-1 text-sm text-green-600">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +8%
                </div>
              </div>
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">会议总数</p>
                <p className="text-2xl font-bold">{statisticsData.meetings.total}</p>
                <div className="flex items-center mt-1 text-sm text-red-600">
                  <TrendingDown className="w-4 h-4 mr-1" />
                  -5%
                </div>
              </div>
              <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">任务总数</p>
                <p className="text-2xl font-bold">{statisticsData.tasks.total}</p>
                <div className="flex items-center mt-1 text-sm text-green-600">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +15%
                </div>
              </div>
              <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">资料总数</p>
                <p className="text-2xl font-bold">{statisticsData.materials.total}</p>
                <div className="flex items-center mt-1 text-sm text-green-600">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +10%
                </div>
              </div>
              <div className="w-12 h-12 rounded-full bg-cyan-100 flex items-center justify-center">
                <FileText className="w-6 h-6 text-cyan-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>审批统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-yellow-600" />
                  <span className="text-sm text-gray-500">待审批</span>
                </div>
                <p className="text-2xl font-bold">{statisticsData.approvals.pending}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-500">已通过</span>
                </div>
                <p className="text-2xl font-bold">{statisticsData.approvals.approved}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingDown className="w-4 h-4 text-red-600" />
                  <span className="text-sm text-gray-500">已拒绝</span>
                </div>
                <p className="text-2xl font-bold">{statisticsData.approvals.rejected}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-gray-500">通过率</span>
                </div>
                <p className="text-2xl font-bold">{statisticsData.approvals.approvalRate}%</p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">平均处理时间</span>
                <span className="font-medium">{statisticsData.approvals.avgProcessTime} 天</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>任务统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-500">已完成</span>
                </div>
                <p className="text-2xl font-bold">{statisticsData.tasks.completed}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-yellow-600" />
                  <span className="text-sm text-gray-500">进行中</span>
                </div>
                <p className="text-2xl font-bold">{statisticsData.tasks.inProgress}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingDown className="w-4 h-4 text-red-600" />
                  <span className="text-sm text-gray-500">已逾期</span>
                </div>
                <p className="text-2xl font-bold">{statisticsData.tasks.overdue}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-gray-500">完成率</span>
                </div>
                <p className="text-2xl font-bold">{statisticsData.tasks.completionRate}%</p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${statisticsData.tasks.completionRate}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>文档统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">已发布文档</span>
                <Badge variant="default">{statisticsData.documents.published}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">总阅读量</span>
                <Badge variant="secondary">{statisticsData.documents.totalRead.toLocaleString()}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">平均阅读量</span>
                <Badge variant="outline">{statisticsData.documents.avgReadPerDoc}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>会议统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">已完成会议</span>
                <Badge variant="default">{statisticsData.meetings.completed}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">已取消会议</span>
                <Badge variant="destructive">{statisticsData.meetings.cancelled}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">总会议时长</span>
                <Badge variant="outline">{formatDuration(statisticsData.meetings.totalDuration)}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>资料统计</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">资料总数</span>
                <Badge variant="default">{statisticsData.materials.total}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">总存储空间</span>
                <Badge variant="secondary">{formatFileSize(statisticsData.materials.totalSize)}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">总下载量</span>
                <Badge variant="outline">{statisticsData.materials.totalDownloads}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>趋势分析</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {statisticsData.trends.map((day, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className="w-24 text-sm text-gray-500">{day.date}</div>
                <div className="flex-1 grid grid-cols-4 gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 w-12">审批</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(day.approvals / 20) * 100}%` }} />
                    </div>
                    <span className="text-sm font-medium w-6">{day.approvals}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 w-12">文档</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: `${(day.documents / 12) * 100}%` }} />
                    </div>
                    <span className="text-sm font-medium w-6">{day.documents}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 w-12">会议</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${(day.meetings / 6) * 100}%` }} />
                    </div>
                    <span className="text-sm font-medium w-6">{day.meetings}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 w-12">任务</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div className="bg-orange-500 h-2 rounded-full" style={{ width: `${(day.tasks / 30) * 100}%` }} />
                    </div>
                    <span className="text-sm font-medium w-6">{day.tasks}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default StatisticsPage
