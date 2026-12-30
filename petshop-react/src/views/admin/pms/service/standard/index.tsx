import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, Send, Archive } from 'lucide-react'
import {
  getServiceStandards,
  createServiceStandard,
  updateServiceStandard,
  deleteServiceStandard,
  publishServiceStandard,
  archiveServiceStandard,
  getServiceStandardStatistics,
} from '@/api/pms/service-control'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const statusOptions = [
  { label: '草稿', value: 'draft' },
  { label: '已发布', value: 'published' },
  { label: '已归档', value: 'archived' },
]

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    draft: { variant: 'secondary', label: '草稿' },
    published: { variant: 'default', label: '已发布' },
    archived: { variant: 'outline', label: '已归档' },
  }
  return map[status] || { variant: 'outline', label: status || '-' }
}

const defaultForm = { name: '', categoryId: '', version: '1.0', status: 'draft', content: '' }

export default function ServiceStandardPage() {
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
        getServiceStandards({ keyword: filters.keyword || undefined, status: filters.status || undefined }) as any,
        getServiceStandardStatistics() as any,
      ])
      const all: any[] = Array.isArray(res) ? res : res?.list ?? res?.data ?? []
      const filtered = all.filter((item) => {
        if (filters.keyword) {
          const kw = filters.keyword.toLowerCase()
          if (![item.name, item.categoryName].some((v) => String(v ?? '').toLowerCase().includes(kw))) return false
        }
        if (filters.status && item.status !== filters.status) return false
        return true
      })
      const serverPaged = !Array.isArray(res) && (res?.total !== undefined || res?.list !== undefined)
      setList(serverPaged && !filters.keyword && !filters.status ? filtered : filtered.slice((page - 1) * pageSize, page * pageSize))
      setTotal(serverPaged && !filters.keyword && !filters.status ? Number(res?.total ?? filtered.length) : filtered.length)
      setStats(statRes || {})
    } catch (error) {
      toast.error('加载服务标准失败')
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
      name: row.name || '',
      categoryId: row.categoryId ? String(row.categoryId) : '',
      version: row.version || '1.0',
      status: row.status || 'draft',
      content: row.content || '',
    })
    setDialogVisible(true)
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.warning('请输入标准名称')
      return
    }
    const payload = { ...form, categoryId: form.categoryId ? Number(form.categoryId) : undefined }
    try {
      if (isEdit && current) {
        await updateServiceStandard(current.id, payload)
        toast.success('更新成功')
      } else {
        await createServiceStandard(payload)
        toast.success('创建成功')
      }
      setDialogVisible(false)
      setTick((t) => t + 1)
    } catch (error) {
      toast.error(isEdit ? '更新失败' : '创建失败')
    }
  }

  const handleDelete = async (row: any) => {
    if (!window.confirm(`确定删除标准「${row.name}」吗？`)) return
    try {
      await deleteServiceStandard(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const handleAction = async (row: any, action: 'publish' | 'archive') => {
    try {
      if (action === 'publish') await publishServiceStandard(row.id)
      else await archiveServiceStandard(row.id)
      toast.success(action === 'publish' ? '发布成功' : '归档成功')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('操作失败')
    }
  }

  return (
    <div className="pms-service-standard space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: '标准总数', value: stats.total ?? 0 },
          { label: '已发布', value: stats.published ?? 0 },
          { label: '草稿', value: stats.draft ?? 0 },
          { label: '已归档', value: stats.archived ?? 0 },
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
                  placeholder="标准名称/分类"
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
                  {statusOptions.map((opt) => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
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
              <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> 新增标准</Button>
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
                  <th className="px-4 py-3 text-left text-sm font-medium">标准名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">分类</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">版本</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">更新时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : list.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : list.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/50">
                    <td className="px-4 py-3 text-sm">{row.name}</td>
                    <td className="px-4 py-3 text-sm">{row.categoryName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.version || '1.0'}</td>
                    <td className="px-4 py-3"><Badge variant={getStatusBadge(row.status).variant}>{getStatusBadge(row.status).label}</Badge></td>
                    <td className="px-4 py-3 text-sm">{row.updateTime || row.createTime || '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Button size="sm" variant="outline" onClick={() => openEdit(row)}><Edit className="mr-1 h-4 w-4" /> 编辑</Button>
                        {row.status !== 'published' && (
                          <Button size="sm" variant="outline" onClick={() => handleAction(row, 'publish')}>
                            <Send className="mr-1 h-4 w-4" /> 发布
                          </Button>
                        )}
                        {row.status === 'published' && (
                          <Button size="sm" variant="outline" onClick={() => handleAction(row, 'archive')}>
                            <Archive className="mr-1 h-4 w-4" /> 归档
                          </Button>
                        )}
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}><Trash2 className="mr-1 h-4 w-4" /> 删除</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination currentPage={page} pageSize={pageSize} total={total} onPageChange={setPage} onSizeChange={(s) => { setPageSize(s); setPage(1) }} />
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader><DialogTitle>{isEdit ? '编辑标准' : '新增标准'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>标准名称</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="请输入标准名称" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>版本</Label>
                <Input value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} placeholder="如 1.0" />
              </div>
              <div className="space-y-2">
                <Label>状态</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((opt) => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>标准内容</Label>
              <textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                className="min-h-[120px] w-full rounded-md border p-2"
                placeholder="请输入标准内容"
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
