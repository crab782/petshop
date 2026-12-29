// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/levels/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog'
import { Plus, Pencil, Trash2, Search, RefreshCw } from '@/migration/compat/icons'
import {
  getMemberLevels,
  createMemberLevel,
  updateMemberLevel,
  deleteMemberLevel,
  type MemberLevel
} from '@/api/crm'
import { toast } from 'sonner'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const levelList = ref<MemberLevel[]>([])
const loading = ref(false)
const dialogOpen = ref(false)
const isEdit = ref(false)
const currentLevel = ref<MemberLevel | null>(null)

const searchForm = ref({
  keyword: ''
})

const form = ref({
  name: '',
  minPoints: 0,
  discount: 100,
  description: ''
})

const fetchLevels = async () => {
  loading.value = true
  try {
    const res = await getMemberLevels()
    levelList.value = (res || []).filter(level =>
      !searchForm.value.keyword || level.name?.includes(searchForm.value.keyword)
    )
  } catch (error) {
    console.error('获取会员等级失败:', error)
    toast.error('获取会员等级失败，请稍后重试')
    levelList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchLevels()
}

const handleReset = () => {
  searchForm.value = { keyword: '' }
  fetchLevels()
}

const handleAdd = () => {
  isEdit.value = false
  currentLevel.value = null
  form.value = {
    name: '',
    minPoints: 0,
    discount: 100,
    description: ''
  }
  dialogOpen.value = true
}

const handleEdit = (row: MemberLevel) => {
  isEdit.value = true
  currentLevel.value = row
  form.value = {
    name: row.name || '',
    minPoints: row.minPoints || 0,
    discount: row.discount || 100,
    description: row.description || ''
  }
  dialogOpen.value = true
}

const handleSubmit = async () => {
  if (!form.value.name) {
    toast.warning('请填写等级名称')
    return
  }

  try {
    if (isEdit.value && currentLevel.value) {
      await updateMemberLevel(currentLevel.value.id, form.value)
      toast.success('更新成功')
    } else {
      await createMemberLevel(form.value)
      toast.success('添加成功')
    }
    dialogOpen.value = false
    fetchLevels()
  } catch (error: any) {
    console.error('操作失败:', error)
    toast.error(isEdit.value ? '更新失败，请稍后重试' : '添加失败，请稍后重试')
  }
}

const confirmDelete = (row: MemberLevel) => {
  if (row.id === 1) {
    toast.warning('默认等级不能删除')
    return
  }
  currentLevel.value = row
  dialogOpen.value = true
}

const handleDelete = async () => {
  if (!currentLevel.value) return
  try {
    await deleteMemberLevel(currentLevel.value.id)
    toast.success('删除成功')
    dialogOpen.value = false
    fetchLevels()
  } catch (error: any) {
    console.error('删除失败:', error)
    toast.error('删除失败，请稍后重试')
  }
}

onMounted(() => {
  fetchLevels()
})

    return { __jsx: () => (
<div className={"vs-te6o3q levels-page p-6"}><Card className={"rounded-xl mb-4"}><CardHeader className={"flex flex-row items-center justify-between pb-2"}><CardTitle className={"text-xl"}>会员等级管理</CardTitle>
<Button variant={"default"} onClick={handleAdd}><Plus className={"h-4 w-4 mr-1"} />
 添加等级 </Button></CardHeader></Card>
<Card className={"rounded-xl mb-4"}><CardContent className={"p-4"}><div className={"flex gap-3"}><Input className={"max-w-[180px]"} placeholder={"请输入等级名称"} />
<Button variant={"default"} onClick={handleSearch}><Search className={"h-4 w-4 mr-1"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-1"} />
 重置 </Button></div></CardContent></Card>
<Card className={"rounded-xl"}><CardContent className={"p-0"}><div className={"flex justify-center py-12"}><RefreshCw className={"h-8 w-8 animate-spin text-blue-500"} /></div>
null</CardContent></Card>
<Dialog ><DialogContent ><DialogHeader ><DialogTitle >{isEdit.value ? '编辑会员等级' : currentLevel.value ? '删除确认' : '添加会员等级'}</DialogTitle></DialogHeader>
<div className={"py-4"}><p >确定要删除等级"
{currentLevel.value?.name}
"吗？此操作不可撤销。</p></div>
null
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogOpen.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button>
<Button variant={"destructive"} onClick={handleDelete}>确定删除</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
