import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import * as echarts from 'echarts'
import { AlertTriangle, Bell, CreditCard, HandCoins, RefreshCw, Shield } from 'lucide-react'
import {
  getFinanceOverview,
  getInsuranceStats,
  getInstallmentStats,
  getLoanStats,
  getRiskStats,
  type FinanceOverview,
  type InsuranceStats,
  type InstallmentStats,
  type LoanStats,
  type RiskStats,
} from '@/api/finance'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

const riskLevelLabels: Record<string, string> = {
  low: '低风险',
  medium: '中风险',
  high: '高风险',
  very_high: '极高风险',
}

export function Overview() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [overview, setOverview] = useState<FinanceOverview | null>(null)
  const [insuranceStats, setInsuranceStats] = useState<InsuranceStats | null>(null)
  const [installmentStats, setInstallmentStats] = useState<InstallmentStats | null>(null)
  const [loanStats, setLoanStats] = useState<LoanStats | null>(null)
  const [riskStats, setRiskStats] = useState<RiskStats | null>(null)

  const insuranceRef = useRef<HTMLDivElement>(null)
  const installmentRef = useRef<HTMLDivElement>(null)
  const loanRef = useRef<HTMLDivElement>(null)
  const riskRef = useRef<HTMLDivElement>(null)
  const chartsRef = useRef<echarts.ECharts[]>([])

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [overviewData, insuranceData, installmentData, loanData, riskData] = await Promise.all([
        getFinanceOverview(),
        getInsuranceStats(),
        getInstallmentStats(),
        getLoanStats(),
        getRiskStats(),
      ])
      setOverview(overviewData)
      setInsuranceStats(insuranceData)
      setInstallmentStats(installmentData)
      setLoanStats(loanData)
      setRiskStats(riskData)
    } catch {
      toast.error('获取金融概览数据失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  useEffect(() => {
    const disposeCharts = () => {
      chartsRef.current.forEach((chart) => chart.dispose())
      chartsRef.current = []
    }
    disposeCharts()

    if (insuranceStats && insuranceRef.current) {
      const chart = echarts.init(insuranceRef.current)
      chart.setOption({
        title: { text: '保险业务趋势', left: 'center', textStyle: { fontSize: 14 } },
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: insuranceStats.monthlyTrend.map((t) => t.month) },
        yAxis: { type: 'value' },
        series: [
          {
            name: '新增保单',
            type: 'line',
            smooth: true,
            data: insuranceStats.monthlyTrend.map((t) => t.count),
            itemStyle: { color: '#409EFF' },
          },
        ],
      })
      chartsRef.current.push(chart)
    }

    if (installmentStats && installmentRef.current) {
      const chart = echarts.init(installmentRef.current)
      chart.setOption({
        title: { text: '分期业务趋势', left: 'center', textStyle: { fontSize: 14 } },
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: installmentStats.monthlyTrend.map((t) => t.month) },
        yAxis: { type: 'value' },
        series: [
          {
            name: '新增分期',
            type: 'bar',
            data: installmentStats.monthlyTrend.map((t) => t.count),
            itemStyle: { color: '#67C23A' },
          },
        ],
      })
      chartsRef.current.push(chart)
    }

    if (loanStats && loanRef.current) {
      const chart = echarts.init(loanRef.current)
      chart.setOption({
        title: { text: '贷款业务趋势', left: 'center', textStyle: { fontSize: 14 } },
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: loanStats.monthlyTrend.map((t) => t.month) },
        yAxis: { type: 'value' },
        series: [
          {
            name: '放款数量',
            type: 'line',
            smooth: true,
            data: loanStats.monthlyTrend.map((t) => t.count),
            itemStyle: { color: '#E6A23C' },
          },
        ],
      })
      chartsRef.current.push(chart)
    }

    if (riskStats && riskRef.current) {
      const chart = echarts.init(riskRef.current)
      const colors: Record<string, string> = {
        low: '#67C23A',
        medium: '#E6A23C',
        high: '#F56C6C',
        very_high: '#909399',
      }
      chart.setOption({
        title: { text: '风险等级分布', left: 'center', textStyle: { fontSize: 14 } },
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        legend: { orient: 'vertical', left: 'left' },
        series: [
          {
            type: 'pie',
            radius: ['40%', '70%'],
            label: { show: false, position: 'center' },
            data: riskStats.byRiskLevel.map((r) => ({
              value: r.count,
              name: riskLevelLabels[r.level] || r.level,
              itemStyle: { color: colors[r.level] || '#909399' },
            })),
          },
        ],
      })
      chartsRef.current.push(chart)
    }

    const handleResize = () => chartsRef.current.forEach((chart) => chart.resize())
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      disposeCharts()
    }
  }, [insuranceStats, installmentStats, loanStats, riskStats])

  const statsCards = overview
    ? [
        {
          title: '保险业务',
          value: overview.insurance.totalPolicies,
          subtitle: `待处理理赔: ${overview.insurance.pendingClaims}`,
          icon: Shield,
          color: '#409EFF',
          path: '/admin/finance/insurance-products',
        },
        {
          title: '分期业务',
          value: overview.installment.totalOrders,
          subtitle: `逾期率: ${Number(overview.installment.overdueRate || 0).toFixed(2)}%`,
          icon: CreditCard,
          color: '#67C23A',
          path: '/admin/finance/installment-plans',
        },
        {
          title: '商户贷款',
          value: overview.loan.totalLoans,
          subtitle: `逾期率: ${Number(overview.loan.overdueRate || 0).toFixed(2)}%`,
          icon: HandCoins,
          color: '#E6A23C',
          path: '/admin/finance/merchant-loan-products',
        },
        {
          title: '风控管理',
          value: overview.risk.avgCreditScore,
          subtitle: `高风险用户: ${overview.risk.highRiskCount}`,
          icon: AlertTriangle,
          color: '#F56C6C',
          path: '/admin/finance/risk-dashboard',
        },
      ]
    : []

  const pendingItems = overview
    ? [
        ...(overview.insurance.pendingClaims > 0
          ? [
              {
                title: '待处理理赔申请',
                count: overview.insurance.pendingClaims,
                type: 'claim',
                path: '/admin/finance/claim-audit',
              },
            ]
          : []),
        ...(Number(loanStats?.byStatus.find((s) => s.status === 'pending')?.count || 0) > 0
          ? [
              {
                title: '待审核贷款申请',
                count: Number(loanStats?.byStatus.find((s) => s.status === 'pending')?.count || 0),
                type: 'loan',
                path: '/admin/finance/loan-audit',
              },
            ]
          : []),
        ...(overview.risk.highRiskCount > 0
          ? [
              {
                title: '高风险用户预警',
                count: overview.risk.highRiskCount,
                type: 'risk',
                path: '/admin/finance/risk-dashboard',
              },
            ]
          : []),
      ]
    : []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">金融管理概览</h1>
          <p className="mt-1 text-sm text-muted-foreground">平台金融业务数据统计与分析</p>
        </div>
        <Button variant="outline" onClick={fetchData} disabled={loading}>
          <RefreshCw className="mr-2 h-4 w-4" /> 刷新
        </Button>
      </div>

      {loading && !overview ? (
        <div className="flex min-h-96 items-center justify-center text-muted-foreground">加载中...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {statsCards.map((card) => (
              <Card
                key={card.title}
                className="cursor-pointer transition-shadow hover:shadow-lg"
                onClick={() => navigate(card.path)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div
                      className="flex h-14 w-14 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `${card.color}20` }}
                    >
                      <card.icon className="h-6 w-6" style={{ color: card.color }} />
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{card.value}</div>
                      <div className="text-sm text-muted-foreground">{card.title}</div>
                      <div className="text-xs text-muted-foreground">{card.subtitle}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {pendingItems.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">待处理事项</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {pendingItems.map((item) => (
                    <div
                      key={item.title}
                      className="flex cursor-pointer items-center gap-3 rounded-lg bg-muted/50 p-3 transition-colors hover:bg-muted"
                      onClick={() => navigate(item.path)}
                    >
                      <div
                        className={cn(
                          'flex h-10 w-10 items-center justify-center rounded-full text-white',
                          item.type === 'claim' && 'bg-blue-500',
                          item.type === 'loan' && 'bg-yellow-500',
                          item.type === 'risk' && 'bg-red-500'
                        )}
                      >
                        <Bell className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">{item.title}</div>
                        <div className="text-xs text-muted-foreground">{item.count} 条待处理</div>
                      </div>
                      <Badge variant={item.type === 'risk' ? 'destructive' : 'secondary'}>待处理</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Card>
              <CardContent className="p-4">
                <div ref={insuranceRef} className="h-72 w-full" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div ref={installmentRef} className="h-72 w-full" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div ref={loanRef} className="h-72 w-full" />
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div ref={riskRef} className="h-72 w-full" />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">快捷操作</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => navigate('/admin/finance/insurance-products')}>
                  <Shield className="mr-2 h-4 w-4" /> 保险产品管理
                </Button>
                <Button variant="secondary" onClick={() => navigate('/admin/finance/installment-plans')}>
                  <CreditCard className="mr-2 h-4 w-4" /> 分期方案管理
                </Button>
                <Button variant="outline" onClick={() => navigate('/admin/finance/merchant-loan-products')}>
                  <HandCoins className="mr-2 h-4 w-4" /> 贷款产品管理
                </Button>
                <Button variant="destructive" onClick={() => navigate('/admin/finance/risk-dashboard')}>
                  <AlertTriangle className="mr-2 h-4 w-4" /> 风控看板
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
      {riskStats && (
        <div className="text-xs text-muted-foreground">
          信用等级样本数：
          {riskStats.byCreditLevel.reduce((sum, item) => sum + Number(item.count || 0), 0)}
        </div>
      )}
    </div>
  )
}

export default Overview
