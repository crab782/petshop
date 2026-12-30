import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Coins, TrendingUp, PieChart, FileText, ShoppingCart, Clock, ArrowUp, ArrowDown, Plus } from 'lucide-react'
import { getFinanceOverview, getPendingMatters, FinanceOverview, PendingMatter } from '@/api/erp'
import { toast } from 'sonner'

const FinanceIndex = () => {
  const [loading, setLoading] = useState(false)
  const [overviewData, setOverviewData] = useState<FinanceOverview | null>(null)
  const [pendingMatters, setPendingMatters] = useState<PendingMatter[]>([])

  const quickActions = [
    { title: '营收对账', icon: FileText, color: '#409eff', route: '/merchant/erp/finance/reconciliation' },
    { title: '成本核算', icon: PieChart, color: '#67c23a', route: '/merchant/erp/finance/cost' },
    { title: '利润分析', icon: TrendingUp, color: '#e6a23c', route: '/merchant/erp/finance/profit' },
    { title: '财务报表', icon: Coins, color: '#f56c6c', route: '/merchant/erp/finance/reports' }
  ]

  const statusClass = (status: string) => {
    const map: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      overdue: 'bg-red-100 text-red-800'
    }
    return map[status] || 'bg-gray-100 text-gray-800'
  }

  const statusText = (status: string) => {
    const map: Record<string, string> = {
      pending: '待处理',
      processing: '处理中',
      overdue: '已逾期'
    }
    return map[status] || status
  }

  const priorityClass = (priority: string) => {
    const map: Record<string, string> = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-gray-100 text-gray-800'
    }
    return map[priority] || 'bg-gray-100 text-gray-800'
  }

  const priorityText = (priority: string) => {
    const map: Record<string, string> = {
      high: '高',
      medium: '中',
      low: '低'
    }
    return map[priority] || priority
  }

  const fetchOverviewData = async () => {
    setLoading(true)
    try {
      const [overviewRes, pendingRes] = await Promise.all([
        getFinanceOverview(),
        getPendingMatters()
      ])
      setOverviewData((overviewRes as any).data)
      setPendingMatters((pendingRes as any).data || [])
    } catch (error) {
      toast.error('获取财务概览数据失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchOverviewDataRef = useRef(fetchOverviewData)
  fetchOverviewDataRef.current = fetchOverviewData

  const formatMoney = (value: number) => {
    return value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  useEffect(() => {
    fetchOverviewDataRef.current()
  }, [])

  return (
    <div className="finance-home">
      <Card className="mb-4">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg font-semibold">财务概览</CardTitle>
            <Button className="bg-primary">
              <Plus className="h-4 w-4 mr-1" />
              录入账单
            </Button>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-6 gap-4 mb-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                <Coins className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-xs text-gray-500">本月营收</div>
                <div className="text-lg font-bold text-gray-900">¥{formatMoney(overviewData?.monthlyRevenue || 0)}</div>
                <div className={`flex items-center text-xs ${overviewData?.revenueGrowth && overviewData.revenueGrowth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {overviewData?.revenueGrowth && overviewData.revenueGrowth > 0 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                  {Math.abs(overviewData?.revenueGrowth || 0)}% 环比
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center">
                <PieChart className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-xs text-gray-500">本月成本</div>
                <div className="text-lg font-bold text-gray-900">¥{formatMoney(overviewData?.monthlyCost || 0)}</div>
                <div className={`flex items-center text-xs ${overviewData?.costGrowth && overviewData.costGrowth < 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {overviewData?.costGrowth && overviewData.costGrowth > 0 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                  {Math.abs(overviewData?.costGrowth || 0)}% 环比
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-xs text-gray-500">净利润</div>
                <div className="text-lg font-bold text-gray-900">¥{formatMoney(overviewData?.netProfit || 0)}</div>
                <div className="text-xs text-gray-500">利润率 {overviewData?.profitMargin || 0}%</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-xs text-gray-500">应收账款</div>
                <div className="text-lg font-bold text-gray-900">¥{formatMoney(overviewData?.accountsReceivable || 0)}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center">
                <ShoppingCart className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-xs text-gray-500">应付账款</div>
                <div className="text-lg font-bold text-gray-900">¥{formatMoney(overviewData?.accountsPayable || 0)}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-xs text-gray-500">利润率</div>
                <div className="text-lg font-bold text-gray-900">{overviewData?.profitMargin || 0}%</div>
                <div className="text-xs text-gray-500">目标 70%</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <Card className="col-span-6">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              <CardTitle className="text-base font-semibold">待处理财务事项</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : pendingMatters.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="py-2 px-2 text-left text-xs font-medium text-gray-600">事项</th>
                      <th className="py-2 px-2 text-left text-xs font-medium text-gray-600">金额</th>
                      <th className="py-2 px-2 text-left text-xs font-medium text-gray-600">截止</th>
                      <th className="py-2 px-2 text-left text-xs font-medium text-gray-600">状态</th>
                      <th className="py-2 px-2 text-left text-xs font-medium text-gray-600">优先级</th>
                      <th className="py-2 px-2 text-left text-xs font-medium text-gray-600">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingMatters.map((row) => (
                      <tr key={row.id} className="border-b border-gray-100">
                        <td className="py-2 px-2 text-sm text-gray-700">{row.title}</td>
                        <td className="py-2 px-2 text-sm text-gray-700">{row.amount ? `¥${row.amount.toLocaleString()}` : '-'}</td>
                        <td className="py-2 px-2 text-sm text-gray-700">{row.deadline}</td>
                        <td className="py-2 px-2">
                          <Badge className={statusClass(row.status)}>{statusText(row.status)}</Badge>
                        </td>
                        <td className="py-2 px-2">
                          <Badge className={priorityClass(row.priority)}>{priorityText(row.priority)}</Badge>
                        </td>
                        <td className="py-2 px-2">
                          <Button variant="link" size="sm" className="h-auto p-0 text-primary">处理</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">暂无待处理事项</div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-6">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <CardTitle className="text-base font-semibold">快捷入口</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action) => (
                <div
                  key={action.title}
                  className="flex flex-col items-center gap-3 p-4 rounded-lg bg-gray-50 hover:bg-blue-50 cursor-pointer transition"
                >
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: action.color }}>
                    <action.icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">{action.title}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default FinanceIndex
