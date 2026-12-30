import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { RefreshCw, Download, TrendingUp, DollarSign, Wallet, CreditCard } from 'lucide-react'
import { toast } from 'sonner'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface FinanceRecord {
  id: number
  type: 'income' | 'expense'
  category: string
  amount: number
  description: string
  status: 'pending' | 'completed' | 'cancelled'
  createdAt: string
  createdBy: string
}

interface FinanceStats {
  totalIncome: number
  totalExpense: number
  netProfit: number
  incomeGrowth: number
  expenseGrowth: number
}

const typeMap: Record<string, string> = {
  income: '收入',
  expense: '支出',
}

const categoryMap: Record<string, string> = {
  sales: '销售收入',
  service: '服务收入',
  membership: '会员充值',
  refund: '退款支出',
  procurement: '采购支出',
  operation: '运营支出',
  other: '其他',
}

const statusMap: Record<string, string> = {
  pending: '待处理',
  completed: '已完成',
  cancelled: '已取消',
}

const FinanceManage = () => {
  const [loading, setLoading] = useState(false)
  const [records, setRecords] = useState<FinanceRecord[]>([])
  const [stats, setStats] = useState<FinanceStats | null>(null)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const loadFinanceData = useCallback(async () => {
    setLoading(true)
    try {
      // TODO: 调用实际 API
      // const response = await getFinanceRecords({ ... })
      // setRecords(response.data.records)
      // setStats(response.data.stats)
      
      // 模拟数据
      setStats({
        totalIncome: 1500000,
        totalExpense: 800000,
        netProfit: 700000,
        incomeGrowth: 15.3,
        expenseGrowth: 8.2,
      })
      
      setRecords([
        {
          id: 1,
          type: 'income',
          category: 'sales',
          amount: 50000,
          description: '商品销售收入',
          status: 'completed',
          createdAt: '2026-12-31 10:00:00',
          createdBy: '系统',
        },
        {
          id: 2,
          type: 'expense',
          category: 'procurement',
          amount: 30000,
          description: '商品采购支出',
          status: 'completed',
          createdAt: '2026-12-31 09:30:00',
          createdBy: '张三',
        },
        {
          id: 3,
          type: 'income',
          category: 'service',
          amount: 20000,
          description: '服务预约收入',
          status: 'pending',
          createdAt: '2026-12-31 09:00:00',
          createdBy: '系统',
        },
      ])
    } catch (error: any) {
      console.error('加载财务数据失败:', error)
      toast.error(error.message || '加载财务数据失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadFinanceData()
  }, [loadFinanceData])

  const handleExport = () => {
    toast.success('导出成功')
  }

  const formatCurrency = (amount: number) => {
    return `¥${amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('zh-CN')
  }

  const chartData = [
    { month: '1 月', income: 120000, expense: 80000 },
    { month: '2 月', income: 130000, expense: 85000 },
    { month: '3 月', income: 145000, expense: 90000 },
    { month: '4 月', income: 138000, expense: 88000 },
    { month: '5 月', income: 155000, expense: 95000 },
    { month: '6 月', income: 168000, expense: 98000 },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总收入</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '-' : formatCurrency(stats?.totalIncome || 0)}
            </div>
            <div className="text-xs text-muted-foreground mt-2">
              同比增长 {loading ? '-' : stats?.incomeGrowth}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总支出</CardTitle>
            <Wallet className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '-' : formatCurrency(stats?.totalExpense || 0)}
            </div>
            <div className="text-xs text-muted-foreground mt-2">
              同比增长 {loading ? '-' : stats?.expenseGrowth}%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">净利润</CardTitle>
            <CreditCard className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? '-' : formatCurrency(stats?.netProfit || 0)}
            </div>
            <div className="text-xs text-muted-foreground mt-2">
              净利润率 {loading ? '-' : ((stats?.netProfit || 0) / (stats?.totalIncome || 1) * 100).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 图表 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>收支趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} name="收入" />
                <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} name="支出" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>收支对比</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="income" fill="#10b981" name="收入" />
                <Bar dataKey="expense" fill="#ef4444" name="支出" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* 明细表格 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>财务明细</CardTitle>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={loadFinanceData} disabled={loading}>
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                刷新
              </Button>
              <Button variant="outline" onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                导出
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* 筛选栏 */}
          <div className="flex flex-wrap gap-3 mb-4">
            <div className="flex-1 min-w-64">
              <Input
                placeholder="描述/经手人"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-24">
                <SelectValue placeholder="类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部类型</SelectItem>
                <SelectItem value="income">收入</SelectItem>
                <SelectItem value="expense">支出</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="分类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部分类</SelectItem>
                <SelectItem value="sales">销售收入</SelectItem>
                <SelectItem value="service">服务收入</SelectItem>
                <SelectItem value="membership">会员充值</SelectItem>
                <SelectItem value="refund">退款支出</SelectItem>
                <SelectItem value="procurement">采购支出</SelectItem>
                <SelectItem value="operation">运营支出</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-24">
                <SelectValue placeholder="状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部状态</SelectItem>
                <SelectItem value="pending">待处理</SelectItem>
                <SelectItem value="completed">已完成</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
              </SelectContent>
            </Select>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-32"
            />
            <Input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-32"
            />
          </div>

          {/* 表格 */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>类型</TableHead>
                <TableHead>分类</TableHead>
                <TableHead>描述</TableHead>
                <TableHead>金额</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>经手人</TableHead>
                <TableHead>时间</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                  </TableCell>
                </TableRow>
              ) : records.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    暂无财务记录
                  </TableCell>
                </TableRow>
              ) : (
                records.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>
                      <Badge variant={record.type === 'income' ? 'default' : 'destructive'}>
                        {typeMap[record.type]}
                      </Badge>
                    </TableCell>
                    <TableCell>{categoryMap[record.category] || record.category}</TableCell>
                    <TableCell className="max-w-xs truncate">{record.description}</TableCell>
                    <TableCell className={`font-medium ${record.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                      {record.type === 'income' ? '+' : '-'}{formatCurrency(record.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        record.status === 'completed' ? 'default' :
                        record.status === 'pending' ? 'secondary' : 'outline'
                      }>
                        {statusMap[record.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>{record.createdBy}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(record.createdAt)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default FinanceManage
