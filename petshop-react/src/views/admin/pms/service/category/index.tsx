import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2 } from 'lucide-react'
import {
  getServiceCategories,
  createServiceCategory,
  updateServiceCategory,
  deleteServiceCategory,
  updateServiceCategoryStatus,
  getServiceCategoryStatistics,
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
  name: '',
  code: '',
  parentId: '',
  sort: 0,
  icon: '',
  status: 'active',
  description: '',
}

export default function ServiceCategoryPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [keyword, setKeyword] = useState('')
  const [appliedKeyword, setAppliedKeyword] = useState('')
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
      const [res, statRes] = await Promise.all([getServiceCategories() as any, getServiceCategoryStatistics() as any])
      const all: any[] = Array.isArray(res) ? res : res?.list ?? res?.data ?? []
      const filtered = appliedKeyword
        ? all.filter((item) => [item.name, item.code].some((v) => String(v ?? '').toLowerCase().includes(appliedKeyword.toLowerCase())))
        : all
      setList(filtered.slice((page - 1) * pageSize, page * pageSize))
      setTotal(filtered.length)
      setStats(statRes || {})
    } catch (error) {
      toast.error('加载服务分类失败')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }, [appliedKeyword, page, pageSize, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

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
      code: row.code || '',
      parentId: row.parentId ? String(row.parentId) : '',
      sort: row.sort ?? 0,
      icon: row.icon || '',
      status: row.status || 'active',
      description: row.description || '',
    })
    setDialogVisible(true)
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.warning('请输入分类名称')
      return
    }
    const payload = {
      ...form,
      parentId: form.parentId ? Number(form.parentId) : null,
      sort: Number(form.sort) || 0,
    }
    try {
      if (isEdit && current) {
        await updateServiceCategory(current.id, payload)
        toast.success('更新成功')
      } else {
        await createServiceCategory(payload)
        toast.success('创建成功')
      }
      setDialogVisible(false)
      setTick((t) => t + 1)
    } catch (error) {
      toast.error(isEdit ? '更新失败' : '创建失败')
    }
  }

  const handleDelete = async (row: any) => {
    const hasChildren = list.some((item) => Number(item.parentId) === Number(row.id))
    if (hasChildren) {
      toast.warning('该分类下存在子分类，无法删除')
      return
    }
    if (!window.confirm(`确定删除分类「${row.name}」吗？`)) return
    try {
      await deleteServiceCategory(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const handleToggleStatus = async (row: any) => {
    const next = row.status === 'active' || !row.status ? 'inactive' : 'active'
    try {
      await updateServiceCategoryStatus(row.id, next)
      toast.success(next === 'active' ? '已启用' : '已禁用')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('状态更新失败')
    }
  }

  return (
    <div className="pms-service-category space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          { label: '分类总数', value: stats.total ?? 0 },
          { label: '启用中', value: stats.enabled ?? 0 },
          { label: '已禁用', value: stats.disabled ?? 0 },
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-lg">服务分类</CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyUp={(e) => e.key === 'Enter' && (setPage(1), setAppliedKeyword(keyword), setTick((t) => t + 1))}
                  placeholder="分类名称/编码"
                  className="w-56 pl-9"
                />
              </div>
              <Button variant="outline" onClick={() => { setPage(1); setAppliedKeyword(keyword); setTick((t) => t + 1) }}>
                <RefreshCw className="mr-2 h-4 w-4" /> 查询
              </Button>
              <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> 新增分类</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">编码</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">排序</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">描述</th>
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
                    <td className="px-4 py-3 text-sm">{row.code || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.sort ?? 0}</td>
                    <td className="px-4 py-3">
                      <Badge variant={row.status === 'inactive' ? 'secondary' : 'default'}>
                        {row.status === 'inactive' ? '禁用' : '启用'}
                      </Badge>
                    </td>
                    <td className="max-w-[220px] truncate px-4 py-3 text-sm">{row.description || '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
                          <Edit className="mr-1 h-4 w-4" /> 编辑
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleToggleStatus(row)}>
                          {row.status === 'inactive' ? '启用' : '禁用'}
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}>
                          <Trash2 className="mr-1 h-4 w-4" /> 删除
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              onSizeChange={(size) => { setPageSize(size); setPage(1) }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader><DialogTitle>{isEdit ? '编辑分类' : '新增分类'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>分类名称</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="请输入名称" />
              </div>
              <div className="space-y-2">
                <Label>分类编码</Label>
                <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="请输入编码" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>排序</Label>
                <Input type="number" value={form.sort} onChange={(e) => setForm({ ...form, sort: Number(e.target.value) })} />
              </div>
              <div className="space-y-2">
                <Label>状态</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">启用</SelectItem>
                    <SelectItem value="inactive">禁用</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>描述</Label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="min-h-[80px] w-full rounded-md border p-2"
                placeholder="请输入描述"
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
