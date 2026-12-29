import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { Award, Search, RefreshCw, Edit } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface ShopLevel {
  id: number
  shopName: string
  merchantName: string
  currentLevel: string
  score: number
  upgradeProgress: number
  benefits: string[]
}

const ShopLevel = () => {
  const [tableData, setTableData] = useState<ShopLevel[]>([])
  const [loading, setLoading] = useState(false)
  const [searchForm, setSearchForm] = useState({ shopName: '', level: '' })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [currentShop, setCurrentShop] = useState<ShopLevel | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/shop/level')
      if (!response.ok) throw new Error('获取数据失败')
      const res = await response.json()
      if (res.code === 0) {
        setTableData(res.data.records || [])
      }
    } catch (error) {
      toast.error('获取数据失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchDataRef = useRef(fetchData)
  fetchDataRef.current = fetchData

  const handleSearch = () => { fetchDataRef.current() }
  const handleReset = () => { setSearchForm({ shopName: '', level: '' }); handleSearch() }
  const handleViewDetail = (row: ShopLevel) => { setCurrentShop(row); setDialogVisible(true) }
  const handleAdjustLevel = () => { toast.info('调整等级功能待实现') }

  useEffect(() => { fetchDataRef.current() }, [])

  const getLevelBadge = (level: string) => {
    const levels: Record<string, { className: string; label: string }> = {
      'diamond': { className: 'bg-purple-100 text-purple-800', label: '钻石' },
      'gold': { className: 'bg-yellow-100 text-yellow-800', label: '金牌' },
      'silver': { className: 'bg-gray-100 text-gray-800', label: '银牌' },
      'bronze': { className: 'bg-orange-100 text-orange-800', label: '铜牌' }
    }
    const config = levels[level] || { className: '', label: level }
    return <Badge className={config.className}>{config.label}</Badge>
  }

  return (
    <div className="p-5">
      <Card>
        <CardHeader><CardTitle className="text-lg font-bold">店铺等级管理</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">店铺名称</label>
              <Input value={searchForm.shopName} onChange={(e) => setSearchForm(prev => ({ ...prev, shopName: e.target.value }))} placeholder="请输入店铺名称" className="w-48" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">等级</label>
              <Select value={searchForm.level} onValueChange={(value) => setSearchForm(prev => ({ ...prev, level: value }))}>
                <SelectTrigger className="w-32"><SelectValue placeholder="请选择" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="diamond">钻石</SelectItem>
                  <SelectItem value="gold">金牌</SelectItem>
                  <SelectItem value="silver">银牌</SelectItem>
                  <SelectItem value="bronze">铜牌</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSearch}><Search className="w-4 h-4 mr-2" />搜索</Button>
              <Button variant="outline" onClick={handleReset}><RefreshCw className="w-4 h-4 mr-2" />重置</Button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">店铺名称</th>
                  <th className="px-4 py-3 text-left font-medium">商家名称</th>
                  <th className="px-4 py-3 text-center font-medium">当前等级</th>
                  <th className="px-4 py-3 text-center font-medium">评分</th>
                  <th className="px-4 py-3 text-center font-medium">升级进度</th>
                  <th className="px-4 py-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : tableData.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : (
                  tableData.map((row) => (
                    <tr key={row.id} className="border-t hover:bg-muted/50">
                      <td className="px-4 py-3">{row.shopName}</td>
                      <td className="px-4 py-3">{row.merchantName}</td>
                      <td className="px-4 py-3 text-center">{getLevelBadge(row.currentLevel)}</td>
                      <td className="px-4 py-3 text-center"><span className="font-bold">{row.score}</span> 分</td>
                      <td className="px-4 py-3 text-center">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-primary h-2 rounded-full" style={{ width: `${row.upgradeProgress}%` }}></div>
                        </div>
                        <span className="text-xs text-muted-foreground">{row.upgradeProgress}%</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleViewDetail(row)}>详情</Button>
                          <Button variant="outline" size="sm" onClick={handleAdjustLevel}><Edit className="w-3 h-3 mr-1" />调整</Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader><DialogTitle>店铺等级详情</DialogTitle></DialogHeader>
          {currentShop && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1"><label className="text-sm text-muted-foreground">店铺名称</label><p className="text-sm font-medium">{currentShop.shopName}</p></div>
                <div className="space-y-1"><label className="text-sm text-muted-foreground">商家名称</label><p className="text-sm font-medium">{currentShop.merchantName}</p></div>
                <div className="space-y-1"><label className="text-sm text-muted-foreground">当前等级</label>{getLevelBadge(currentShop.currentLevel)}</div>
                <div className="space-y-1"><label className="text-sm text-muted-foreground">评分</label><p className="text-sm font-bold">{currentShop.score} 分</p></div>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground">等级权益</label>
                <div className="flex flex-wrap gap-2">
                  {currentShop.benefits?.map((benefit, index) => (
                    <Badge key={index} variant="outline">{benefit}</Badge>
                  ))}
                </div>
              </div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDialogVisible(false)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ShopLevel
