import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, AlertTriangle, CircleCheck, XCircle } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getRiskUsers,
  getRiskStats,
  recordViolation,
  getViolationRecords,
  getUserViolations,
  updateViolationStatus,
  adjustRiskLevel,
} from '@/api/admin/crm'
import type { CRMUser, RiskStats, ViolationRecord, ViolationListParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const riskLevelOptions = [
  { label: '高风险', value: 'high' },
  { label: '中风险', value: 'medium' },
  { label: '低风险', value: 'low' },
]

const violationTypeOptions = [
  { label: '垃圾信息', value: 'spam' },
  { label: '欺诈行为', value: 'fraud' },
  { label: '恶意行为', value: 'abuse' },
  { label: '恶意取消', value: 'cancel' },
  { label: '其他', value: 'other' },
]

const violationLevelOptions = [
  { label: '警告', value: 'warning' },
  { label: '轻微', value: 'minor' },
  { label: '严重', value: 'serious' },
  { label: '危急', value: 'critical' },
]

const violationStatusOptions = [
  { label: '待处理', value: 'pending' },
  { label: '已处理', value: 'processed' },
  { label: '已申诉', value: 'appealed' },
]

const getRiskLevelBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    high: { variant: 'destructive', label: '高' },
    medium: { variant: 'secondary', label: '中' },
    low: { variant: 'default', label: '低' },
  }
  return map[level] || { variant: 'outline', label: level }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    active: { variant: 'default', label: '正常' },
    frozen: { variant: 'destructive', label: '冻结' },
  }
  return map[status] || { variant: 'secondary', label: status }
}

