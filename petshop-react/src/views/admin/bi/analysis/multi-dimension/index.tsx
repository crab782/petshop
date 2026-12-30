import { useState } from 'react'
import { toast } from 'sonner'
import { Search } from 'lucide-react'
import {
  analyzeByTimeDimension,
  analyzeByRegionDimension,
  analyzeByCategoryDimension,
  analyzeByUserDimension,
  customDimensionAnalysis,
  drillDownAnalysis,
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

const dimensionTypes = [
  { key: 'time', label: '时间维度' },
  { key: 'region', label: '地域维度' },
  { key: 'category', label: '分类维度' },
  { key: 'user', label: '用户维度' },
  { key: 'custom', label: '自定义维度' },
]

const timeDimensionOptions = [
  { label: '按日', value: 'day' },
  { label: '按周', value: 'week' },
  { label: '按月', value: 'month' },
]

const regionLevelOptions = [
  { label: '省份', value: 'province' },
  { label: '城市', value: 'city' },
  { label: '区县', value: 'district' },
]

const categoryTypeOptions = [
  { label: '一级分类', value: 'primary' },
  { label: '二级分类', value: 'secondary' },
]

const userTypeOptions = [
  { label: '新用户', value: 'new' },
  { label: '老用户', value: 'old' },
  { label: '活跃用户', value: 'active' },
]

export default function BiAnalysisMultiDimensionPage() {
  const [dimensionType, setDimensionType] = useState('time')
  const [metrics, setMetrics] = useState('sales,orders,users')
  const [startDate, setStartDate] = useState(defaultStart)
  const [endDate, setEndDate] = useState(defaultEnd)
  const [timeDimension, setTimeDimension] = useState('day')
  const [regionLevel, setRegionLevel] = useState('province')
  const [categoryType, setCategoryType] = useState('primary')
  const [userType, setUserType] = useState('new')
  const [dimensions, setDimensions] = useState('')
  const [customStartDate, setCustomStartDate] = useState('')
  const [customEndDate, setCustomEndDate] = useState('')
  const [customRegion, setCustomRegion] = useState('')

  const [drillDimension, setDrillDimension] = useState('')
  const [drillValue, setDrillValue] = useState('')
  const [drillMetrics, setDrillMetrics] = useState('sales,orders,users')

  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>({})
  const [drillResult, setDrillResult] = useState<any>({})

  const analyze = async () => {
    if (!metrics.trim()) {
      toast.warning('请输入指标')
      return
    }
    setLoading(true)
    try {
      let res: any = {}
      if (dimensionType === 'time') {
        if (!startDate || !endDate) {
          toast.warning('请选择开始日期和结束日期')
          return
        }
        res = await analyzeByTimeDimension({
          dimension: timeDimension,
          startDate,
          endDate,
          metrics: metrics.trim(),
        })
      } else if (dimensionType === 'region') {
        res = await analyzeByRegionDimension({ regionLevel, metrics: metrics.trim() })
      } else if (dimensionType === 'category') {
        res = await analyzeByCategoryDimension({ categoryType, metrics: metrics.trim() })
      } else if (dimensionType === 'user') {
        res = await analyzeByUserDimension({ userType, metrics: metrics.trim() })
      } else {
        if (!dimensions.trim()) {
          toast.warning('请输入自定义维度')
          return
        }
        const extra: Record<string, any> = {}
        if (customStartDate) extra.startDate = customStartDate
        if (customEndDate) extra.endDate = customEndDate
        if (customRegion.trim()) extra.region = customRegion.trim()
        res = await customDimensionAnalysis({
          dimensions: dimensions.trim(),
          metrics: metrics.trim(),
          ...extra,
        })
      }
      setResult(res || {})
    } catch {
      toast.error('多维分析失败')
    } finally {
      setLoading(false)
    }
  }

  const drillDown = async () => {
    if (!drillDimension.trim() || !drillValue.trim() || !drillMetrics.trim()) {
      toast.warning('请填写下钻维度、维度值和指标')
      return
    }
    setLoading(true)
    try {
      const res = await drillDownAnalysis({
        dimension: drillDimension.trim(),
        value: drillValue.trim(),
        metrics: drillMetrics.trim(),
      })
      setDrillResult(res || {})
    } catch {
      toast.error('下钻分析失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {dimensionTypes.map((t) => (
              <Button
                key={t.key}
                variant={dimensionType === t.key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setDimensionType(t.key)}
              >
                {t.label}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>分析指标（逗号分隔）</Label>
              <Input
                value={metrics}
                onChange={(e) => setMetrics(e.target.value)}
                placeholder="sales,orders,users"
              />
            </div>

            {dimensionType === 'time' && (
              <>
                <div className="space-y-2">
                  <Label>开始日期</Label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>结束日期</Label>
                  <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>时间粒度</Label>
                  <Select value={timeDimension} onValueChange={setTimeDimension}>
                    <SelectTrigger>
                      <SelectValue placeholder="选择时间粒度" />
                    </SelectTrigger>
                    <SelectContent>
                      {timeDimensionOptions.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                          {o.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            {dimensionType === 'region' && (
              <div className="space-y-2">
                <Label>地域层级</Label>
                <Select value={regionLevel} onValueChange={setRegionLevel}>
                  <SelectTrigger>
                    <SelectValue placeholder="选择地域层级" />
                  </SelectTrigger>
                  <SelectContent>
                    {regionLevelOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {dimensionType === 'category' && (
              <div className="space-y-2">
                <Label>分类类型</Label>
                <Select value={categoryType} onValueChange={setCategoryType}>
                  <SelectTrigger>
                    <SelectValue placeholder="选择分类类型" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryTypeOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {dimensionType === 'user' && (
              <div className="space-y-2">
                <Label>用户类型</Label>
                <Select value={userType} onValueChange={setUserType}>
                  <SelectTrigger>
                    <SelectValue placeholder="选择用户类型" />
                  </SelectTrigger>
                  <SelectContent>
                    {userTypeOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {dimensionType === 'custom' && (
              <>
                <div className="space-y-2">
                  <Label>自定义维度（逗号分隔）</Label>
                  <Input
                    value={dimensions}
                    onChange={(e) => setDimensions(e.target.value)}
                    placeholder="例如：region,category"
                  />
                </div>
                <div className="space-y-2">
                  <Label>开始日期（可选）</Label>
                  <Input type="date" value={customStartDate} onChange={(e) => setCustomStartDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>结束日期（可选）</Label>
                  <Input type="date" value={customEndDate} onChange={(e) => setCustomEndDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>地域过滤（可选）</Label>
                  <Input
                    value={customRegion}
                    onChange={(e) => setCustomRegion(e.target.value)}
                    placeholder="例如：北京市"
                  />
                </div>
              </>
            )}
          </div>

          <div>
            <Button onClick={analyze} disabled={loading}>
              <Search className="mr-1 h-4 w-4" /> 开始分析
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">分析结果</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="rounded-lg border px-4 py-8 text-center text-muted-foreground">加载中...</div>
          ) : (
            <MapDataTable title="多维分析结果" data={result} />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">下钻分析</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>下钻维度</Label>
              <Input
                value={drillDimension}
                onChange={(e) => setDrillDimension(e.target.value)}
                placeholder="例如：region"
              />
            </div>
            <div className="space-y-2">
              <Label>维度值</Label>
              <Input
                value={drillValue}
                onChange={(e) => setDrillValue(e.target.value)}
                placeholder="例如：北京市"
              />
            </div>
            <div className="space-y-2">
              <Label>指标（逗号分隔）</Label>
              <Input
                value={drillMetrics}
                onChange={(e) => setDrillMetrics(e.target.value)}
                placeholder="sales,orders,users"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={drillDown} disabled={loading}>
                <Search className="mr-1 h-4 w-4" /> 下钻分析
              </Button>
            </div>
          </div>
          <MapDataTable title="下钻结果" data={drillResult} />
        </CardContent>
      </Card>
    </div>
  )
}
