import { useState, useEffect, useMemo , useRef } from 'react'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
import { Search, Plus, Edit, Trash2, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import dayjs from 'dayjs'

interface Ledger {
  id: number
  productName: string
  type: 'in' | 'out'
  quantity: number
  operatorName: string
  remark: string
  createTime: string
}

const InventoryLedger = () => {
  const [ledgerList, setLedgerList] = useState<Ledger[]>([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [dialogVisible, setDialogVisible] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [currentLedger, setCurrentLedger] = useState<Ledger | null>(null)

  const [form, setForm] = useState({
    productName: '',
    type: 'in' as 'in' | 'out',
    quantity: 0,
    remark: ''
  })

  const fetchLedgerList = async () => {
    setLoading(true)
    try {
      const mockData: Ledger[] = Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        productName: `商品${i + 1}`,
        type: i % 2 === 0 ? 'in' : 'out',
        quantity: Math.floor(Math.random() * 100) + 1,
        operatorName: ['张三', '李四', '王五'][Math.floor(Math.random() * 3)],
        remark: '备注信息',
        createTime: dayjs().subtract(i, 'day').format('YYYY-MM-DD HH:mm:ss')
      }))
      setLedgerList(mockData)
      setTotal(mockData.length)
    } catch (error) {
      console.error('获取库存台账失败:', error)
      toast.error('获取库存台账失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }
  const fetchLedgerListRef = useRef(fetchLedgerList)
  fetchLedgerListRef.current = fetchLedgerList

  const filteredList = useMemo(() => {
    let list = ledgerList
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      list = list.filter(item =>
        item.productName.toLowerCase().includes(query) ||
        item.operatorName.toLowerCase().includes(query) ||
        item.remark.toLowerCase().includes(query)
      )
    }
    if (filterType) {
      list = list.filter(item => item.type === filterType)
    }
    return list
  }, [ledgerList, searchQuery, filterType])

  const paginatedList = useMemo(() => {
    const start = (page - 1) * 10
    return filteredList.slice(start, start + 10)
  }, [filteredList, page])

  const handleSearch = () => {
    setPage(1)
  }

  const handleAdd = () => {
    setIsEdit(false)
    setCurrentLedger(null)
    setForm({
      productName: '',
      type: 'in',
      quantity: 0,
      remark: ''
    })
    setDialogVisible(true)
  }

  const handleEdit = (row: Ledger) => {
    setIsEdit(true)
    setCurrentLedger(row)
    setForm({
      productName: row.productName,
      type: row.type,
      quantity: row.quantity,
      remark: row.remark
    })
    setDialogVisible(true)
  }

  const handleDelete = async (row: Ledger) => {
    try {
      setLedgerList(ledgerList.filter(item => item.id !== row.id))
      toast.success('删除成功')
      fetchLedgerListRef.current()
    } catch (error) {
      toast.error('删除失败，请稍后重试')
    }
  }

  const submitForm = async () => {
    try {
      if (isEdit && currentLedger) {
        setLedgerList(ledgerList.map(item => 
          item.id === currentLedger.id ? { ...item, ...form } : item
        ))
        toast.success('更新成功')
      } else {
        const newLedger: Ledger = {
          id: ledgerList.length + 1,
          ...form,
          operatorName: '当前用户',
          createTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
        }
        setLedgerList([newLedger, ...ledgerList])
        toast.success('添加成功')
      }
      setDialogVisible(false)
      fetchLedgerListRef.current()
    } catch (error) {
      toast.error('操作失败，请稍后重试')
    }
  }

  const getTypeLabel = (type: string) => type === 'in' ? '入库' : '出库'
  const getTypeColor = (type: string) => type === 'in' 
    ? 'bg-green-100 text-green-800' 
    : 'bg-red-100 text-red-800'

  useEffect(() => {
    fetchLedgerListRef.current()
  }, [])

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">库存台账</h3>
            <Button onClick={handleAdd}>
              <Plus className="h-4 w-4 mr-2" />
              新增台账
            </Button>
          </div>

          <div className="flex gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索产品名称、操作人..."
                className="pl-10"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="类型筛选" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">全部类型</SelectItem>
                <SelectItem value="in">入库</SelectItem>
                <SelectItem value="out">出库</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={handleSearch}>搜索</Button>
            <Button variant="outline" onClick={fetchLedgerList}>
              <RefreshCw className="h-4 w-4 mr-1" />
              刷新
            </Button>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">ID</TableHead>
                  <TableHead>产品名称</TableHead>
                  <TableHead className="w-24">类型</TableHead>
                  <TableHead className="w-24">数量</TableHead>
                  <TableHead className="w-32">操作人</TableHead>
                  <TableHead>备注</TableHead>
                  <TableHead className="w-44">创建时间</TableHead>
                  <TableHead className="w-40">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedList.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">暂无台账数据</TableCell>
                  </TableRow>
                )}
                {paginatedList.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="text-sm text-gray-500">{row.id}</TableCell>
                    <TableCell className="text-sm">{row.productName}</TableCell>
                    <TableCell>
                      <Badge className={getTypeColor(row.type)}>
                        {getTypeLabel(row.type)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{row.quantity}</TableCell>
                    <TableCell className="text-sm">{row.operatorName}</TableCell>
                    <TableCell className="text-sm max-w-[200px] truncate">{row.remark}</TableCell>
                    <TableCell className="text-sm">{dayjs(row.createTime).format('YYYY-MM-DD HH:mm')}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(row)}>
                          <Edit className="h-4 w-4 mr-1" />
                          编辑
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(row)}>
                          <Trash2 className="h-4 w-4 mr-1" />
                          删除
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-between items-center mt-4">
            <span className="text-sm text-gray-500">共 {total} 条记录</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                上一页
              </Button>
              <span className="px-3 py-1 text-sm">{page} / {Math.ceil(total / 10) || 1}</span>
              <Button variant="outline" size="sm" disabled={page >= Math.ceil(total / 10)} onClick={() => setPage(prev => prev + 1)}>
                下一页
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEdit ? '编辑台账' : '新增台账'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>产品名称</Label>
              <Input 
                value={form.productName} 
                onChange={(e) => setForm(prev => ({ ...prev, productName: e.target.value }))} 
                placeholder="请输入产品名称" 
              />
            </div>
            <div className="space-y-2">
              <Label>类型</Label>
              <Select value={form.type} onValueChange={(v) => setForm(prev => ({ ...prev, type: v as 'in' | 'out' }))}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in">入库</SelectItem>
                  <SelectItem value="out">出库</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>数量</Label>
              <Input 
                type="number" 
                value={form.quantity} 
                onChange={(e) => setForm(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))} 
                placeholder="请输入数量" 
              />
            </div>
            <div className="space-y-2">
              <Label>备注</Label>
              <Textarea
                value={form.remark}
                onChange={(e) => setForm(prev => ({ ...prev, remark: e.target.value }))}
                placeholder="请输入备注"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button onClick={submitForm}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default InventoryLedger
