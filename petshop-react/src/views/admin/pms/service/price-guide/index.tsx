import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2 } from 'lucide-react'
import {
  getPriceGuides,
  createPriceGuide,
  updatePriceGuide,
  deletePriceGuide,
  updatePriceGuideStatus,
  getPriceGuideStatistics,
} from '@/api/pms/service-control'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const defaultForm = {
  serviceName: '',
  merchantName: '',
  price: 0,
  unit: '次',
  status: 'active',
  description: '',
}

export default function PriceGuidePage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [filters, setFilters] = useState({ keyword: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [dialogVisible, setDialogVisible] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [current, setCurrent] = useState<any>(null)
  const [form, setForm] = useState<any>(defaultForm)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [res, statRes] = await Promise.all([
        getPriceGuides({ keyword: filters.keyword || undefined, status: filters.status || undefined }) as any,
        getPriceGuideStatistics() as any,
      ])
      const all: any[] = Array.isArray(res) ? res : res?.list ?? res?.data ?? []
      const filtered = all.filter((item) => {
        if (filters.keyword) {
          const kw = filters.keyword.toLowerCase()
          if (![item.serviceName, item.merchantName].some((v) => String(v ?? '').toLowerCase().includes(kw))) return false
        }
        if (filters.status && item.status !== filters.status) return false
        return true
      })
      const serverPaged = !Array.isArray(res) && (res?.total !== undefined || res?.list !== undefined)
      setList(serverPaged && !filters.keyword && !filters.status ? filtered : filtered.slice((page - 1) * pageSize, page * pageSize))
      setTotal(serverPaged && !filters.keyword && !filters.status ? Number(res?.total ?? filtered.length) : filtered.length)
      setStats(statRes || {})
    } catch (error) {
      toast.error('加载价格指南失败')
    } finally {
      setLoading(false)
    }
  }, [filters, page, pageSize, tick])

  useEffect(() => { loadData() }, [loadData])

  const openCreate = () => {
    setIsEdit(false)
    setCurrent(null)
    setForm({ ...defaultForm })
    setDialogVisible(true)
  }

  const openEdit = (row: any) => {
    setIsEdit(true)
    setCurrent(row)
    setForm({
      serviceName: row.serviceName || '',
      merchantName: row.merchantName || '',
      price: Number(row.price ?? row.minPrice ?? 0),
      unit: row.unit || '次',
      status: row.status || 'active',
      description: row.description || '',
    })
    setDialogVisible(true)
  }

  const handleSubmit = async () => {
    if (!form.serviceName.trim()) {
      toast.warning('请输入服务项目名称')
      return
    }
    const payload = { ...form, price: Number(form.price) || 0 }
    try {
      if (isEdit && current) {
        await updatePriceGuide(current.id, payload)
        toast.success('更新成功')
      } else {
        await createPriceGuide(payload)
        toast.success('创建成功')
      }
      setDialogVisible(false)
      setTick((t) => t + 1)
    } catch (error) {
      toast.error(isEdit ? '更新失败' : '创建失败')
    }
  }

  const handleDelete = async (row: any) => {
    if (!window.confirm(`确定删除「${row.serviceName || row.id}」吗？`)) return
    try {
      await deletePriceGuide(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const handleToggle = async (row: any) => {
    const active = row.status === 'active' || row.status === 'enabled'
    try {
      await updatePriceGuideStatus(row.id, active ? 'inactive' : 'active')
      toast.success(active ? '已停用' : '已启用')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('状态更新失败')
    }
  }

  return (
    <div className="pms-price-guide space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: '价格条目', value: stats.total ?? 0 },
          { label: '启用中', value: stats.active ?? 0 },
          { label: '已停用', value: stats.inactive ?? 0 },
          { label: '平均价格', value: `¥${Number(stats.avgPrice ?? 0).toFixed(2)}` },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{item.label}</div>
              <div className="text-2xl font-bold">{item.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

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
                  value={filters.keyword}
                  onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
                  onKeyUp={(e) => e.key === 'Enter' && (setPage(1), setTick((t) => t + 1))}
                  placeholder="服务/商家"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select value={filters.status || 'all'} onValueChange={(v) => { setFilters({ ...filters, status: v === 'all' ? '' : v }); setPage(1) }}>
                <SelectTrigger><SelectValue placeholder="全部" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="active">启用</SelectItem>
                  <SelectItem value="inactive">停用</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={() => { setPage(1); setTick((t) => t + 1) }}><Search className="mr-2 h-4 w-4" /> 搜索</Button>
              <Button variant="outline" onClick={() => { setFilters({ keyword: '', status: '' }); setPage(1); setTick((t) => t + 1) }}>
                <RefreshCw className="mr-2 h-4 w-4" /> 重置
              </Button>
            </div>
            <div className="flex items-end justify-end">
              <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> 新增价格</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">服务项目</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">商家</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">价格</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">单位</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">说明</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : list.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : list.map((row) => {
                  const active = row.status === 'active' || row.status === 'enabled'
                  return (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.serviceName || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.merchantName || '-'}</td>
                      <td className="px-4 py-3 text-sm">¥{Number(row.price ?? row.minPrice ?? 0).toFixed(2)}</td>
                      <td className="px-4 py-3 text-sm">{row.unit || '-'}</td>
                      <td className="px-4 py-3"><Badge variant={active ? 'default' : 'secondary'}>{active ? '启用' : '停用'}</Badge></td>
                      <td className="max-w-[220px] truncate px-4 py-3 text-sm">{row.description || '-'}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => openEdit(row)}><Edit className="mr-1 h-4 w-4" /> 编辑</Button>
                          <Button size="sm" variant="outline" onClick={() => handleToggle(row)}>{active ? '停用' : '启用'}</Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}><Trash2 className="mr-1 h-4 w-4" /> 删除</Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination currentPage={page} pageSize={pageSize} total={total} onPageChange={setPage} onSizeChange={(s) => { setPageSize(s); setPage(1) }} />
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>{isEdit ? '编辑价格指南' : '新增价格指南'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>服务项目名称</Label>
              <Input value={form.serviceName} onChange={(e) => setForm({ ...form, serviceName: e.target.value })} placeholder="请输入服务项目名称" />
            </div>
            <div className="space-y-2">
              <Label>商家</Label>
              <Input value={form.merchantName} onChange={(e) => setForm({ ...form, merchantName: e.target.value })} placeholder="请输入商家名称" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>价格 (元)</Label>
                <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
              </div>
              <div className="space-y-2">
                <Label>单位</Label>
                <Input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="次" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">启用</SelectItem>
                  <SelectItem value="inactive">停用</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>说明</Label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="min-h-[80px] w-full rounded-md border p-2"
                placeholder="请输入说明"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button onClick={handleSubmit}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
