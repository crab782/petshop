import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { Building2, Plus, Edit, Trash2, Search, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface Supplier {
  id: number
  name: string
  contactPerson: string
  phone: string
  email: string
  address: string
  status: string
  rating: number
}

const SupplierManagement = () => {
  const [tableData, setTableData] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(false)
  const [searchForm, setSearchForm] = useState({ name: '', status: '' })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [formData, setFormData] = useState({ id: 0, name: '', contactPerson: '', phone: '', email: '', address: '' })

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/supply/supplier')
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
  const handleReset = () => { setSearchForm({ name: '', status: '' }); handleSearch() }
  const handleAdd = () => { setIsEdit(false); setFormData({ id: 0, name: '', contactPerson: '', phone: '', email: '', address: '' }); setDialogVisible(true) }
  const handleEdit = (row: Supplier) => { setIsEdit(true); setFormData({ id: row.id, name: row.name, contactPerson: row.contactPerson, phone: row.phone, email: row.email, address: row.address }); setDialogVisible(true) }
  const handleDelete = () => { toast.info('删除功能待实现') }
  const handleSubmit = () => { toast.success(isEdit ? '更新成功' : '添加成功'); setDialogVisible(false); fetchDataRef.current() }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="p-5">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg font-bold">供应商管理</CardTitle>
            <Button onClick={handleAdd}><Plus className="w-4 h-4 mr-2" />添加供应商</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">供应商名称</label>
              <Input value={searchForm.name} onChange={(e) => setSearchForm(prev => ({ ...prev, name: e.target.value }))} placeholder="请输入供应商名称" className="w-48" />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">状态</label>
              <Select value={searchForm.status} onValueChange={(value) => setSearchForm(prev => ({ ...prev, status: value }))}>
                <SelectTrigger className="w-32"><SelectValue placeholder="请选择" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">合作中</SelectItem>
                  <SelectItem value="inactive">已停用</SelectItem>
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
                  <th className="px-4 py-3 text-left font-medium">供应商名称</th>
                  <th className="px-4 py-3 text-left font-medium">联系人</th>
                  <th className="px-4 py-3 text-left font-medium">联系电话</th>
                  <th className="px-4 py-3 text-left font-medium">邮箱</th>
                  <th className="px-4 py-3 text-left font-medium">地址</th>
                  <th className="px-4 py-3 text-center font-medium">评分</th>
                  <th className="px-4 py-3 text-center font-medium">状态</th>
                  <th className="px-4 py-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : tableData.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : (
                  tableData.map((row) => (
                    <tr key={row.id} className="border-t hover:bg-muted/50">
                      <td className="px-4 py-3"><Building2 className="w-4 h-4 inline mr-1 text-muted-foreground" />{row.name}</td>
                      <td className="px-4 py-3">{row.contactPerson}</td>
                      <td className="px-4 py-3">{row.phone}</td>
                      <td className="px-4 py-3">{row.email}</td>
                      <td className="px-4 py-3">{row.address}</td>
                      <td className="px-4 py-3 text-center"><span className="font-bold">{row.rating}</span> 分</td>
                      <td className="px-4 py-3 text-center">
                        {row.status === 'active' ? <Badge className="bg-green-100 text-green-800">合作中</Badge> : <Badge variant="secondary">已停用</Badge>}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleEdit(row)}><Edit className="w-3 h-3 mr-1" />编辑</Button>
                          <Button variant="destructive" size="sm" onClick={handleDelete}><Trash2 className="w-3 h-3 mr-1" />删除</Button>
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
        <DialogContent className="max-w-[400px]">
          <DialogHeader><DialogTitle>{isEdit ? '编辑供应商' : '添加供应商'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">供应商名称</label>
              <Input value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="请输入供应商名称" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">联系人</label>
              <Input value={formData.contactPerson} onChange={(e) => setFormData(prev => ({ ...prev, contactPerson: e.target.value }))} placeholder="请输入联系人" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">联系电话</label>
              <Input value={formData.phone} onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))} placeholder="请输入联系电话" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">邮箱</label>
              <Input value={formData.email} onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))} placeholder="请输入邮箱" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">地址</label>
              <Input value={formData.address} onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))} placeholder="请输入地址" />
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

export default SupplierManagement
