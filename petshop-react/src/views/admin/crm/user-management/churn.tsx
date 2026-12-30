import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, AlertTriangle, Mail, Gift } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getChurnUsers,
  getChurnStats,
  getChurnWarnings,
  updateWarningStatus,
  sendRecall,
  sendRetentionMessage,
  createRetentionCoupon,
} from '@/api/admin/crm'
import type { CRMUser, ChurnStats, ChurnWarning } from '@/api/admin/crm'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Checkbox'
import { DataPagination } from '@/components/business/DataPagination'

const churnRiskOptions = [
  { label: '高风险', value: 'high' },
  { label: '中风险', value: 'medium' },
  { label: '低风险', value: 'low' },
]

const getChurnRiskBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    high: { variant: 'destructive', label: '高' },
    medium: { variant: 'secondary', label: '中' },
    low: { variant: 'default', label: '低' },
  }
  return map[level] || { variant: 'outline', label: level }
}

export default function ChurnManagementPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [churnUsers, setChurnUsers] = useState<CRMUser[]>([])
  const [churnStats, setChurnStats] = useState<any>(null)
  const [selectedIds, setSelectedIds] = useState<number[]>([])

  const [searchForm, setSearchForm] = useState({ keyword: '', churnRisk: '', lastActiveDays: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const [messageDialogVisible, setMessageDialogVisible] = useState(false)
  const [couponDialogVisible, setCouponDialogVisible] = useState(false)
  const [messageForm, setMessageForm] = useState({ title: '', content: '' })
  const [couponForm, setCouponForm] = useState({
    name: '',
    discountType: 'fixed' as 'fixed' | 'percent',
    discountValue: 0,
    minAmount: 0,
    validDays: 30,
  })

  const [warnings, setWarnings] = useState<ChurnWarning[]>([])
  const [warningPage, setWarningPage] = useState(1)
  const [warningPageSize, setWarningPageSize] = useState(10)
  const [warningTotal, setWarningTotal] = useState(0)
  const [warningTick, setWarningTick] = useState(0)

  const [recallTarget, setRecallTarget] = useState<ChurnWarning | null>(null)
  const [recallForm, setRecallForm] = useState({ channel: 'sms', content: '', couponId: '' })

  const churnChartRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)

  const loadChurnUsers = useCallback(async () => {
    setLoading(true)
    try {
      const response: any = await getChurnUsers({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        churnRisk: searchForm.churnRisk || undefined,
      } as any)
      setChurnUsers(Array.isArray(response) ? response : response?.data ?? [])
      setTotal(Array.isArray(response) ? response.length : response?.total ?? 0)
    } catch (error) {
      toast.error('加载流失用户列表失败')
      console.error('Error loading churn users:', error)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm, tick])

  const loadChurnStats = useCallback(async () => {
    try {
      const res: any = await getChurnStats()
      setChurnStats(res)
    } catch (error) {
      console.error('Error loading churn stats:', error)
    }
  }, [])

  const loadWarnings = useCallback(async () => {
    try {
      const response: any = await getChurnWarnings({ page: warningPage, pageSize: warningPageSize })
      setWarnings(Array.isArray(response) ? response : response?.data ?? [])
      setWarningTotal(Array.isArray(response) ? response.length : response?.total ?? 0)
    } catch (error) {
      console.error('Error loading churn warnings:', error)
    }
  }, [warningPage, warningPageSize, warningTick])

  useEffect(() => {
    loadChurnUsers()
  }, [loadChurnUsers])

  useEffect(() => {
    loadChurnStats()
  }, [loadChurnStats])

  useEffect(() => {
    loadWarnings()
  }, [loadWarnings])

  useEffect(() => {
    if (!churnChartRef.current || !churnStats) return
    if (chartRef.current) chartRef.current.dispose()
    const chart = echarts.init(churnChartRef.current)
    chartRef.current = chart
    const trend = churnStats.churnTrend || []
    const option: EChartsOption = {
      title: { text: '流失用户趋势', left: 'center' },
      tooltip: { trigger: 'axis' },
      legend: { data: ['新增流失', '挽回用户', '累计流失'], bottom: 10 },
      grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: trend.map((item: any) => item.date) },
      yAxis: { type: 'value', name: '用户数' },
      series: [
        {
          name: '新增流失',
          type: 'bar',
          data: trend.map((item: any) => item.newChurn ?? item.churnCount ?? item.churnRate ?? 0),
          itemStyle: { color: '#F56C6C' },
        },
        {
          name: '挽回用户',
          type: 'bar',
          data: trend.map((item: any) => item.retained ?? 0),
          itemStyle: { color: '#67C23A' },
        },
        {
          name: '累计流失',
          type: 'line',
          data: trend.map((item: any) => item.totalChurn ?? item.churnCount ?? 0),
          itemStyle: { color: '#E6A23C' },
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
  }, [churnStats])

  const handleSearch = () => {
    setPage(1)
    if (page === 1) setTick((t) => t + 1)
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', churnRisk: '', lastActiveDays: '' })
    setPage(1)
    setTick((t) => t + 1)
  }

  const toggleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? churnUsers.map((u) => u.id) : [])
  }

  const toggleSelect = (id: number, checked: boolean) => {
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)))
  }

  const handleOpenMessageDialog = () => {
    if (selectedIds.length === 0) {
      toast.warning('请先选择要发送消息的用户')
      return
    }
    setMessageForm({ title: '', content: '' })
    setMessageDialogVisible(true)
  }

  const handleSendMessage = async () => {
    if (!messageForm.title.trim() || !messageForm.content.trim()) {
      toast.warning('请填写消息标题和内容')
      return
    }
    try {
      await sendRetentionMessage({
        userIds: selectedIds,
        title: messageForm.title,
        content: messageForm.content,
      })
      toast.success('消息发送成功')
      setMessageDialogVisible(false)
      setSelectedIds([])
    } catch (error) {
      toast.error('消息发送失败')
      console.error('Error sending message:', error)
    }
  }

  const handleOpenCouponDialog = () => {
    if (selectedIds.length === 0) {
      toast.warning('请先选择要发放优惠券的用户')
      return
    }
    setCouponForm({ name: '', discountType: 'fixed', discountValue: 0, minAmount: 0, validDays: 30 })
    setCouponDialogVisible(true)
  }

  const handleSendCoupon = async () => {
    if (!couponForm.name.trim()) {
      toast.warning('请输入优惠券名称')
      return
    }
    if (couponForm.discountValue <= 0) {
      toast.warning('请输入有效的优惠金额/折扣')
      return
    }
    try {
      await createRetentionCoupon({
        name: couponForm.name,
        discountType: couponForm.discountType,
        discountValue: couponForm.discountValue,
        minAmount: couponForm.minAmount,
        validDays: couponForm.validDays,
      })
      toast.success('优惠券发放成功')
      setCouponDialogVisible(false)
      setSelectedIds([])
    } catch (error) {
      toast.error('优惠券发放失败')
      console.error('Error sending coupon:', error)
    }
  }

  const handleUpdateWarning = async (warning: ChurnWarning, status: 'contacted' | 'recalled' | 'ignored') => {
    try {
      await updateWarningStatus(warning.id, status)
      toast.success('状态更新成功')
      setWarningTick((t) => t + 1)
    } catch (error) {
      toast.error('状态更新失败')
    }
  }

  const handleOpenRecall = (warning: ChurnWarning) => {
    setRecallTarget(warning)
    setRecallForm({ channel: 'sms', content: '', couponId: '' })
  }

  const handleSendRecall = async () => {
    if (!recallTarget) return
    try {
      await sendRecall({
        warningId: recallTarget.id,
        userId: recallTarget.userId,
        channel: recallForm.channel,
        content: recallForm.content || undefined,
        couponId: recallForm.couponId ? Number(recallForm.couponId) : undefined,
      } as any)
      toast.success('召回发送成功')
      setRecallTarget(null)
      setWarningTick((t) => t + 1)
    } catch (error) {
      toast.error('召回发送失败')
    }
  }

  const warningStatusBadge = (status: string) => {
    const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
      pending: { variant: 'destructive', label: '待处理' },
      contacted: { variant: 'secondary', label: '已联系' },
      recalled: { variant: 'default', label: '已召回' },
      ignored: { variant: 'outline', label: '已忽略' },
    }
    return map[status] || { variant: 'secondary', label: status }
  }

  return (
    <div className="churn-management space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>CRM 管理</span>
        <span>/</span>
        <span className="text-foreground">流失管理</span>
      </nav>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="rounded-full bg-red-100 p-3">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{churnStats?.totalChurnUsers || 0}</p>
              <p className="text-sm text-muted-foreground">流失用户总数</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="rounded-full bg-orange-100 p-3">
              <AlertTriangle className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{churnStats?.highRiskUsers || 0}</p>
              <p className="text-sm text-muted-foreground">高风险流失</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="rounded-full bg-yellow-100 p-3">
              <AlertTriangle className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{churnStats?.mediumRiskUsers || 0}</p>
              <p className="text-sm text-muted-foreground">中风险流失</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="rounded-full bg-green-100 p-3">
              <Eye className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{churnStats?.retainedUsers || 0}</p>
              <p className="text-sm text-muted-foreground">已挽回用户</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div ref={churnChartRef} className="h-[300px]"></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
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
              <Label>流失风险</Label>
              <Select
                value={searchForm.churnRisk || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, churnRisk: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {churnRiskOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>未活跃时间</Label>
              <Select
                value={searchForm.lastActiveDays || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, lastActiveDays: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {[7, 14, 30, 60, 90].map((d) => (
                    <SelectItem key={d} value={String(d)}>
                      {d}天未活跃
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
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">已选择 {selectedIds.length} 项</span>
              <Button variant="outline" size="sm" onClick={handleOpenMessageDialog}>
                <Mail className="mr-2 h-4 w-4" /> 发送关怀消息
              </Button>
              <Button variant="outline" size="sm" onClick={handleOpenCouponDialog}>
                <Gift className="mr-2 h-4 w-4" /> 发放优惠券
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="w-12 px-4 py-3 text-left">
                    <Checkbox
                      checked={selectedIds.length === churnUsers.length && churnUsers.length > 0}
                      onCheckedChange={(checked) => toggleSelectAll(Boolean(checked))}
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户 ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户名</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">手机号</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">邮箱</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">流失风险</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">最后活跃</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">消费统计</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">注册时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : churnUsers.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  churnUsers.map((user: any) => (
                    <tr key={user.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3">
                        <Checkbox
                          checked={selectedIds.includes(user.id)}
                          onCheckedChange={(checked) => toggleSelect(user.id, Boolean(checked))}
                        />
                      </td>
                      <td className="px-4 py-3 text-sm">{user.id}</td>
                      <td className="px-4 py-3 text-sm">{user.username}</td>
                      <td className="px-4 py-3 text-sm">{user.phone || '-'}</td>
                      <td className="px-4 py-3 text-sm">{user.email || '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getChurnRiskBadge(user.churnRisk || 'low').variant}>
                          {getChurnRiskBadge(user.churnRisk || 'low').label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{user.lastActiveTime || '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        <div>订单：{user.orderCount || 0}</div>
                        <div>金额：¥{(user.totalConsumption || 0).toFixed(2)}</div>
                      </td>
                      <td className="px-4 py-3 text-sm">{user.createTime}</td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="outline" onClick={() => navigate(`/admin/crm/users/${user.id}`)}>
                          <Eye className="mr-1 h-4 w-4" /> 详情
                        </Button>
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
          <CardTitle className="text-lg">流失预警处理</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">风险等级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">流失原因</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">未活跃天数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {warnings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  warnings.map((warning) => (
                    <tr key={warning.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{warning.username}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getChurnRiskBadge(warning.level).variant}>
                          {getChurnRiskBadge(warning.level).label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{(warning.reason || []).join('、') || '-'}</td>
                      <td className="px-4 py-3 text-sm">{warning.lastLoginDays ?? '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={warningStatusBadge(warning.status).variant}>
                          {warningStatusBadge(warning.status).label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleUpdateWarning(warning, 'contacted')}>
                            标记已联系
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleOpenRecall(warning)}>
                            发送召回
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleUpdateWarning(warning, 'recalled')}>
                            标记已召回
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleUpdateWarning(warning, 'ignored')}>
                            忽略
                          </Button>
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
              currentPage={warningPage}
              pageSize={warningPageSize}
              total={warningTotal}
              onPageChange={setWarningPage}
              onSizeChange={(size) => {
                setWarningPageSize(size)
                setWarningPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={messageDialogVisible} onOpenChange={setMessageDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>发送关怀消息</DialogTitle>
            <DialogDescription>将向 {selectedIds.length} 位用户发送消息</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>消息标题</Label>
              <Input
                value={messageForm.title}
                onChange={(e) => setMessageForm({ ...messageForm, title: e.target.value })}
                placeholder="请输入消息标题"
              />
            </div>
            <div className="space-y-2">
              <Label>消息内容</Label>
              <textarea
                value={messageForm.content}
                onChange={(e) => setMessageForm({ ...messageForm, content: e.target.value })}
                className="min-h-[100px] w-full rounded-md border p-2"
                placeholder="请输入消息内容"
              ></textarea>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMessageDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleSendMessage}>发送</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={couponDialogVisible} onOpenChange={setCouponDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>发放优惠券</DialogTitle>
            <DialogDescription>将向 {selectedIds.length} 位用户发放优惠券</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>优惠券名称</Label>
              <Input
                value={couponForm.name}
                onChange={(e) => setCouponForm({ ...couponForm, name: e.target.value })}
                placeholder="请输入优惠券名称"
              />
            </div>
            <div className="space-y-2">
              <Label>优惠类型</Label>
              <Select
                value={couponForm.discountType}
                onValueChange={(v) => setCouponForm({ ...couponForm, discountType: v as 'fixed' | 'percent' })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fixed">固定金额</SelectItem>
                  <SelectItem value="percent">百分比折扣</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{couponForm.discountType === 'fixed' ? '优惠金额 (元)' : '折扣比例 (%)'}</Label>
              <Input
                type="number"
                value={couponForm.discountValue}
                onChange={(e) => setCouponForm({ ...couponForm, discountValue: Number(e.target.value) })}
                placeholder={couponForm.discountType === 'fixed' ? '请输入优惠金额' : '请输入折扣比例'}
              />
            </div>
            <div className="space-y-2">
              <Label>最低消费金额 (元)</Label>
              <Input
                type="number"
                value={couponForm.minAmount}
                onChange={(e) => setCouponForm({ ...couponForm, minAmount: Number(e.target.value) })}
                placeholder="请输入最低消费金额"
              />
            </div>
            <div className="space-y-2">
              <Label>有效天数</Label>
              <Input
                type="number"
                value={couponForm.validDays}
                onChange={(e) => setCouponForm({ ...couponForm, validDays: Number(e.target.value) })}
                placeholder="请输入有效天数"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCouponDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleSendCoupon}>发放</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(recallTarget)} onOpenChange={(open) => !open && setRecallTarget(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>发送召回 - {recallTarget?.username}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>召回渠道</Label>
              <Select value={recallForm.channel} onValueChange={(v) => setRecallForm({ ...recallForm, channel: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sms">短信</SelectItem>
                  <SelectItem value="email">邮件</SelectItem>
                  <SelectItem value="wechat">微信</SelectItem>
                  <SelectItem value="phone">电话</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>召回内容</Label>
              <textarea
                value={recallForm.content}
                onChange={(e) => setRecallForm({ ...recallForm, content: e.target.value })}
                className="min-h-[100px] w-full rounded-md border p-2"
                placeholder="请输入召回内容"
              ></textarea>
            </div>
            <div className="space-y-2">
              <Label>关联优惠券 ID（可选）</Label>
              <Input
                type="number"
                value={recallForm.couponId}
                onChange={(e) => setRecallForm({ ...recallForm, couponId: e.target.value })}
                placeholder="请输入优惠券 ID"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRecallTarget(null)}>
              取消
            </Button>
            <Button onClick={handleSendRecall}>发送</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
