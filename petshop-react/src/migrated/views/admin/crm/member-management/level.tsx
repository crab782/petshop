// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/member-management/level.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Star, Crown, Award } from '@/migration/compat/icons'
import {
  getMemberLevels,
  createMemberLevel,
  updateMemberLevel,
  deleteMemberLevel
} from '@/api/admin/crm'
import type { MemberLevel, MemberLevelParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Level = LevelPage
export default function LevelPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const levelList = ref<MemberLevel[]>([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentLevel = ref<MemberLevel | null>(null)

const levelForm = reactive<MemberLevelParams>({
  name: '',
  level: 1,
  minGrowthValue: 0,
  discount: 100,
  pointsRate: 1,
  icon: '',
  color: '#409EFF',
  benefits: []
})

const benefitInput = ref('')

const loadLevels = async () => {
  loading.value = true
  try {
    levelList.value = await getMemberLevels()
  } catch (error) {
    toast.error('加载会员等级失败')
    console.error('Error loading levels:', error)
  } finally {
    loading.value = false
  }
}

const handleOpenCreate = () => {
  isEdit.value = false
  currentLevel.value = null
  levelForm.name = ''
  levelForm.level = levelList.value.length + 1
  levelForm.minGrowthValue = 0
  levelForm.discount = 100
  levelForm.pointsRate = 1
  levelForm.icon = ''
  levelForm.color = '#409EFF'
  levelForm.benefits = []
  benefitInput.value = ''
  dialogVisible.value = true
}

const handleOpenEdit = (level: MemberLevel) => {
  isEdit.value = true
  currentLevel.value = level
  levelForm.name = level.name
  levelForm.level = level.level
  levelForm.minGrowthValue = level.minGrowthValue
  levelForm.discount = level.discount
  levelForm.pointsRate = level.pointsRate
  levelForm.icon = level.icon || ''
  levelForm.color = level.color || '#409EFF'
  levelForm.benefits = level.benefits || []
  benefitInput.value = ''
  dialogVisible.value = true
}

const handleAddBenefit = () => {
  if (benefitInput.value.trim()) {
    levelForm.benefits.push(benefitInput.value.trim())
    benefitInput.value = ''
  }
}

const handleRemoveBenefit = (index: number) => {
  levelForm.benefits.splice(index, 1)
}

const handleSubmit = async () => {
  if (!levelForm.name.trim()) {
    toast.warning('请输入等级名称')
    return
  }
  
  try {
    if (isEdit.value && currentLevel.value) {
      await updateMemberLevel(currentLevel.value.id, levelForm)
      toast.success('更新成功')
    } else {
      await createMemberLevel(levelForm)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    await loadLevels()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
    console.error('Error saving level:', error)
  }
}

const handleDelete = async (level: MemberLevel) => {
  if (!confirm(`确定要删除等级「${level.name}」吗？`)) return
  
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

onMounted(() => {
  loadLevels()
})

    return { __jsx: () => (
<div className={"vs-j2avx2 member-level-management space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span >CRM 管理</span>
<span >/</span>
<span className={"text-foreground"}>会员等级配置</span></nav>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>会员等级配置</CardTitle>
<Button onClick={handleOpenCreate}><Plus className={"h-4 w-4 mr-2"} />
 新增等级 </Button></div></CardHeader>
<CardContent ><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>等级</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>成长值要求</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>折扣</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>积分倍率</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>权益</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody className={"divide-y"}>{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"7"}> 加载中... </td></tr>) : ((levelList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"7"}> 暂无数据 </td></tr>) : null))}
{levelList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"7"}> 暂无数据 </td></tr>) : null}
{(levelList.value)?.map((level) => (<tr className={"hover:bg-muted/50"} key={level.id}><td className={"px-4 py-3"}><Badge style={[{ backgroundColor: level.color, color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}> Lv.
{level.level}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{level.name}</td>
<td className={"px-4 py-3 text-sm"}>{level.minGrowthValue}</td>
<td className={"px-4 py-3 text-sm"}>{level.discount}
%</td>
<td className={"px-4 py-3 text-sm"}>{level.pointsRate}
x</td>
<td className={"px-4 py-3"}><div className={"flex flex-wrap gap-1"}>{(level.benefits)?.map((benefit, index) => (<Badge className={"text-xs"} key={index} variant={"outline"}>{benefit}</Badge>))}</div></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleOpenEdit(level) }}><Edit className={"h-4 w-4 mr-1"} />
 编辑 </Button>
<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleDelete(level) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button></div></td></tr>))}</tbody></table></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >{isEdit.value ? '编辑等级' : '新增等级'}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >等级名称</Label>
<Input value={levelForm.name ?? ''} onChange={(e) => { levelForm.name = e.target?.value ?? e }} placeholder={"请输入等级名称"} /></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >等级序号</Label>
<Input value={levelForm.level ?? ''} onChange={(e) => { levelForm.level = e.target?.value ?? e }} type={"number"} placeholder={"等级序号"} /></div>
<div className={"space-y-2"}><Label >成长值要求</Label>
<Input value={levelForm.minGrowthValue ?? ''} onChange={(e) => { levelForm.minGrowthValue = e.target?.value ?? e }} type={"number"} placeholder={"成长值要求"} /></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >折扣 (%)</Label>
<Input value={levelForm.discount ?? ''} onChange={(e) => { levelForm.discount = e.target?.value ?? e }} type={"number"} placeholder={"折扣"} /></div>
<div className={"space-y-2"}><Label >积分倍率</Label>
<Input value={levelForm.pointsRate ?? ''} onChange={(e) => { levelForm.pointsRate = e.target?.value ?? e }} type={"number"} step={"0.1"} placeholder={"积分倍率"} /></div></div>
<div className={"space-y-2"}><Label >等级颜色</Label>
<Input value={levelForm.color ?? ''} onChange={(e) => { levelForm.color = e.target?.value ?? e }} type={"color"} /></div>
<div className={"space-y-2"}><Label >等级权益</Label>
<div className={"flex gap-2"}><Input value={benefitInput.value ?? ''} onChange={(e) => { benefitInput.value = e.target?.value ?? e }} placeholder={"输入权益后回车添加"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleAddBenefit)(e) }} />
<Button variant={"outline"} onClick={handleAddBenefit}>添加</Button></div>
<div className={"flex flex-wrap gap-2 mt-2"}>{(levelForm.benefits)?.map((benefit, index) => (<Badge className={"cursor-pointer"} key={index} variant={"secondary"} onClick={(e) => { handleRemoveBenefit(index) }}>{benefit}
 × </Badge>))}</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
