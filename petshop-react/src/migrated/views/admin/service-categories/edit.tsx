// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/service-categories/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { ArrowLeft, Folder, Hash, Tag, ArrowUpDown, Image, Save } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getServiceCategoryDetail, createServiceCategory, updateServiceCategory, getServiceCategoryTree } from '@/api/serviceCategory'
import { getRouter, getRoute } from '@/migration/compat/router'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
interface ServiceCategory {
  id?: number
  name: string
  code: string
  icon?: string
  parentId?: number
  level: number
  sort: number
}

interface TreeCategory {
  id: number
  name: string
  code: string
  children?: TreeCategory[]
  hasChildren: boolean
}

const router = getRouter()
const route = getRoute()

const loading = ref(false)
const submitLoading = ref(false)
const categoryTree = ref<TreeCategory[]>([])
const formErrors = ref<Record<string, string>>({})

const isEdit = computed(() => !!route.query.id)
const pageTitle = computed(() => isEdit.value ? '编辑服务类目' : '新增服务类目')

const form = ref<ServiceCategory>({
  name: '',
  code: '',
  icon: '',
  parentId: undefined,
  level: 1,
  sort: 0
})

const loadCategoryTree = async () => {
  try {
    const data = await getServiceCategoryTree()
    categoryTree.value = data || []
  } catch (error: any) {
    console.error('加载类目树失败:', error)
  }
}

const loadCategoryDetail = async () => {
  const id = route.query.id as string
  if (!id) return

  loading.value = true
  try {
    const data = await getServiceCategoryDetail(parseInt(id))
    form.value = {
      id: data.id,
      name: data.name,
      code: data.code,
      icon: data.icon || '',
      parentId: data.parentId,
      level: data.level,
      sort: data.sort
    }
  } catch (error: any) {
    toast.error(error.message || '加载类目详情失败')
    console.error('Error loading category detail:', error)
  } finally {
    loading.value = false
  }
}

const handleParentChange = (value: string) => {
  const parentId = value ? parseInt(value) : undefined
  if (parentId) {
    const parent = findCategoryById(categoryTree.value, parentId)
    if (parent) {
      form.value.level = parent.level + 1
    }
  } else {
    form.value.level = 1
  }
  form.value.parentId = parentId
}

const findCategoryById = (categories: TreeCategory[], id: number): TreeCategory | null => {
  for (const category of categories) {
    if (category.id === id) {
      return category
    }
    if (category.children) {
      const found = findCategoryById(category.children, id)
      if (found) return found
    }
  }
  return null
}

const validateForm = (): boolean => {
  formErrors.value = {}
  
  if (!form.value.name) {
    formErrors.value.name = '请输入类目名称'
  } else if (form.value.name.length < 2 || form.value.name.length > 100) {
    formErrors.value.name = '长度在 2 到 100 个字符'
  }

  if (!form.value.code) {
    formErrors.value.code = '请输入类目编码'
  } else if (!/^[A-Z0-9_-]+$/.test(form.value.code)) {
    formErrors.value.code = '编码只能包含大写字母、数字、下划线和短横线'
  }

  if (!form.value.sort && form.value.sort !== 0) {
    formErrors.value.sort = '请输入排序值'
  } else if (typeof form.value.sort !== 'number') {
    formErrors.value.sort = '排序值必须为数字'
  }

  return Object.keys(formErrors.value).length === 0
}

const handleSubmit = async () => {
  if (!validateForm()) return

  submitLoading.value = true
  try {
    if (isEdit.value && form.value.id) {
      await updateServiceCategory(form.value.id, form.value)
      toast.success('更新成功')
    } else {
      await createServiceCategory(form.value)
      toast.success('创建成功')
    }
    router.push({ path: '/admin/service-categories' })
  } catch (error: any) {
    toast.error(error.message || '操作失败，请重试')
    console.error('Error saving category:', error)
  } finally {
    submitLoading.value = false
  }
}

