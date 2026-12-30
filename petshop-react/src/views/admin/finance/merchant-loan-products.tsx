import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import {
  createMerchantLoanProduct,
  deleteMerchantLoanProduct,
  getMerchantLoanProducts,
  updateMerchantLoanProduct,
  updateMerchantLoanProductStatus,
  type MerchantLoanProduct,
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

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' },
]

interface ProductForm {
  id?: number
  name: string
  minAmount: number
  maxAmount: number
  minPeriod: number
  maxPeriod: number
  minInterestRate: number
  maxInterestRate: number
  requirement: string
  status: string
}

const emptyForm: ProductForm = {
  name: '',
  minAmount: 10000,
  maxAmount: 1000000,
  minPeriod: 3,
  maxPeriod: 36,
  minInterestRate: 0.05,
  maxInterestRate: 0.15,
  requirement: '',
  status: 'active',
}

const formatAmount = (amount: number) => `¥${Number(amount || 0).toLocaleString()}`
const formatPercent = (rate: number) => `${(Number(rate || 0) * 100).toFixed(2)}%`

export function MerchantLoanProducts() {
  const [loading, setLoading] = useState(false)
  const [allProducts, setAllProducts] = useState<MerchantLoanProduct[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)

  const [searchStatus, setSearchStatus] = useState('')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogTitle, setDialogTitle] = useState('新增贷款产品')
  const [formLoading, setFormLoading] = useState(false)
  const [form, setForm] = useState<ProductForm>(emptyForm)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getMerchantLoanProducts()
      setAllProducts(Array.isArray(res) ? res : [])
    } catch {
      toast.error('获取贷款产品列表失败')
    } finally {
      setLoading(false)
    }
  }, [tick])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const filteredProducts = useMemo(() => {
    return allProducts.filter((item) => (searchStatus ? item.status === searchStatus : true))
  }, [allProducts, searchStatus])

  const tableData = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredProducts.slice(start, start + pageSize)
  }, [filteredProducts, currentPage, pageSize])

  const handleSearch = () => {
    setCurrentPage(1)
  }

  const handleReset = () => {
    setSearchStatus('')
    setCurrentPage(1)
  }

  const handleAdd = () => {
    setForm({ ...emptyForm })
    setDialogTitle('新增贷款产品')
    setDialogOpen(true)
  }

  const handleEdit = (row: MerchantLoanProduct) => {
    setForm({
      id: row.id,
      name: row.name ?? '',
      minAmount: Number(row.minAmount ?? 0),
      maxAmount: Number(row.maxAmount ?? 0),
      minPeriod: Number(row.minPeriod ?? 0),
      maxPeriod: Number(row.maxPeriod ?? 0),
      minInterestRate: Number(row.minInterestRate ?? 0),
      maxInterestRate: Number(row.maxInterestRate ?? 0),
      requirement: row.requirement ?? '',
      status: row.status ?? 'active',
    })
    setDialogTitle('编辑贷款产品')
    setDialogOpen(true)
  }

  const handleStatusChange = async (row: MerchantLoanProduct) => {
    try {
      const newStatus = row.status === 'active' ? 'inactive' : 'active'
      await updateMerchantLoanProductStatus(row.id, newStatus)
      toast.success('状态更新成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('状态更新失败')
    }
  }

  const handleDelete = async (row: MerchantLoanProduct) => {
    if (!window.confirm(`确定删除贷款产品「${row.name}」吗？`)) return
    try {
      await deleteMerchantLoanProduct(row.id)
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
    setFormLoading(true)
    try {
      const payload: Partial<MerchantLoanProduct> = {
        name: form.name.trim(),
        minAmount: Number(form.minAmount),
        maxAmount: Number(form.maxAmount),
        minPeriod: Number(form.minPeriod),
        maxPeriod: Number(form.maxPeriod),
        minInterestRate: Number(form.minInterestRate),
        maxInterestRate: Number(form.maxInterestRate),
        requirement: form.requirement,
        status: form.status,
      }
      if (form.id) {
        await updateMerchantLoanProduct(form.id, payload)
        toast.success('更新成功')
      } else {
        await createMerchantLoanProduct(payload)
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
        <h1 className="text-2xl font-bold">贷款产品管理</h1>
        <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
          <RefreshCw className="mr-2 h-4 w-4" /> 刷新
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-end gap-4">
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
                  <th className="px-4 py-3 text-left text-sm font-medium">贷款金额范围</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">贷款期限</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">利率范围</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : tableData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  tableData.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.id}</td>
                      <td className="px-4 py-3 text-sm">{row.name}</td>
                      <td className="px-4 py-3 text-sm">
                        {formatAmount(row.minAmount)} - {formatAmount(row.maxAmount)}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {row.minPeriod} - {row.maxPeriod} 个月
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {formatPercent(row.minInterestRate)} - {formatPercent(row.maxInterestRate)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={row.status === 'active' ? 'default' : 'secondary'}>
                          {row.status === 'active' ? '启用' : '禁用'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="outline" onClick={() => handleStatusChange(row)}>
                            {row.status === 'active' ? '禁用' : '启用'}
                          </Button>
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
              total={filteredProducts.length}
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
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>最小金额</Label>
                <Input
                  type="number"
                  min={0}
                  step={10000}
                  value={form.minAmount}
                  onChange={(e) => setForm({ ...form, minAmount: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>最大金额</Label>
                <Input
                  type="number"
                  min={0}
                  step={10000}
                  value={form.maxAmount}
                  onChange={(e) => setForm({ ...form, maxAmount: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>最短期限（月）</Label>
                <Input
                  type="number"
                  min={1}
                  max={60}
                  value={form.minPeriod}
                  onChange={(e) => setForm({ ...form, minPeriod: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>最长期限（月）</Label>
                <Input
                  type="number"
                  min={1}
                  max={60}
                  value={form.maxPeriod}
                  onChange={(e) => setForm({ ...form, maxPeriod: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>最低利率</Label>
                <Input
                  type="number"
                  min={0}
                  max={1}
                  step={0.01}
                  value={form.minInterestRate}
                  onChange={(e) => setForm({ ...form, minInterestRate: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>最高利率</Label>
                <Input
                  type="number"
                  min={0}
                  max={1}
                  step={0.01}
                  value={form.maxInterestRate}
                  onChange={(e) => setForm({ ...form, maxInterestRate: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>申请条件</Label>
              <Textarea
                value={form.requirement}
                onChange={(e) => setForm({ ...form, requirement: e.target.value })}
                placeholder="请输入申请条件"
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

export default MerchantLoanProducts
