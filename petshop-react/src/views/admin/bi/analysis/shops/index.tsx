import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw } from 'lucide-react'
import {
  getShopActivityAnalysis,
  getShopRanking,
  getShopQualityAnalysis,
  getShopHealthScore,
  compareShops,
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

const metricOptions = [
  { label: '销售额', value: 'sales' },
  { label: '订单数', value: 'orders' },
  { label: '评分', value: 'rating' },
  { label: '活跃度', value: 'activity' },
]

export default function BiAnalysisShopsPage() {
  const [startDate, setStartDate] = useState(defaultStart)
  const [endDate, setEndDate] = useState(defaultEnd)
  const [limit, setLimit] = useState('10')
  const [merchantId, setMerchantId] = useState('')
  const [compareIds, setCompareIds] = useState('')
  const [metric, setMetric] = useState('sales')

  const [loading, setLoading] = useState(false)
  const [activity, setActivity] = useState<any>({})
  const [ranking, setRanking] = useState<any>({})
  const [quality, setQuality] = useState<any>({})
  const [health, setHealth] = useState<any>({})
  const [compareResult, setCompareResult] = useState<any>({})
  const [tick, setTick] = useState(0)

  const load = useCallback(async () => {
    if (!startDate || !endDate) {
      toast.warning('请选择开始日期和结束日期')
      return
    }
    setLoading(true)
    try {
      const limitNum = Number(limit)
      const [activityRes, rankingRes] = await Promise.all([
        getShopActivityAnalysis({ startDate, endDate }).catch(() => ({})),
        getShopRanking({
          startDate,
          endDate,
          limit: Number.isFinite(limitNum) && limitNum > 0 ? Math.floor(limitNum) : undefined,
        }).catch(() => ({})),
      ])
      setActivity(activityRes || {})
      setRanking(rankingRes || {})
    } catch {
      toast.error('加载商家分析失败')
    } finally {
      setLoading(false)
    }
  }, [startDate, endDate, limit, tick])

  useEffect(() => {
    load()
  }, [load])

  const queryShop = async () => {
    const id = Number(merchantId)
    if (!merchantId || !Number.isFinite(id) || id <= 0) {
      toast.warning('请输入有效的商家 ID')
      return
    }
    setLoading(true)
    try {
      const [qualityRes, healthRes] = await Promise.all([
        getShopQualityAnalysis(id).catch(() => ({})),
        getShopHealthScore(id).catch(() => ({})),
      ])
      setQuality(qualityRes || {})
      setHealth(healthRes || {})
    } catch {
      toast.error('查询商家质量失败')
    } finally {
      setLoading(false)
    }
  }

  const doCompare = async () => {
    const ids = compareIds.trim()
    if (!ids) {
      toast.warning('请输入商家 ID，多个用逗号分隔')
      return
    }
    setLoading(true)
    try {
      const res = await compareShops({ merchantIds: ids, metric })
      setCompareResult(res || {})
    } catch {
      toast.error('商家对比失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>开始日期</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>结束日期</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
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
            <CardTitle className="text-base">商家活跃分析</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && Object.keys(activity).length === 0 ? (
              <div className="rounded-lg border px-4 py-8 text-center text-muted-foreground">加载中...</div>
            ) : (
              <MapDataTable title="活跃分析结果" data={activity} />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">商家排行</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && Object.keys(ranking).length === 0 ? (
              <div className="rounded-lg border px-4 py-8 text-center text-muted-foreground">加载中...</div>
            ) : (
              <MapDataTable title="商家排行结果" data={ranking} />
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">商家质量与健康评分</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-2 md:col-span-2">
              <Label>商家 ID</Label>
              <Input
                value={merchantId}
                onChange={(e) => setMerchantId(e.target.value)}
                placeholder="请输入商家 ID"
                onKeyUp={(e) => e.key === 'Enter' && queryShop()}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={queryShop} disabled={loading}>
                <Search className="mr-1 h-4 w-4" /> 查询商家
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <MapDataTable title="商家质量分析" data={quality} />
            <MapDataTable title="商家健康评分" data={health} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">商家对比</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-2 md:col-span-2">
              <Label>商家 ID 列表（逗号分隔）</Label>
              <Input
                value={compareIds}
                onChange={(e) => setCompareIds(e.target.value)}
                placeholder="例如：1001,1002,1003"
              />
            </div>
            <div className="space-y-2">
              <Label>对比指标</Label>
              <Select value={metric} onValueChange={setMetric}>
                <SelectTrigger>
                  <SelectValue placeholder="选择指标" />
                </SelectTrigger>
                <SelectContent>
                  {metricOptions.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={doCompare} disabled={loading}>
                <Search className="mr-1 h-4 w-4" /> 开始对比
              </Button>
            </div>
          </div>
          <MapDataTable title="商家对比结果" data={compareResult} />
        </CardContent>
      </Card>
    </div>
  )
}
