import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, Eye, Edit, Trash2, FileText, Cpu } from 'lucide-react'
import {
  getPetIdentityList,
  deletePetIdentity,
  generateArchive,
} from '@/api/compliance/pet-identity'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const healthText: Record<string, string> = { healthy: '健康', sick: '患病', recovering: '康复中' }
const healthVariant = (status: string) => (status === 'healthy' ? 'default' : status === 'sick' ? 'destructive' : 'secondary')

function toList(res: any): any[] {
  return Array.isArray(res) ? res : res?.list ?? res?.records ?? res?.data ?? []
}

export default function PetIdentityIndexPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [all, setAll] = useState<any[]>([])
  const [filters, setFilters] = useState({ name: '', type: '', breed: '', gender: '', healthStatus: '', isLost: '' })
  const [applied, setApplied] = useState<Record<string, string>>({})
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)
  const [archivingId, setArchivingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, any> = {}
      Object.keys(applied).forEach((k) => {
        if (applied[k] !== '') params[k] = applied[k] === 'true' ? true : applied[k] === 'false' ? false : applied[k]
      })
      const res: any = await getPetIdentityList(params)
      setAll(toList(res))
    } catch {
      toast.error('加载宠物身份列表失败')
      setAll([])
    } finally {
      setLoading(false)
    }
  }, [applied, tick])

  useEffect(() => { load() }, [load])

  const search = () => {
    setApplied({ ...filters })
    setPage(1)
    setTick((t) => t + 1)
  }
  const reset = () => {
    const empty = { name: '', type: '', breed: '', gender: '', healthStatus: '', isLost: '' }
    setFilters(empty)
    setApplied({})
    setPage(1)
    setTick((t) => t + 1)
  }

  const filtered = all.filter((row) => {
    if (filters.name && !String(row.name ?? '').toLowerCase().includes(filters.name.toLowerCase())) return false
    if (filters.breed && !String(row.breed ?? '').toLowerCase().includes(filters.breed.toLowerCase())) return false
    return true
  })
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const stats = {
    total: all.length,
    cats: all.filter((r) => r.type === '猫' || r.type === 'cat').length,
    dogs: all.filter((r) => r.type === '狗' || r.type === 'dog').length,
    lost: all.filter((r) => Boolean(r.isLost)).length,
    sick: all.filter((r) => r.healthStatus === 'sick').length,
  }

  const handleDelete = async (row: any) => {
    if (!window.confirm(`确定删除宠物身份档案「${row.name || row.id}」吗？`)) return
    try {
      await deletePetIdentity(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('删除失败')
    }
  }

  const handleArchive = async (row: any) => {
    setArchivingId(String(row.id))
    try {
      await generateArchive(row.id)
      navigate(`/admin/compliance/pet-identity/archive?id=${row.id}`)
    } catch {
      toast.error('生成电子档案失败')
    } finally {
      setArchivingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {[
          { label: '档案总数', value: stats.total },
          { label: '猫咪', value: stats.cats },
          { label: '狗狗', value: stats.dogs },
          { label: '已走失', value: stats.lost },
          { label: '患病', value: stats.sick },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{s.label}</div>
              <div className="text-2xl font-bold">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>宠物名称</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} onKeyUp={(e) => e.key === 'Enter' && search()} placeholder="搜索宠物名称" className="pl-9" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>宠物类型</Label>
              <Select value={filters.type || 'all'} onValueChange={(v) => setFilters({ ...filters, type: v === 'all' ? '' : v })}>
                <SelectTrigger><SelectValue placeholder="全部" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="猫">猫</SelectItem>
                  <SelectItem value="狗">狗</SelectItem>
                  <SelectItem value="其他">其他</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>品种</Label>
              <Input value={filters.breed} onChange={(e) => setFilters({ ...filters, breed: e.target.value })} onKeyUp={(e) => e.key === 'Enter' && search()} placeholder="搜索品种" />
            </div>
            <div className="space-y-2">
              <Label>性别</Label>
              <Select value={filters.gender || 'all'} onValueChange={(v) => setFilters({ ...filters, gender: v === 'all' ? '' : v })}>
                <SelectTrigger><SelectValue placeholder="全部" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="male">公</SelectItem>
                  <SelectItem value="female">母</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>健康状态</Label>
              <Select value={filters.healthStatus || 'all'} onValueChange={(v) => setFilters({ ...filters, healthStatus: v === 'all' ? '' : v })}>
                <SelectTrigger><SelectValue placeholder="全部" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="healthy">健康</SelectItem>
                  <SelectItem value="sick">患病</SelectItem>
                  <SelectItem value="recovering">康复中</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>是否走失</Label>
              <Select value={filters.isLost || 'all'} onValueChange={(v) => setFilters({ ...filters, isLost: v === 'all' ? '' : v })}>
                <SelectTrigger><SelectValue placeholder="全部" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="true">已走失</SelectItem>
                  <SelectItem value="false">未走失</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2 md:col-span-2">
              <Button onClick={search}><Search className="mr-2 h-4 w-4" /> 搜索</Button>
              <Button variant="outline" onClick={reset}><RefreshCw className="mr-2 h-4 w-4" /> 重置</Button>
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}><RefreshCw className="mr-2 h-4 w-4" /> 刷新</Button>
            </div>
            <div className="flex items-end justify-end md:col-span-2">
              <Button onClick={() => navigate('/admin/compliance/pet-identity/create')}><Plus className="mr-2 h-4 w-4" /> 录入宠物身份</Button>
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
                  <th className="px-4 py-3 text-left text-sm font-medium">宠物</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">品种</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">年龄(月)</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">性别</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">毛色</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">体重(kg)</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">健康状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">芯片编码</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">走失</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">创建时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={12} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : paged.length === 0 ? (
                  <tr><td colSpan={12} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : paged.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {row.avatar ? (
                          <img src={row.avatar} alt={row.name || '宠物'} className="h-8 w-8 rounded-full object-cover" />
                        ) : (
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs">宠</div>
                        )}
                        <span className="text-sm">{row.name || '-'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">{row.type || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.breed || '-'}</td>
                    <td className="px-4 py-3 text-sm">{Number(row.age ?? 0)}</td>
                    <td className="px-4 py-3 text-sm">{row.gender === 'male' ? '公' : row.gender === 'female' ? '母' : '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.color || '-'}</td>
                    <td className="px-4 py-3 text-sm">{Number(row.weight ?? 0).toFixed(1)}</td>
                    <td className="px-4 py-3"><Badge variant={healthVariant(row.healthStatus)}>{healthText[row.healthStatus] || row.healthStatus || '-'}</Badge></td>
                    <td className="px-4 py-3 text-sm">{row.chipCode || '-'}</td>
                    <td className="px-4 py-3"><Badge variant={row.isLost ? 'destructive' : 'secondary'}>{row.isLost ? '已走失' : '正常'}</Badge></td>
                    <td className="px-4 py-3 text-sm">{row.createdAt || '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <Button size="sm" variant="outline" onClick={() => navigate(`/admin/compliance/pet-identity/detail?id=${row.id}`)}><Eye className="mr-1 h-4 w-4" /> 详情</Button>
                        <Button size="sm" variant="outline" onClick={() => navigate(`/admin/compliance/pet-identity/create?id=${row.id}`)}><Edit className="mr-1 h-4 w-4" /> 编辑</Button>
                        <Button size="sm" variant="outline" onClick={() => navigate(`/admin/compliance/pet-identity/chip?id=${row.id}`)}><Cpu className="mr-1 h-4 w-4" /> 芯片</Button>
                        <Button size="sm" variant="outline" disabled={archivingId === String(row.id)} onClick={() => handleArchive(row)}><FileText className="mr-1 h-4 w-4" /> 档案</Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}><Trash2 className="mr-1 h-4 w-4" /> 删除</Button>
                      </div>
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
    </div>
  )
}
