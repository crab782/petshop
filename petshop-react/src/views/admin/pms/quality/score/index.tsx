import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Star } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getScoreRecords,
  getScoreRecordDetail,
  getQualityScoreTrend,
  getScoreStatistics,
} from '@/api/pms/quality-control'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

export default function QualityScorePage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [trend, setTrend] = useState<any[]>([])
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [detail, setDetail] = useState<any>(null)

  const chartDom = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [res, statRes, trendRes] = await Promise.all([
        getScoreRecords({ keyword: keyword || undefined }) as any,
        getScoreStatistics() as any,
        getQualityScoreTrend() as any,
      ])
      const all: any[] = Array.isArray(res) ? res : res?.list ?? res?.data ?? []
      setList(all)
      setTotal(all.length)
      setStats(statRes || {})
      setTrend(Array.isArray(trendRes) ? trendRes : trendRes?.list ?? trendRes?.data ?? [])
    } catch (error) {
      toast.error('加载质量评分失败')
    } finally {
      setLoading(false)
    }
  }, [keyword, tick])

  useEffect(() => { loadData() }, [loadData])

  useEffect(() => {
    if (!chartDom.current) return
    if (chartRef.current) chartRef.current.dispose()
    const chart = echarts.init(chartDom.current)
    chartRef.current = chart
    const option: EChartsOption = {
      title: { text: '评分趋势', left: 'center' },
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: trend.map((i: any) => i.date || i.month || i.period || '') },
      yAxis: { type: 'value' },
      series: [{ name: '评分', type: 'line', smooth: true, data: trend.map((i: any) => Number(i.score ?? i.avgScore ?? i.value ?? 0)) }],
    }
    chart.setOption(option)
    const handler = () => chart.resize()
    window.addEventListener('resize', handler)
    return () => {
      window.removeEventListener('resize', handler)
      chart.dispose()
      chartRef.current = null
    }
  }, [trend])

  const filtered = keyword
    ? list.filter((row) =>
        [row.name, row.merchantName, row.serviceName]
          .map((v) => String(v ?? '').toLowerCase())
          .some((v) => v.includes(keyword.toLowerCase()))
      )
    : list
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const openDetail = async (row: any) => {
    try {
      const res: any = await getScoreRecordDetail(row.id)
      setDetail(res || row)
    } catch {
      setDetail(row)
    }
  }

  return (
    <div className="pms-quality-score space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: '评分记录数', value: stats.total ?? 0 },
          { label: '平均分', value: Number(stats.avgScore ?? 0).toFixed(2) },
          { label: '最高分', value: Number(stats.maxScore ?? 0).toFixed(2) },
          { label: '最低分', value: Number(stats.minScore ?? 0).toFixed(2) },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{item.label}</div>
              <div className="text-2xl font-bold">{item.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card><CardContent className="pt-6"><div ref={chartDom} className="h-[280px] w-full" /></CardContent></Card>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(1) }} placeholder="名称/商家/服务" className="w-60 pl-9" />
            </div>
            <Button variant="outline" onClick={() => setTick((t) => t + 1)}><RefreshCw className="mr-2 h-4 w-4" /> 刷新</Button>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">评分</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">排名</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">评价数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">平均星级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : paged.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : paged.map((row, idx) => (
                  <tr key={row.id ?? idx} className="hover:bg-muted/50">
                    <td className="px-4 py-3 text-sm">{row.name || row.merchantName || row.serviceName || '-'}</td>
                    <td className="px-4 py-3 text-sm font-medium">{Number(row.score ?? 0).toFixed(2)}</td>
                    <td className="px-4 py-3 text-sm">{row.rank ?? '-'}</td>
                    <td className="px-4 py-3 text-sm">{Number(row.totalReviews ?? 0)}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="flex items-center gap-1"><Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />{Number(row.avgRating ?? 0).toFixed(2)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" onClick={() => openDetail(row)}><Eye className="mr-1 h-4 w-4" /> 详情</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination currentPage={page} pageSize={pageSize} total={filtered.length} onPageChange={setPage} onSizeChange={(s) => { setPageSize(s); setPage(1) }} />
          </div>
        </CardContent>
      </Card>

      <Dialog open={Boolean(detail)} onOpenChange={(open) => !open && setDetail(null)}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader><DialogTitle>评分详情</DialogTitle></DialogHeader>
          {detail && (
            <div className="space-y-2 text-sm">
              <div><span className="text-muted-foreground">名称：</span>{detail.name || detail.merchantName || detail.serviceName || '-'}</div>
              <div><span className="text-muted-foreground">评分：</span>{Number(detail.score ?? 0).toFixed(2)}</div>
              <div><span className="text-muted-foreground">排名：</span>{detail.rank ?? '-'}</div>
              <div><span className="text-muted-foreground">评价数：</span>{Number(detail.totalReviews ?? 0)}</div>
              <div><span className="text-muted-foreground">平均星级：</span>{Number(detail.avgRating ?? 0).toFixed(2)}</div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDetail(null)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