const handleBack = () => {
  router.back()
}

onMounted(() => {
  loadCategoryTree()
  if (route.query.parentId) {
    form.value.parentId = parseInt(route.query.parentId as string)
    handleParentChange(route.query.parentId as string)
  }
  if (route.query.id) {
    loadCategoryDetail()
  }
})

    return { __jsx: () => (
<div className={"vs-5k44q3 p-6 space-y-6"}><div className={"flex items-center gap-4"}><Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button>
<h2 className={"text-2xl font-bold"}>{pageTitle.value}</h2></div>
<Card ><CardHeader ><CardTitle >基本信息</CardTitle></CardHeader>
<CardContent ><form className={"space-y-6 max-w-2xl"} onSubmit={(e) => { e.preventDefault(); return (handleSubmit)(e) }}><div className={"space-y-2"}><Label >类目名称 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex items-center gap-2"}><Folder className={"w-4 h-4 text-muted-foreground"} />
<Input placeholder={"请输入类目名称"} maxLength={"100"} className={cn("", { 'border-red-500': formErrors.value?.name })} /></div>
<p className={"text-sm text-red-500"}>{formErrors.value?.name}</p>
<p className={"text-xs text-muted-foreground"}>{form.value?.name.length}
/100</p></div>
<div className={"space-y-2"}><Label >类目编码 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex items-center gap-2"}><Hash className={"w-4 h-4 text-muted-foreground"} />
<Input placeholder={"请输入类目编码，如：PET_GROOMING"} maxLength={"50"} className={cn("", { 'border-red-500': formErrors.value?.code })} /></div>
<p className={"text-sm text-red-500"}>{formErrors.value?.code}</p>
<p className={"text-xs text-muted-foreground"}>编码只能包含大写字母、数字、下划线和短横线</p></div>
<div className={"space-y-2"}><Label >类目图标</Label>
<div className={"flex items-center gap-2"}><Image className={"w-4 h-4 text-muted-foreground"} />
<Input placeholder={"请输入图标名称"} /></div>
<div className={"flex items-center gap-2 p-3 bg-muted rounded-lg mt-2"}><Tag className={"w-6 h-6 text-primary"} />
<span className={"text-sm"}>{form.value?.icon}</span></div></div>
<div className={"space-y-2"}><Label >父级类目</Label>
<Select modelValue={form.value?.parentId?.toString() || ''} onValueChange={(v) => { handleParentChange }}><SelectTrigger ><SelectValue placeholder={"请选择父级类目，不选则为根类目"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>根类目</SelectItem>
{(categoryTree.value)?.map((cat) => (<><SelectItem value={cat.id.toString()}>{cat.name}</SelectItem>
<>{(cat.children)?.map((child) => (<><SelectItem className={"pl-8"} value={child.id.toString()}>└─ 
{child.name}</SelectItem></>))}</></>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >类目层级</Label>
<div className={"flex items-center gap-2"}><ArrowUpDown className={"w-4 h-4 text-muted-foreground"} />
<Input modelValue={form.value?.level} type={"number"} disabled={true} /></div>
<p className={"text-xs text-muted-foreground"}>根据父级类目自动计算，根类目为 1 级</p></div>
<div className={"space-y-2"}><Label >排序 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex items-center gap-2"}><ArrowUpDown className={"w-4 h-4 text-muted-foreground"} />
<Input type={"number"} placeholder={"数值越小越靠前"} className={cn("", { 'border-red-500': formErrors.value?.sort })} /></div>
<p className={"text-sm text-red-500"}>{formErrors.value?.sort}</p>
<p className={"text-xs text-muted-foreground"}>数值越小越靠前</p></div>
<div className={"flex gap-3 pt-4"}><Button type={"submit"} loading={submitLoading.value}><Save className={"w-4 h-4 mr-2"} />
 保存 </Button>
<Button type={"button"} variant={"outline"} onClick={handleBack}> 取消 </Button></div></form></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