export default function RiskManagementPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [riskUsers, setRiskUsers] = useState<CRMUser[]>([])
  const [riskStats, setRiskStats] = useState<RiskStats | null>(null)

  const [searchForm, setSearchForm] = useState({ keyword: '', riskLevel: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const [userDialogVisible, setUserDialogVisible] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<number | null>(null)
  const [currentUsername, setCurrentUsername] = useState('')
  const [userViolations, setUserViolations] = useState<ViolationRecord[]>([])

  const [recordDialogVisible, setRecordDialogVisible] = useState(false)
  const [violationForm, setViolationForm] = useState({
    userId: '',
    type: 'other',
    description: '',
    level: 'warning',
    penalty: '',
  })

  const [processTarget, setProcessTarget] = useState<ViolationRecord | null>(null)
  const [processPenalty, setProcessPenalty] = useState('')

  const [violationPage, setViolationPage] = useState(1)
  const [violationPageSize, setViolationPageSize] = useState(10)
  const [violationTotal, setViolationTotal] = useState(0)
  const [violationList, setViolationList] = useState<ViolationRecord[]>([])
  const [violationFilters, setViolationFilters] = useState({ type: '', level: '', status: '' })
  const [violationTick, setViolationTick] = useState(0)

  const riskChartRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)

  const loadRiskUsers = useCallback(async () => {
    setLoading(true)
    try {
      const response: any = await getRiskUsers({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        riskLevel: searchForm.riskLevel || undefined,
        status: searchForm.status || undefined,
      })
      setRiskUsers(Array.isArray(response) ? response : response?.data ?? [])
      setTotal(Array.isArray(response) ? response.length : response?.total ?? 0)
    } catch (error) {
      toast.error('加载风险用户列表失败')
      console.error('Error loading risk users:', error)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm, tick])

  const loadRiskStats = useCallback(async () => {
    try {
      const res: any = await getRiskStats()
      setRiskStats(res)
    } catch (error) {
      console.error('Error loading risk stats:', error)
    }
  }, [])

  const loadViolationRecords = useCallback(async () => {
    try {
      const params: ViolationListParams = {
        page: violationPage,
        pageSize: violationPageSize,
        type: violationFilters.type || undefined,
        level: violationFilters.level || undefined,
        status: violationFilters.status || undefined,
      }
      const response: any = await getViolationRecords(params)
      setViolationList(Array.isArray(response) ? response : response?.data ?? [])
      setViolationTotal(Array.isArray(response) ? response.length : response?.total ?? 0)
    } catch (error) {
      console.error('Error loading violation records:', error)
    }
  }, [violationPage, violationPageSize, violationFilters, violationTick])

  useEffect(() => {
    loadRiskUsers()
  }, [loadRiskUsers])

  useEffect(() => {
    loadRiskStats()
  }, [loadRiskStats])

  useEffect(() => {
    loadViolationRecords()
  }, [loadViolationRecords])

  useEffect(() => {
    if (!riskChartRef.current || !riskStats) return
    if (chartRef.current) chartRef.current.dispose()
    const chart = echarts.init(riskChartRef.current)
    chartRef.current = chart
    const option: EChartsOption = {
      title: { text: '风险用户趋势', left: 'center' },
      tooltip: { trigger: 'axis' },
      legend: { data: ['高风险', '中风险', '低风险'], bottom: 10 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: riskStats.riskTrend?.map((item) => item.date) || [] },
      yAxis: { type: 'value', name: '用户数' },
      series: [
        {
          name: '高风险',
          type: 'line',
          stack: 'Total',
          data: riskStats.riskTrend?.map((item) => item.highRisk) || [],
          itemStyle: { color: '#F56C6C' },
          areaStyle: { opacity: 0.3 },
        },
        {
          name: '中风险',
          type: 'line',
          stack: 'Total',
          data: riskStats.riskTrend?.map((item) => item.mediumRisk) || [],
          itemStyle: { color: '#E6A23C' },
          areaStyle: { opacity: 0.3 },
        },
        {
          name: '低风险',
          type: 'line',
          stack: 'Total',
          data: riskStats.riskTrend?.map((item) => item.lowRisk) || [],
          itemStyle: { color: '#67C23A' },
          areaStyle: { opacity: 0.3 },
        },
      ],
    }
    chart.setOption(option)
    const handler = () => chart.resize()
    window.addEventListener('resize', handler)
    return () => {
      window.removeEventListener('resize', handler)
      chart.dispose()
      chartRef.current = null
    }
  }, [riskStats])

  const handleSearch = () => {
    setPage(1)
    if (page === 1) setTick((t) => t + 1)
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', riskLevel: '', status: '' })
    setPage(1)
    setTick((t) => t + 1)
  }

  const loadUserViolations = async (userId: number) => {
    try {
      const res: any = await getUserViolations(userId)
      setUserViolations(Array.isArray(res) ? res : res?.data ?? [])
    } catch (error) {
      console.error('Error loading user violations:', error)
    }
  }

  const handleOpenUserViolations = (user: CRMUser) => {
    setCurrentUserId(user.id)
    setCurrentUsername(user.username)
    loadUserViolations(user.id)
    setUserDialogVisible(true)
  }

  const handleAdjustRiskLevel = async (user: CRMUser, newLevel: 'low' | 'medium' | 'high') => {
    try {
      await adjustRiskLevel(user.id, newLevel)
      toast.success('调整成功')
      setTick((t) => t + 1)
      loadRiskStats()
    } catch (error) {
      toast.error('调整失败')
      console.error('Error adjusting risk level:', error)
    }
  }

  const handleOpenRecord = (userId?: number) => {
    setViolationForm({
      userId: userId ? String(userId) : currentUserId ? String(currentUserId) : '',
      type: 'other',
      description: '',
      level: 'warning',
      penalty: '',
    })
    setRecordDialogVisible(true)
  }

  const handleRecordViolation = async () => {
    if (!violationForm.userId) {
      toast.warning('请输入用户 ID')
      return
    }
    if (!violationForm.description.trim()) {
      toast.warning('请输入违规描述')
      return
    }
    try {
      await recordViolation({
        userId: Number(violationForm.userId),
        type: violationForm.type as ViolationRecord['type'],
        description: violationForm.description,
        level: violationForm.level as ViolationRecord['level'],
        penalty: violationForm.penalty || undefined,
      })
      toast.success('违规记录成功')
      setRecordDialogVisible(false)
      if (currentUserId) loadUserViolations(currentUserId)
      loadRiskStats()
      setViolationTick((t) => t + 1)
    } catch (error) {
      toast.error('记录违规失败')
      console.error('Error recording violation:', error)
    }
  }

  const handleOpenProcess = (violation: ViolationRecord) => {
    setProcessTarget(violation)
    setProcessPenalty(violation.penalty || '')
  }

  const handleProcessViolation = async () => {
    if (!processTarget) return
    try {
      await updateViolationStatus(processTarget.id, 'processed', processPenalty || undefined)
      toast.success('处理成功')
      setProcessTarget(null)
      if (currentUserId) loadUserViolations(currentUserId)
      setViolationTick((t) => t + 1)
    } catch (error) {
      toast.error('处理失败')
      console.error('Error processing violation:', error)
    }
  }

  const handleAppealViolation = async (violation: ViolationRecord) => {
    try {
      await updateViolationStatus(violation.id, 'appealed')
      toast.success('已标记申诉')
      if (currentUserId) loadUserViolations(currentUserId)
      setViolationTick((t) => t + 1)
    } catch (error) {
      toast.error('操作失败')
    }
  }

  return (
    <div className="risk-management space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>CRM 管理</span>
        <span>/</span>
        <span className="text-foreground">风险管理</span>
      </nav>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="rounded-full bg-blue-100 p-3">
              <AlertTriangle className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{riskStats?.totalRiskUsers || 0}</p>
              <p className="text-sm text-muted-foreground">风险用户总数</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="rounded-full bg-red-100 p-3">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{riskStats?.highRiskUsers || 0}</p>
              <p className="text-sm text-muted-foreground">高风险用户</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="rounded-full bg-yellow-100 p-3">
              <AlertTriangle className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{riskStats?.mediumRiskUsers || 0}</p>
              <p className="text-sm text-muted-foreground">中风险用户</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="rounded-full bg-green-100 p-3">
              <CircleCheck className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{riskStats?.lowRiskUsers || 0}</p>
              <p className="text-sm text-muted-foreground">低风险用户</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div ref={riskChartRef} className="h-[300px]"></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>关键词</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchForm.keyword}
                  onChange={(e) => setSearchForm({ ...searchForm, keyword: e.target.value })}
                  onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="用户名/手机号"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>风险等级</Label>
              <Select
                value={searchForm.riskLevel || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, riskLevel: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {riskLevelOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={handleSearch}>
                <Search className="mr-2 h-4 w-4" /> 搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="mr-2 h-4 w-4" /> 重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex items-center justify-between">
            <CardTitle className="text-lg">风险用户列表</CardTitle>
            <Button size="sm" onClick={() => handleOpenRecord()}>
              记录违规
            </Button>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户 ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户名</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">手机号</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">邮箱</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">风险等级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">消费统计</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">注册时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : riskUsers.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  riskUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{user.id}</td>
                      <td className="px-4 py-3 text-sm">{user.username}</td>
                      <td className="px-4 py-3 text-sm">{user.phone || '-'}</td>
                      <td className="px-4 py-3 text-sm">{user.email || '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getRiskLevelBadge(user.riskLevel || 'low').variant}>
                          {getRiskLevelBadge(user.riskLevel || 'low').label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusBadge(user.status).variant}>{getStatusBadge(user.status).label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div>订单：{user.orderCount || 0}</div>
                        <div>金额：¥{(user.totalConsumption || 0).toFixed(2)}</div>
                      </td>
                      <td className="px-4 py-3 text-sm">{user.createTime}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleOpenUserViolations(user)}>
                            <Eye className="mr-1 h-4 w-4" /> 违规记录
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => navigate(`/admin/crm/users/${user.id}`)}>
                            详情
                          </Button>
                          <Select onValueChange={(v) => handleAdjustRiskLevel(user, v as 'low' | 'medium' | 'high')}>
                            <SelectTrigger className="h-8 w-28">
                              <SelectValue placeholder="调整等级" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="low">调至低风险</SelectItem>
                              <SelectItem value="medium">调至中风险</SelectItem>
                              <SelectItem value="high">调至高风险</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              onSizeChange={(size) => {
                setPageSize(size)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">违规记录</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-4">
            <Select
              value={violationFilters.type || 'all'}
              onValueChange={(v) => {
                setViolationFilters({ ...violationFilters, type: v === 'all' ? '' : v })
                setViolationPage(1)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="全部类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                {violationTypeOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={violationFilters.level || 'all'}
              onValueChange={(v) => {
                setViolationFilters({ ...violationFilters, level: v === 'all' ? '' : v })
                setViolationPage(1)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="全部等级" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部等级</SelectItem>
                {violationLevelOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={violationFilters.status || 'all'}
              onValueChange={(v) => {
                setViolationFilters({ ...violationFilters, status: v === 'all' ? '' : v })
                setViolationPage(1)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                {violationStatusOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-end">
              <Button variant="outline" onClick={() => setViolationTick((t) => t + 1)}>
                <RefreshCw className="mr-2 h-4 w-4" /> 刷新
              </Button>
            </div>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户 ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">描述</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">等级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">处罚</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {violationList.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  violationList.map((violation) => (
                    <tr key={violation.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{violation.userId}</td>
                      <td className="px-4 py-3 text-sm">{violation.type}</td>
                      <td className="px-4 py-3 text-sm">{violation.description}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getRiskLevelBadge(violation.level).variant}>
                          {getRiskLevelBadge(violation.level).label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={violation.status === 'processed' ? 'default' : 'secondary'}>
                          {violation.status === 'pending' ? '待处理' : violation.status === 'processed' ? '已处理' : '已申诉'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{violation.penalty || '-'}</td>
                      <td className="px-4 py-3 text-sm">{violation.createTime}</td>
                      <td className="px-4 py-3">
                        {violation.status === 'pending' ? (
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleOpenProcess(violation)}>
                              处理
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleAppealViolation(violation)}>
                              标记申诉
                            </Button>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination
              currentPage={violationPage}
              pageSize={violationPageSize}
              total={violationTotal}
              onPageChange={setViolationPage}
              onSizeChange={(size) => {
                setViolationPageSize(size)
                setViolationPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={userDialogVisible} onOpenChange={setUserDialogVisible}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle>{currentUsername} - 违规管理</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">违规记录</h4>
              <Button size="sm" onClick={() => handleOpenRecord(currentUserId || undefined)}>
                记录违规
              </Button>
            </div>
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium">类型</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">描述</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">等级</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">处罚</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">时间</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {userViolations.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                        暂无数据
                      </td>
                    </tr>
                  ) : (
                    userViolations.map((violation) => (
                      <tr key={violation.id} className="hover:bg-muted/50">
                        <td className="px-4 py-3 text-sm">{violation.type}</td>
                        <td className="px-4 py-3 text-sm">{violation.description}</td>
                        <td className="px-4 py-3">
                          <Badge variant={getRiskLevelBadge(violation.level).variant}>
                            {getRiskLevelBadge(violation.level).label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={violation.status === 'processed' ? 'default' : 'secondary'}>
                            {violation.status === 'pending' ? '待处理' : '已处理'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm">{violation.penalty || '-'}</td>
                        <td className="px-4 py-3 text-sm">{violation.createTime}</td>
                        <td className="px-4 py-3">
                          {violation.status === 'pending' ? (
                            <Button size="sm" onClick={() => handleOpenProcess(violation)}>
                              处理
                            </Button>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={recordDialogVisible} onOpenChange={setRecordDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>记录违规</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>用户 ID</Label>
              <Input
                type="number"
                value={violationForm.userId}
                onChange={(e) => setViolationForm({ ...violationForm, userId: e.target.value })}
                placeholder="请输入用户 ID"
              />
            </div>
            <div className="space-y-2">
              <Label>违规类型</Label>
              <Select
                value={violationForm.type}
                onValueChange={(v) => setViolationForm({ ...violationForm, type: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {violationTypeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>违规等级</Label>
              <Select
                value={violationForm.level}
                onValueChange={(v) => setViolationForm({ ...violationForm, level: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {violationLevelOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>违规描述</Label>
              <textarea
                value={violationForm.description}
                onChange={(e) => setViolationForm({ ...violationForm, description: e.target.value })}
                className="min-h-[80px] w-full rounded-md border p-2"
                placeholder="请输入违规描述"
              ></textarea>
            </div>
            <div className="space-y-2">
              <Label>处罚措施</Label>
              <Input
                value={violationForm.penalty}
                onChange={(e) => setViolationForm({ ...violationForm, penalty: e.target.value })}
                placeholder="可选"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRecordDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleRecordViolation}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(processTarget)} onOpenChange={(open) => !open && setProcessTarget(null)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>处理违规记录</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label>处罚措施</Label>
            <Input
              value={processPenalty}
              onChange={(e) => setProcessPenalty(e.target.value)}
              placeholder="请输入处罚措施"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setProcessTarget(null)}>
              取消
            </Button>
            <Button onClick={handleProcessViolation}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
