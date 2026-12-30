import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Star, Crown, Award } from 'lucide-react'
import {
  getMemberLevels,
  createMemberLevel,
  updateMemberLevel,
  updateMemberLevelStatus,
  deleteMemberLevel,
} from '@/api/admin/crm'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'

const defaultForm = {
  name: '',
  level: 1,
  minGrowthValue: 0,
  discount: 100,
  pointsRate: 1,
  icon: '',
  color: '#409EFF',
  benefits: [] as string[],
  status: 'active' as 'active' | 'inactive',
}

export default function MemberLevelPage() {
  const [loading, setLoading] = useState(false)
  const [levelList, setLevelList] = useState<any[]>([])
  const [dialogVisible, setDialogVisible] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [currentLevel, setCurrentLevel] = useState<any>(null)
  const [levelForm, setLevelForm] = useState<any>(defaultForm)
  const [benefitInput, setBenefitInput] = useState('')

  const loadLevels = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getMemberLevels()
      setLevelList(Array.isArray(res) ? res : res?.data ?? [])
    } catch (error) {
      toast.error('加载会员等级失败')
      console.error('Error loading levels:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadLevels()
  }, [loadLevels])

  const handleOpenCreate = () => {
    setIsEdit(false)
    setCurrentLevel(null)
    setLevelForm({ ...defaultForm, level: levelList.length + 1, benefits: [] })
    setBenefitInput('')
    setDialogVisible(true)
  }

  const handleOpenEdit = (level: any) => {
    setIsEdit(true)
    setCurrentLevel(level)
    setLevelForm({
      name: level.name,
      level: level.level,
      minGrowthValue: level.minGrowthValue ?? 0,
      discount: level.discount ?? 100,
      pointsRate: level.pointsRate ?? 1,
      icon: level.icon || '',
      color: level.color || '#409EFF',
      benefits: level.benefits || [],
      status: level.status || 'active',
    })
    setBenefitInput('')
    setDialogVisible(true)
  }

  const handleAddBenefit = () => {
    if (benefitInput.trim() && !levelForm.benefits.includes(benefitInput.trim())) {
      setLevelForm({ ...levelForm, benefits: [...levelForm.benefits, benefitInput.trim()] })
      setBenefitInput('')
    }
  }

  const handleSubmit = async () => {
    if (!levelForm.name.trim()) {
      toast.warning('请输入等级名称')
      return
    }
    try {
      if (isEdit && currentLevel) {
        await updateMemberLevel(currentLevel.id, levelForm as any)
        toast.success('更新成功')
      } else {
        await createMemberLevel(levelForm as any)
        toast.success('创建成功')
      }
      setDialogVisible(false)
      await loadLevels()
    } catch (error) {
      toast.error(isEdit ? '更新失败' : '创建失败')
      console.error('Error saving level:', error)
    }
  }

  const handleToggleStatus = async (level: any) => {
    const nextStatus = level.status === 'active' ? 'inactive' : 'active'
    try {
      await updateMemberLevelStatus(level.id, nextStatus as 'active' | 'inactive')
      toast.success(nextStatus === 'active' ? '已启用' : '已禁用')
      await loadLevels()
    } catch (error) {
      toast.error('状态更新失败')
    }
  }

  const handleDelete = async (level: any) => {
    if (level.level === 1) {
      toast.warning('默认等级不可删除')
      return
    }
    if (!window.confirm(`确定要删除等级「${level.name}」吗？`)) return
    try {
      await deleteMemberLevel(level.id)
      toast.success('删除成功')
      await loadLevels()
    } catch (error) {
      toast.error('删除失败')
      console.error('Error deleting level:', error)
    }
  }

  const getLevelIcon = (level: number) => {
    if (level >= 5) return Award
    if (level >= 3) return Crown
    return Star
  }

  return (
    <div className="member-level-management space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>CRM 管理</span>
        <span>/</span>
        <span className="text-foreground">会员等级配置</span>
      </nav>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">会员等级配置</CardTitle>
            <Button onClick={handleOpenCreate}>
              <Plus className="mr-2 h-4 w-4" /> 新增等级
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">等级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">成长值要求</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">折扣</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">积分倍率</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">权益</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : levelList.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  levelList.map((level) => {
                    const Icon = getLevelIcon(Number(level.level) || 1)
                    return (
                      <tr key={level.id} className="hover:bg-muted/50">
                        <td className="px-4 py-3">
                          <Badge style={{ backgroundColor: level.color || '#409EFF', color: '#fff' }}>
                            <Icon className="mr-1 h-3 w-3" /> Lv.{level.level}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm">{level.name}</td>
                        <td className="px-4 py-3 text-sm">{level.minGrowthValue ?? level.minPoints ?? 0}</td>
                        <td className="px-4 py-3 text-sm">{level.discount ?? 100}%</td>
                        <td className="px-4 py-3 text-sm">{level.pointsRate ?? 1}x</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {(level.benefits || []).map((benefit: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {benefit}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={level.status === 'inactive' ? 'secondary' : 'default'}>
                            {level.status === 'inactive' ? '禁用' : '启用'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleOpenEdit(level)}>
                              <Edit className="mr-1 h-4 w-4" /> 编辑
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleToggleStatus(level)}>
                              {level.status === 'active' ? '禁用' : '启用'}
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(level)}>
                              <Trash2 className="mr-1 h-4 w-4" /> 删除
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{isEdit ? '编辑等级' : '新增等级'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>等级名称</Label>
              <Input
                value={levelForm.name}
                onChange={(e) => setLevelForm({ ...levelForm, name: e.target.value })}
                placeholder="请输入等级名称"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>等级序号</Label>
                <Input
                  type="number"
                  value={levelForm.level}
                  onChange={(e) => setLevelForm({ ...levelForm, level: Number(e.target.value) })}
                  placeholder="等级序号"
                />
              </div>
              <div className="space-y-2">
                <Label>成长值要求</Label>
                <Input
                  type="number"
                  value={levelForm.minGrowthValue}
                  onChange={(e) => setLevelForm({ ...levelForm, minGrowthValue: Number(e.target.value) })}
                  placeholder="成长值要求"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>折扣 (%)</Label>
                <Input
                  type="number"
                  value={levelForm.discount}
                  onChange={(e) => setLevelForm({ ...levelForm, discount: Number(e.target.value) })}
                  placeholder="折扣"
                />
              </div>
              <div className="space-y-2">
                <Label>积分倍率</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={levelForm.pointsRate}
                  onChange={(e) => setLevelForm({ ...levelForm, pointsRate: Number(e.target.value) })}
                  placeholder="积分倍率"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>等级颜色</Label>
                <Input
                  type="color"
                  value={levelForm.color}
                  onChange={(e) => setLevelForm({ ...levelForm, color: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>状态</Label>
                <Select
                  value={levelForm.status}
                  onValueChange={(v) => setLevelForm({ ...levelForm, status: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">启用</SelectItem>
                    <SelectItem value="inactive">禁用</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>等级权益</Label>
              <div className="flex gap-2">
                <Input
                  value={benefitInput}
                  onChange={(e) => setBenefitInput(e.target.value)}
                  onKeyUp={(e) => e.key === 'Enter' && handleAddBenefit()}
                  placeholder="输入权益后回车添加"
                />
                <Button variant="outline" onClick={handleAddBenefit}>
                  添加
                </Button>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {levelForm.benefits.map((benefit: string, index: number) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() =>
                      setLevelForm({ ...levelForm, benefits: levelForm.benefits.filter((_: string, i: number) => i !== index) })
                    }
                  >
                    {benefit} ×
                  </Badge>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
