import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Eye, Trash2, CheckSquare } from 'lucide-react'
import {
  getOperationProjects,
  deleteOperationProject,
  updateOperationProjectStatus,
} from '@/api/pms/operation-project'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Checkbox'
import { DataPagination } from '@/components/business/DataPagination'

const statusLabel: Record<string, string> = {
  planning: '规划中',
  in_progress: '进行中',
  completed: '已完成',
  paused: '已暂停',
  cancelled: '已取消',
}

export default function ProjectListPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [filters, setFilters] = useState({ keyword: '', status: '', priority: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [selected, setSelected] = useState<any[]>([])

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getOperationProjects({
        keyword: filters.keyword || undefined,
        status: filters.status || undefined,
        priority: filters.priority || undefined,
        page,
        pageSize,
      })
      const all: any[] = Array.isArray(res) ? res : res?.list ?? res?.data ?? []
      const serverPaged = !Array.isArray(res) && (res?.total !== undefined || res?.list !== undefined)
      setList(serverPaged ? all.slice((page - 1) * pageSize, page * pageSize) : all)
      setTotal(serverPaged ? Number(res?.total ?? all.length) : all.length)
      setSelected([])
    } catch (error) {
      toast.error('加载运营项目失败')
    } finally {
      setLoading(false)
    }
  }, [filters, page, pageSize, tick])

  useEffect(() => { loadData() }, [loadData])

  const handleDelete = async (row: any) => {
    if (!window.confirm(`确定删除项目「${row.projectName || row.id}」吗？`)) return
    try {
      await deleteOperationProject(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const handleBatchDelete = async () => {
    if (selected.length === 0) {
      toast.warning('请先选择项目')
      return
    }
    if (!window.confirm(`确定删除选中的 ${selected.length} 个项目吗？`)) return
    try {
      await Promise.all(selected.map((id) => deleteOperationProject(id)))
      toast.success('批量删除成功')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('批量删除失败')
    }
  }

  const handleStatus = async (row: any, status: string) => {
    try {
      await updateOperationProjectStatus(row.id, status)
      toast.success('状态更新成功')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('状态更新失败')
    }
  }

  const toggleSelect = (id: any, checked: boolean) => {
    setSelected((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)))
  }

  const allSelected = list.length > 0 && list.every((r) => selected.includes(r.id))

  return (
    <div className="pms-project-list space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={filters.keyword} onChange={(e) => { setFilters({ ...filters, keyword: e.target.value }); setPage(1) }} onKeyUp={(e) => e.key === 'Enter' && setTick((t) => t + 1)} placeholder="项目名称/编号" className="pl-9" />
            </div>
            <Select value={filters.status || 'all'} onValueChange={(v) => { setFilters({ ...filters, status: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部状态" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                {Object.keys(statusLabel).map((k) => <SelectItem key={k} value={k}>{statusLabel[k]}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filters.priority || 'all'} onValueChange={(v) => { setFilters({ ...filters, priority: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部优先级" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部优先级</SelectItem>
                <SelectItem value="high">高</SelectItem>
                <SelectItem value="medium">中</SelectItem>
                <SelectItem value="low">低</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Button onClick={() => { setPage(1); setTick((t) => t + 1) }}><Search className="mr-2 h-4 w-4" /> 搜索</Button>
              <Button variant="outline" onClick={() => { setFilters({ keyword: '', status: '', priority: '' }); setPage(1); setTick((t) => t + 1) }}><RefreshCw className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Button onClick={() => navigate('/pms/project/edit')}><Plus className="mr-2 h-4 w-4" /> 新建项目</Button>
              <Button variant="destructive" onClick={handleBatchDelete} disabled={selected.length === 0}><Trash2 className="mr-2 h-4 w-4" /> 批量删除</Button>
            </div>
            <Button variant="outline" onClick={() => setTick((t) => t + 1)}><RefreshCw className="mr-2 h-4 w-4" /> 刷新</Button>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={(checked) => setSelected(checked ? list.map((r) => r.id) : [])}
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium">项目编号</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">项目名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">优先级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">进度</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">负责人</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : list.length === 0 ? (
                  <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : list.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/50">
                    <td className="px-4 py-3">
                      <Checkbox checked={selected.includes(row.id)} onCheckedChange={(checked) => toggleSelect(row.id, Boolean(checked))} />
                    </td>
                    <td className="px-4 py-3 text-sm">{row.projectNo || row.id}</td>
                    <td className="px-4 py-3 text-sm">{row.projectName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.projectType || '-'}</td>
                    <td className="px-4 py-3"><Badge variant={row.priority === 'high' ? 'destructive' : 'secondary'}>{row.priority || '-'}</Badge></td>
                    <td className="px-4 py-3">
                      <Select value={row.status || 'planning'} onValueChange={(v) => handleStatus(row, v)}>
                        <SelectTrigger className="h-8 w-28"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {Object.keys(statusLabel).map((k) => <SelectItem key={k} value={k}>{statusLabel[k]}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-4 py-3 text-sm">{Number(row.progress ?? 0)}%</td>
                    <td className="px-4 py-3 text-sm">{row.ownerName || '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Button size="sm" variant="outline" onClick={() => navigate(`/pms/project/edit?id=${row.id}`)}><Edit className="mr-1 h-4 w-4" /> 编辑</Button>
                        <Button size="sm" variant="outline" onClick={() => navigate(`/pms/project/monitor?id=${row.id}`)}><Eye className="mr-1 h-4 w-4" /> 监控</Button>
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
    </div>
  )
}
