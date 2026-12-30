import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import {
  createInsuranceProduct,
  deleteInsuranceProduct,
  getInsuranceProducts,
  updateInsuranceProduct,
  updateInsuranceProductStatus,
  type InsuranceProduct,
} from '@/api/finance'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

const typeOptions = [
  { label: '宠物医疗险', value: 'pet_medical' },
  { label: '活体质保险', value: 'live_quality' },
  { label: '第三方责任险', value: 'third_party' },
  { label: '意外伤害险', value: 'accident' },
]

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' },
]

interface ProductForm {
  id?: number
  name: string
  type: string
  insuranceCompany: string
  coverageAmount: number
  premiumRate: number
  minPremium: number
  coveragePeriod: number
  waitingPeriod: number
  description: string
  terms: string
  status: string
}

const emptyForm: ProductForm = {
  name: '',
  type: 'pet_medical',
  insuranceCompany: '',
  coverageAmount: 0,
  premiumRate: 0,
  minPremium: 0,
  coveragePeriod: 365,
  waitingPeriod: 30,
  description: '',
  terms: '',
  status: 'active',
}

const typeLabel = (type: string) => typeOptions.find((o) => o.value === type)?.label || type

const formatAmount = (amount: number) => `¥${Number(amount || 0).toLocaleString()}`
const formatPercent = (rate: number) => `${(Number(rate || 0) * 100).toFixed(2)}%`

