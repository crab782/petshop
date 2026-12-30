import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Plus, Edit, Star, Trash2 } from 'lucide-react'
import { getMemberLevels, createMemberLevel, updateMemberLevel, deleteMemberLevel, MemberLevel } from '@/api/crm'
import { toast } from 'sonner'

const LevelList = () => {
  const [levelList, setLevelList] = useState<MemberLevel[]>([])
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingLevel, setEditingLevel] = useState<MemberLevel | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    minPoints: 0,
    minConsumption: 0,
    discount: 100,
    benefits: '',
    status: 'enabled' as 'enabled' | 'disabled'
  })

  const fetchLevels = async () => {
    setLoading(true)
    try {
      const res = await getMemberLevels()
      setLevelList(res || [])
    } catch (error) {
      console.error('获取会员等级失败:', error)
      toast.error('获取会员等级失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchLevelsRef = useRef(fetchLevels)
  fetchLevelsRef.current = fetchLevels

  const handleAdd = () => {
    setEditingLevel(null)
    setFormData({
      name: '',
      minPoints: 0,
      minConsumption: 0,
      discount: 100,
      benefits: '',
      status: 'enabled'
    })
    setDialogOpen(true)
  }

  const handleEdit = (level: MemberLevel) => {
    setEditingLevel(level)
    setFormData({
      name: level.name,
      minPoints: level.minPoints,
      minConsumption: level.minConsumption,
      discount: level.discount,
      benefits: level.benefits || '',
      status: level.status
    })
    setDialogOpen(true)
  }

  const handleDelete = async (level: MemberLevel) => {
    if (level.id === 1 || level.name === '普通会员' || level.name === '默认等级') {
      toast.warning('默认等级不能删除')
      return
    }
    if (!window.confirm(`确定要删除等级「${level.name}」吗？`)) return
    try {
      await deleteMemberLevel(level.id)
      toast.success('删除成功')
      fetchLevelsRef.current()
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const handleSubmit = async () => {
    if (!formData.name) {
      toast.warning('请填写等级名称')
      return
    }

    try {
      if (editingLevel) {
        await updateMemberLevel(editingLevel.id, formData)
        toast.success('更新成功')
      } else {
        await createMemberLevel(formData)
        toast.success('添加成功')
      }
      setDialogOpen(false)
      fetchLevelsRef.current()
    } catch (error) {
      toast.error(editingLevel ? '更新失败' : '添加失败')
    }
  }

  useEffect(() => {
    fetchLevelsRef.current()
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>会员等级管理</CardTitle>
            <Button onClick={handleAdd}>
              <Plus className="h-4 w-4 mr-1" />
              添加等级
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
                  <TableHead>等级名称</TableHead>
                  <TableHead className="text-right">最低积分</TableHead>
                  <TableHead className="text-right">最低消费</TableHead>
                  <TableHead className="text-right">折扣(%)</TableHead>
                  <TableHead>权益说明</TableHead>
                  <TableHead className="w-[100px]">状态</TableHead>
                  <TableHead className="w-[150px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {levelList.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500" />
                        {row.name}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{row.minPoints}</TableCell>
                    <TableCell className="text-right">¥{row.minConsumption.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{row.discount}%</TableCell>
                    <TableCell className="max-w-[200px] truncate" title={row.benefits}>{row.benefits || '-'}</TableCell>
                    <TableCell>
                      <Badge className={row.status === 'enabled' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
                        {row.status === 'enabled' ? '启用' : '禁用'}
                      </Badge>
                    </TableCell>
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
                {levelList.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无等级数据</TableCell>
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
            <DialogTitle>{editingLevel ? '编辑等级' : '添加等级'}</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">等级名称</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="请输入等级名称"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">最低积分</label>
                <Input
                  type="number"
                  value={formData.minPoints}
                  onChange={(e) => setFormData(prev => ({ ...prev, minPoints: Number(e.target.value) }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">最低消费</label>
                <Input
                  type="number"
                  value={formData.minConsumption}
                  onChange={(e) => setFormData(prev => ({ ...prev, minConsumption: Number(e.target.value) }))}
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">折扣(%)</label>
              <Input
                type="number"
                value={formData.discount}
                onChange={(e) => setFormData(prev => ({ ...prev, discount: Number(e.target.value) }))}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">权益说明</label>
              <textarea
                value={formData.benefits}
                onChange={(e) => setFormData(prev => ({ ...prev, benefits: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border rounded-md resize-none"
                placeholder="请输入权益说明"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">状态</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as 'enabled' | 'disabled' }))}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="enabled">启用</option>
                <option value="disabled">禁用</option>
              </select>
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

export default LevelList
