import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw } from 'lucide-react'
import {
  getHotSellingProducts,
  getSlowMovingProducts,
  getProductAbcClassification,
  getProductInventoryTurnover,
  getProductSalesTrend,
  getProductProfit,
} from '@/api/bi/analysis'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { MapDataTable } from '../../components/utils'

const fmtDate = (d: Date) => d.toISOString().slice(0, 10)
const defaultEnd = () => fmtDate(new Date())
const defaultStart = () => {
  const d = new Date()
  d.setDate(d.getDate() - 30)
  return fmtDate(d)
}

const periodOptions = [
  { label: '按日', value: 'day' },
  { label: '按周', value: 'week' },
  { label: '按月', value: 'month' },
]

export default function BiAnalysisProductsPage() {
  const [startDate, setStartDate] = useState(defaultStart)
  const [endDate, setEndDate] = useState(defaultEnd)
  const [category, setCategory] = useState('')
  const [limit, setLimit] = useState('10')
  const [productId, setProductId] = useState('')
  const [period, setPeriod] = useState('day')

  const [loading, setLoading] = useState(false)
  const [hotSelling, setHotSelling] = useState<any>({})
  const [slowMoving, setSlowMoving] = useState<any>({})
  const [abc, setAbc] = useState<any>({})
  const [turnover, setTurnover] = useState<any>({})
  const [salesTrend, setSalesTrend] = useState<any>({})
  const [profit, setProfit] = useState<any>({})
  const [tick, setTick] = useState(0)

  const load = useCallback(async () => {
    if (!startDate || !endDate) {
      toast.warning('请选择开始日期和结束日期')
      return
    }
    setLoading(true)
    try {
      const limitNum = Number(limit)
      const limitParam = Number.isFinite(limitNum) && limitNum > 0 ? Math.floor(limitNum) : undefined
      const [hotRes, slowRes, abcRes, turnoverRes] = await Promise.all([
        getHotSellingProducts({ limit: limitParam }).catch(() => ({})),
        getSlowMovingProducts({ limit: limitParam }).catch(() => ({})),
        getProductAbcClassification({ category: category || undefined }).catch(() => ({})),
        getProductInventoryTurnover({ startDate, endDate }).catch(() => ({})),
      ])
      setHotSelling(hotRes || {})
      setSlowMoving(slowRes || {})
      setAbc(abcRes || {})
      setTurnover(turnoverRes || {})
    } catch {
      toast.error('加载商品分析失败')
    } finally {
      setLoading(false)
    }
  }, [startDate, endDate, category, limit, tick])

  useEffect(() => {
    load()
  }, [load])

  const queryProduct = async () => {
    const id = Number(productId)
    if (!productId || !Number.isFinite(id) || id <= 0) {
      toast.warning('请输入有效的商品 ID')
      return
    }
    setLoading(true)
    try {
      const [trendRes, profitRes] = await Promise.all([
        getProductSalesTrend(id, { startDate, endDate, period }).catch(() => ({})),
        getProductProfit(id, { startDate, endDate }).catch(() => ({})),
      ])
      setSalesTrend(trendRes || {})
      setProfit(profitRes || {})
    } catch {
      toast.error('查询商品销售趋势失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            <div className="space-y-2">
              <Label>开始日期</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>结束日期</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>商品分类</Label>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="分类标识" />
            </div>
            <div className="space-y-2">
              <Label>排行数量</Label>
              <Input value={limit} onChange={(e) => setLimit(e.target.value)} placeholder="默认 10" />
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={() => setTick((t) => t + 1)} disabled={loading}>
                <Search className="mr-1 h-4 w-4" /> 查询
              </Button>
              <Button variant="outline" onClick={() => setTick((t) => t + 1)} disabled={loading}>
                <RefreshCw className="mr-1 h-4 w-4" /> 刷新
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">热销商品</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && Object.keys(hotSelling).length === 0 ? (
              <div className="rounded-lg border px-4 py-8 text-center text-muted-foreground">加载中...</div>
            ) : (
              <MapDataTable title="热销商品" data={hotSelling} />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">滞销商品</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && Object.keys(slowMoving).length === 0 ? (
              <div className="rounded-lg border px-4 py-8 text-center text-muted-foreground">加载中...</div>
            ) : (
              <MapDataTable title="滞销商品" data={slowMoving} />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">商品 ABC 分类</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && Object.keys(abc).length === 0 ? (
              <div className="rounded-lg border px-4 py-8 text-center text-muted-foreground">加载中...</div>
            ) : (
              <MapDataTable title="ABC 分类" data={abc} />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">商品库存周转</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && Object.keys(turnover).length === 0 ? (
              <div className="rounded-lg border px-4 py-8 text-center text-muted-foreground">加载中...</div>
            ) : (
              <MapDataTable title="库存周转" data={turnover} />
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">单个商品销售趋势与利润</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>商品 ID</Label>
              <Input
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                placeholder="请输入商品 ID"
                onKeyUp={(e) => e.key === 'Enter' && queryProduct()}
              />
            </div>
            <div className="space-y-2">
              <Label>趋势周期</Label>
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger>
                  <SelectValue placeholder="选择周期" />
                </SelectTrigger>
                <SelectContent>
                  {periodOptions.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={queryProduct} disabled={loading}>
                <Search className="mr-1 h-4 w-4" /> 查询商品
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <MapDataTable title="销售趋势" data={salesTrend} />
            <MapDataTable title="商品利润" data={profit} />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