export function InsuranceProducts() {
  const [loading, setLoading] = useState(false)
  const [tableData, setTableData] = useState<InsuranceProduct[]>([])
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)

  const [searchName, setSearchName] = useState('')
  const [searchType, setSearchType] = useState('')
  const [searchStatus, setSearchStatus] = useState('')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogTitle, setDialogTitle] = useState('新增保险产品')
  const [formLoading, setFormLoading] = useState(false)
  const [form, setForm] = useState<ProductForm>(emptyForm)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getInsuranceProducts({
        name: searchName || undefined,
        type: searchType || undefined,
        status: searchStatus || undefined,
        page: currentPage - 1,
        size: pageSize,
      })
      setTableData(res.records ?? res.content ?? [])
      setTotal(Number(res.total ?? res.totalElements ?? 0))
    } catch {
      toast.error('获取保险产品列表失败')
    } finally {
      setLoading(false)
    }
  }, [searchName, searchType, searchStatus, currentPage, pageSize, tick])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleSearch = () => {
    setCurrentPage(1)
    setTick((t) => t + 1)
  }

  const handleReset = () => {
    setSearchName('')
    setSearchType('')
    setSearchStatus('')
    setCurrentPage(1)
    setTick((t) => t + 1)
  }

  const handleAdd = () => {
    setForm({ ...emptyForm })
    setDialogTitle('新增保险产品')
    setDialogOpen(true)
  }

  const handleEdit = (row: InsuranceProduct) => {
    setForm({
      id: row.id,
      name: row.name ?? '',
      type: row.type ?? 'pet_medical',
      insuranceCompany: row.insuranceCompany ?? '',
      coverageAmount: Number(row.coverageAmount ?? 0),
      premiumRate: Number(row.premiumRate ?? 0),
      minPremium: Number(row.minPremium ?? 0),
      coveragePeriod: Number(row.coveragePeriod ?? 365),
      waitingPeriod: Number(row.waitingPeriod ?? 30),
      description: row.description ?? '',
      terms: row.terms ?? '',
      status: row.status ?? 'active',
    })
    setDialogTitle('编辑保险产品')
    setDialogOpen(true)
  }

  const handleStatusChange = async (row: InsuranceProduct) => {
    try {
      const newStatus = row.status === 'active' ? 'inactive' : 'active'
      await updateInsuranceProductStatus(row.id, newStatus)
      toast.success('状态更新成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('状态更新失败')
    }
  }

  const handleDelete = async (row: InsuranceProduct) => {
    if (!window.confirm(`确定删除保险产品「${row.name}」吗？`)) return
    try {
      await deleteInsuranceProduct(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.warning('请输入产品名称')
      return
    }
    if (!form.insuranceCompany.trim()) {
      toast.warning('请输入保险公司')
      return
    }
    setFormLoading(true)
    try {
      const payload: Partial<InsuranceProduct> = {
        name: form.name.trim(),
        type: form.type,
        insuranceCompany: form.insuranceCompany.trim(),
        coverageAmount: Number(form.coverageAmount),
        premiumRate: Number(form.premiumRate),
        minPremium: Number(form.minPremium),
        coveragePeriod: Number(form.coveragePeriod),
        waitingPeriod: Number(form.waitingPeriod),
        description: form.description,
        terms: form.terms,
        status: form.status,
      }
      if (form.id) {
        await updateInsuranceProduct(form.id, payload)
        toast.success('更新成功')
      } else {
        await createInsuranceProduct(payload)
        toast.success('创建成功')
      }
      setDialogOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('操作失败')
    } finally {
      setFormLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">保险产品管理</h1>
        <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
          <RefreshCw className="mr-2 h-4 w-4" /> 刷新
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <Label>产品名称</Label>
              <Input
                className="w-48"
                placeholder="请输入产品名称"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>保险类型</Label>
              <Select value={searchType || 'all'} onValueChange={(v) => setSearchType(v === 'all' ? '' : v)}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部类型</SelectItem>
                  {typeOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select value={searchStatus || 'all'} onValueChange={(v) => setSearchStatus(v === 'all' ? '' : v)}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  {statusOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSearch}>搜索</Button>
            <Button variant="outline" onClick={handleReset}>
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>产品列表</CardTitle>
            <Button onClick={handleAdd}>
              <Plus className="mr-1 h-4 w-4" /> 新增产品
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">产品名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">保险类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">保险公司</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">保额</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">费率</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">保障期限</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : tableData.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  tableData.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.id}</td>
                      <td className="px-4 py-3 text-sm">{row.name}</td>
                      <td className="px-4 py-3 text-sm">
                        <Badge variant="outline">{typeLabel(row.type)}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{row.insuranceCompany}</td>
                      <td className="px-4 py-3 text-sm">{formatAmount(row.coverageAmount)}</td>
                      <td className="px-4 py-3 text-sm">{formatPercent(row.premiumRate)}</td>
                      <td className="px-4 py-3 text-sm">{row.coveragePeriod} 天</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(row)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            row.status === 'active' ? 'bg-indigo-600' : 'bg-gray-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                              row.status === 'active' ? 'translate-x-5' : 'translate-x-0.5'
                            }`}
                          />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="outline" onClick={() => handleEdit(row)}>
                            <Pencil className="mr-1 h-4 w-4" /> 编辑
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}>
                            <Trash2 className="mr-1 h-4 w-4" /> 删除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination
              currentPage={currentPage}
              pageSize={pageSize}
              total={total}
              onPageChange={setCurrentPage}
              onSizeChange={(s) => {
                setPageSize(s)
                setCurrentPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>产品名称 *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="请输入产品名称"
              />
            </div>
            <div className="space-y-2">
              <Label>保险类型 *</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  {typeOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>保险公司 *</Label>
              <Input
                value={form.insuranceCompany}
                onChange={(e) => setForm({ ...form, insuranceCompany: e.target.value })}
                placeholder="请输入保险公司"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>保额</Label>
                <Input
                  type="number"
                  min={0}
                  step={1000}
                  value={form.coverageAmount}
                  onChange={(e) => setForm({ ...form, coverageAmount: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>费率</Label>
                <Input
                  type="number"
                  min={0}
                  max={1}
                  step={0.001}
                  value={form.premiumRate}
                  onChange={(e) => setForm({ ...form, premiumRate: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>最低保费</Label>
                <Input
                  type="number"
                  min={0}
                  step={10}
                  value={form.minPremium}
                  onChange={(e) => setForm({ ...form, minPremium: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>保障期限（天）</Label>
                <Input
                  type="number"
                  min={1}
                  value={form.coveragePeriod}
                  onChange={(e) => setForm({ ...form, coveragePeriod: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>等待期（天）</Label>
              <Input
                type="number"
                min={0}
                value={form.waitingPeriod}
                onChange={(e) => setForm({ ...form, waitingPeriod: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>产品描述</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="请输入产品描述"
              />
            </div>
            <div className="space-y-2">
              <Label>保险条款</Label>
              <Textarea
                value={form.terms}
                onChange={(e) => setForm({ ...form, terms: e.target.value })}
                placeholder="请输入保险条款"
              />
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit} disabled={formLoading}>
              {formLoading ? '保存中...' : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default InsuranceProducts
