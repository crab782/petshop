import { useState, useEffect , useRef } from 'react'
import { toast } from 'sonner'
import { FolderTree, Plus, Edit, Trash2, Search, RefreshCw } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'

interface Category {
  id: number
  name: string
  code: string
  parentId: number | null
  parentName?: string
  sort: number
  status: string
  children?: Category[]
}

const ProductCategory = () => {
  const [tableData, setTableData] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [searchForm, setSearchForm] = useState({ name: '' })
  const [dialogVisible, setDialogVisible] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [formData, setFormData] = useState({ id: 0, name: '', code: '', parentId: null as number | null, sort: 0 })

  const fetchData = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/erp/product/category')
      if (!response.ok) throw new Error('获取数据失败')
      const res = await response.json()
      if (res.code === 0) {
        setTableData(res.data || [])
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
  const handleReset = () => { setSearchForm({ name: '' }); handleSearch() }
  const handleAdd = () => { setIsEdit(false); setFormData({ id: 0, name: '', code: '', parentId: null, sort: 0 }); setDialogVisible(true) }
  const handleEdit = (row: Category) => { setIsEdit(true); setFormData({ id: row.id, name: row.name, code: row.code, parentId: row.parentId, sort: row.sort }); setDialogVisible(true) }
  const handleDelete = () => { toast.info('删除功能待实现') }
  const handleSubmit = () => { toast.success(isEdit ? '更新成功' : '添加成功'); setDialogVisible(false); fetchDataRef.current() }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="p-5">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg font-bold">商品分类管理</CardTitle>
            <Button onClick={handleAdd}><Plus className="w-4 h-4 mr-2" />添加分类</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">分类名称</label>
              <Input value={searchForm.name} onChange={(e) => setSearchForm(prev => ({ ...prev, name: e.target.value }))} placeholder="请输入分类名称" className="w-48" />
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
                  <th className="px-4 py-3 text-left font-medium">分类ID</th>
                  <th className="px-4 py-3 text-left font-medium">分类名称</th>
                  <th className="px-4 py-3 text-left font-medium">分类编码</th>
                  <th className="px-4 py-3 text-left font-medium">上级分类</th>
                  <th className="px-4 py-3 text-center font-medium">排序</th>
                  <th className="px-4 py-3 text-center font-medium">状态</th>
                  <th className="px-4 py-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : tableData.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : (
                  tableData.map((row) => (
                    <tr key={row.id} className="border-t hover:bg-muted/50">
                      <td className="px-4 py-3">{row.id}</td>
                      <td className="px-4 py-3"><FolderTree className="w-4 h-4 inline mr-2 text-muted-foreground" />{row.name}</td>
                      <td className="px-4 py-3">{row.code}</td>
                      <td className="px-4 py-3">{row.parentName || '-'}</td>
                      <td className="px-4 py-3 text-center">{row.sort}</td>
                      <td className="px-4 py-3 text-center">
                        {row.status === 'active' ? <Badge className="bg-green-100 text-green-800">启用</Badge> : <Badge variant="secondary">禁用</Badge>}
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
          <DialogHeader><DialogTitle>{isEdit ? '编辑分类' : '添加分类'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">分类名称</label>
              <Input value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="请输入分类名称" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">分类编码</label>
              <Input value={formData.code} onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value }))} placeholder="请输入分类编码" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">排序</label>
              <Input type="number" value={formData.sort} onChange={(e) => setFormData(prev => ({ ...prev, sort: Number(e.target.value) }))} placeholder="请输入排序" />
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

export default ProductCategory
