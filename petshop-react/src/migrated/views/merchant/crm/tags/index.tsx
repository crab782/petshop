// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/tags/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2 } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  getCustomerTags, createCustomerTag, updateCustomerTag, deleteCustomerTag,
  type CustomerTag
} from '@/api/crm'
import { createAsync } from '@/migration/compat/useAsync'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const tags = ref<CustomerTag[]>([])
const dialogVisible = ref(false)
const editMode = ref(false)
const currentTag = ref<Partial<CustomerTag>>({
  name: '',
  color: '#409EFF'
})

const { loading, execute } = createAsync(getCustomerTags)

const loadTags = async () => {
  const data = await execute()
  if (data) {
    tags.value = data || []
  }
}

const handleAdd = () => {
  editMode.value = false
  currentTag.value = {
    name: '',
    color: '#409EFF'
  }
  dialogVisible.value = true
}

const handleEdit = (row: CustomerTag) => {
  editMode.value = true
  currentTag.value = {
    id: row.id,
    name: row.name,
    color: row.color || '#409EFF'
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!currentTag.value.name) {
    toast.warning('请输入标签名称')
    return
  }

  try {
    if (editMode.value && currentTag.value.id) {
      await updateCustomerTag(currentTag.value.id, {
        name: currentTag.value.name,
        color: currentTag.value.color
      })
      toast.success('更新成功')
    } else {
      await createCustomerTag({
        name: currentTag.value.name,
        color: currentTag.value.color!
      })
      toast.success('创建成功')
    }
    dialogVisible.value = false
    loadTags()
  } catch (err: any) {
    toast.error(err.message || (editMode.value ? '更新失败' : '创建失败'))
  }
}

const handleDelete = async (row: CustomerTag) => {
  if (!confirm(`确定要删除标签「${row.name}」吗？删除后已标记的客户将失去该标签。`)) return

  try {
    await deleteCustomerTag(row.id)
    toast.success('删除成功')
    loadTags()
  } catch (err: any) {
    toast.error(err.message || '删除失败')
  }
}

const handleClose = () => {
  dialogVisible.value = false
  currentTag.value = {
    name: '',
    color: '#409EFF'
  }
}

const getTagUsageCount = (tagId: number) => {
  return Math.floor(Math.random() * 100)
}

onMounted(() => {
  loadTags()
})

    return { __jsx: () => (
<div className={"vs-svohb8 crm-tags max-w-6xl mx-auto"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><h2 className={"text-xl font-semibold"}>标签管理</h2>
<Button className={"flex items-center gap-2"} onClick={handleAdd}><Plus className={"w-4 h-4"} />
 添加标签 </Button></div></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null</CardContent></Card>
<div className={"fixed inset-0 bg-black/50 flex items-center justify-center z-50"} onClick={(e) => { ; return (handleClose)(e) }}><div className={"bg-background rounded-lg shadow-lg max-w-md w-full p-6"}><h3 className={"text-lg font-semibold mb-4"}>{editMode.value ? '编辑标签' : '添加标签'}</h3>
<div className={"space-y-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>标签名称 
<span className={"text-red-500"}>*</span></label>
<input className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"} placeholder={"请输入标签名称"} maxLength={"20"} />
<div className={"text-xs text-muted-foreground text-right"}>{currentTag.value?.name?.length || 0}
/20</div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>标签颜色 
<span className={"text-red-500"}>*</span></label>
<div className={"flex items-center gap-3"}><input className={"w-10 h-10 rounded cursor-pointer border"} type={"color"} />
<input className={"flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring"} placeholder={"#409EFF"} /></div>
<div className={"text-xs text-muted-foreground"}>点击选择标签颜色</div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>预览</label>
<div className={"p-3"}><span className={"inline-flex items-center px-4 py-2 rounded-full text-sm font-medium text-white"} style={[{ backgroundColor: currentTag.value?.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{currentTag.value?.name}</span></div>
null</div></div>
<div className={"flex justify-end gap-2 mt-6"}><Button variant={"outline"} onClick={handleClose}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}
