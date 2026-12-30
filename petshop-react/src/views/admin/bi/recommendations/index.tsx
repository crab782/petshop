import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Search, RefreshCw, Download, Eye, Sparkles } from 'lucide-react'
import { generateRecommendations, getRecommendations } from '@/api/bi/recommendations'
import type { Recommendation } from '@/api/bi/recommendations'
import { exportCsv, formatDateTime, StatusBadge, toList, toTotal } from '../components/utils'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { DataPagination } from '@/components/business/DataPagination'

const typeOptions = [
  { value: 'operational', label: '运营建议' },
  { value: 'marketing', label: '营销建议' },
  { value: 'product_optimization', label: '商品优化' },
  { value: 'shop_management', label: '门店管理' },
]

const domainOptions = [
  { value: 'sales', label: '销售' },
  { value: 'user', label: '用户' },
  { value: 'product', label: '商品' },
  { value: 'operation', label: '运营' },
]

const statusOptions = [
  { value: 'pending', label: '待处理' },
  { value: 'adopted', label: '已采纳' },
  { value: 'rejected', label: '已拒绝' },
  { value: 'expired', label: '已过期' },
]

export default function BiRecommendationsPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [list, setList] = useState<Recommendation[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [filters, setFilters] = useState({ type: 'all', businessDomain: 'all', status: 'all' })
  const [tick, setTick] = useState(0)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getRecommendations({
        current: page,
        size: pageSize,
        type: filters.type === 'all' ? undefined : filters.type,
        businessDomain: filters.businessDomain === 'all' ? undefined : filters.businessDomain,
        status: filters.status === 'all' ? undefined : filters.status,
      })
      setList(toList(res) as Recommendation[])
      setTotal(toTotal(res, toList(res).length))
    } catch {
      toast.error('加载建议列表失败')
    } finally {
      setLoading(false)
    }
  }, [filters, page, pageSize, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      await generateRecommendations()
      toast.success('建议生成成功')
      setPage(1)
      setTick((t) => t + 1)
    } catch {
      toast.error('生成建议失败')
    } finally {
      setGenerating(false)
    }
  }

  const handleExport = () => {
    if (list.length === 0) {
      toast.warning('暂无可导出的数据')
      return
    }
    exportCsv(
      '决策建议',
      ['标题', '推荐类型', '业务域', '优先级', '状态', '生成时间', '预期影响'],
      list.map((r) => [
        r.title || '',
        r.recommendationType || '',
        r.businessDomain || '',
        r.priorityLevel || '',
        r.status || '',
        r.generatedAt ? formatDateTime(r.generatedAt) : '',
        r.expectedImpact || '',
      ])
    )
    toast.success('导出成功')
  }

  const typeLabel = (v?: string) => typeOptions.find((o) => o.value === v)?.label || v || '-'
  const statusLabel = (v?: string) => statusOptions.find((o) => o.value === v)?.label || v || '-'

  return (
    <div className="bi-recommendations space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <Select
              value={filters.type}
              onValueChange={(v) => {
                setFilters({ ...filters, type: v })
                setPage(1)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="全部类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                {typeOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={filters.businessDomain}
              onValueChange={(v) => {
                setFilters({ ...filters, businessDomain: v })
                setPage(1)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="全部业务域" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部业务域</SelectItem>
                {domainOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={filters.status}
              onValueChange={(v) => {
                setFilters({ ...filters, status: v })
                setPage(1)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="全部状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                {statusOptions.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => {
                  setPage(1)
                  setTick((t) => t + 1)
                }}
              >
                <Search className="mr-2 h-4 w-4" /> 搜索
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setFilters({ type: 'all', businessDomain: 'all', status: 'all' })
                  setPage(1)
                  setTick((t) => t + 1)
                }}
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={handleGenerate} disabled={generating}>
                <Sparkles className="mr-2 h-4 w-4" /> {generating ? '生成中...' : '生成建议'}
              </Button>
              <Button variant="outline" onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" /> 导出 CSV
              </Button>
            </div>
            <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
              <RefreshCw className="mr-2 h-4 w-4" /> 刷新
            </Button>
          </div>

          <div className="overflow-auto rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">标题</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">推荐类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">业务域</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">优先级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">预期影响</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">生成时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : list.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  list.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.title || '-'}</td>
                      <td className="px-4 py-3 text-sm">{typeLabel(row.recommendationType)}</td>
                      <td className="px-4 py-3 text-sm">
                        {domainOptions.find((d) => d.value === row.businessDomain)?.label || row.businessDomain || '-'}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge value={row.priorityLevel || '-'} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge value={statusLabel(row.status)} />
                      </td>
                      <td className="max-w-xs truncate px-4 py-3 text-sm">{row.expectedImpact || '-'}</td>
                      <td className="px-4 py-3 text-sm">{formatDateTime(row.generatedAt)}</td>
                      <td className="px-4 py-3">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/admin/bi/recommendations/${row.id}`)}
                        >
                          <Eye className="mr-1 h-4 w-4" /> 查看详情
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
              onSizeChange={(s) => {
                setPageSize(s)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
