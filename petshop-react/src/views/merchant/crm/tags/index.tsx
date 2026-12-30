import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Plus, Edit, Trash2, Tag } from 'lucide-react'
import { getCustomerTags, createCustomerTag, updateCustomerTag, deleteCustomerTag, CustomerTag } from '@/api/crm'
import { toast } from 'sonner'

const TagList = () => {
  const [tagList, setTagList] = useState<CustomerTag[]>([])
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTag, setEditingTag] = useState<CustomerTag | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    color: '#409EFF'
  })

  const colorOptions = [
    { value: '#E6A23C', label: '橙色' },
    { value: '#409EFF', label: '蓝色' },
    { value: '#67C23A', label: '绿色' },
    { value: '#909399', label: '灰色' },
    { value: '#F56C6C', label: '红色' }
  ]

  const fetchTags = async () => {
    setLoading(true)
    try {
      const res = await getCustomerTags()
      setTagList(res || [])
    } catch (error) {
      console.error('获取标签列表失败:', error)
      toast.error('获取标签列表失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchTagsRef = useRef(fetchTags)
  fetchTagsRef.current = fetchTags

  const handleAdd = () => {
    setEditingTag(null)
    setFormData({
      name: '',
      color: '#409EFF'
    })
    setDialogOpen(true)
  }

  const handleEdit = (tag: CustomerTag) => {
    setEditingTag(tag)
    setFormData({
      name: tag.name,
      color: tag.color || '#409EFF'
    })
    setDialogOpen(true)
  }

  const handleDelete = async (tag: CustomerTag) => {
    if (!window.confirm(`确定要删除标签「${tag.name}」吗？`)) return

    try {
      await deleteCustomerTag(tag.id)
      toast.success('删除成功')
      fetchTagsRef.current()
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.warning('请填写标签名称')
      return
    }

    try {
      if (editingTag) {
        await updateCustomerTag(editingTag.id, formData)
        toast.success('更新成功')
      } else {
        await createCustomerTag(formData)
        toast.success('添加成功')
      }
      setDialogOpen(false)
      fetchTagsRef.current()
    } catch (error) {
      toast.error(editingTag ? '更新失败' : '添加失败')
    }
  }

  useEffect(() => {
    fetchTagsRef.current()
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>客户标签管理</CardTitle>
            <Button onClick={handleAdd}>
              <Plus className="h-4 w-4 mr-1" />
              添加标签
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>标签名称</TableHead>
                  <TableHead className="w-[120px]">颜色</TableHead>
                  <TableHead className="w-[160px]">创建时间</TableHead>
                  <TableHead className="w-[150px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tagList.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Tag className="h-4 w-4" style={{ color: row.color }} />
                        {row.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded" style={{ backgroundColor: row.color }}></div>
                      </div>
                    </TableCell>
                    <TableCell>{row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-'}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="link" size="sm" onClick={() => handleEdit(row)}>
                          <Edit className="h-4 w-4 mr-1" />
                          编辑
                        </Button>
                        <Button variant="link" size="sm" className="text-red-600" onClick={() => handleDelete(row)}>
                          <Trash2 className="h-4 w-4 mr-1" />
                          删除
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {tagList.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-gray-500">暂无标签数据</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingTag ? '编辑标签' : '添加标签'}</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">标签名称</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="请输入标签名称"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">标签颜色</label>
              <div className="flex gap-2 flex-wrap">
                {colorOptions.map((color) => (
                  <div
                    key={color.value}
                    className={`w-8 h-8 rounded cursor-pointer border-2 ${formData.color === color.value ? 'border-gray-900' : 'border-transparent'}`}
                    style={{ backgroundColor: color.value }}
                    onClick={() => setFormData(prev => ({ ...prev, color: color.value }))}
                    title={color.label}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={handleSubmit}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default TagList
