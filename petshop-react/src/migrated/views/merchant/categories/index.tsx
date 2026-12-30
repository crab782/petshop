/* 由 petshop-vue 自动迁移生成：views/merchant/categories/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
<<<<<<< HEAD
import { useAsync, useForm } from '@/migration/compat/composables'
=======
import { useAsync, useForm } from '@/migration/compat/hooks'
>>>>>>> origin/main
import { getAllServiceCategories, type Category, type CategoryFormData } from '@/api/merchant'
import { Plus, Pencil, Trash2, CheckCircle, XCircle } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { deleteServiceCategory, createServiceCategory, updateServiceCategory } from '@/api/merchant'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const categoryListAsync = useAsync<any[]>(async () => {
  try {
    const data = await getAllServiceCategories()
    return data
  } catch (error) {
    toast.error('获取分类列表失败')
    return []
  }
})

const categoryList = ref<Category[]>([])

const createDialogVisible = ref(false)
const deleteDialogVisible = ref(false)
const currentCategory = ref<Category | null>(null)

const createForm = useForm<CategoryFormData>({
  name: '',
  description: '',
  icon: '',
  sort: 0,
  status: 1
})

const editForm = useForm<CategoryFormData>({
  name: '',
  description: '',
  icon: '',
  sort: 0,
  status: 1
})

const formErrors = ref<Record<string, string>>({})

const validate = (data: CategoryFormData) => {
  const errors: Record<string, string> = {}
  if (!data.name || !data.name.trim()) {
    errors.name = '请输入分类名称'
  }
  if (data.description && data.description.length > 255) {
    errors.description = '描述内容不能超过255个字符'
  }
  if (data.icon && data.icon.length > 50) {
    errors.icon = '图标名称不能超过50个字符'
  }
  formErrors.value = errors
  return Object.keys(errors).length === 0
}

const fetchCategories = async () => {
  const data = await categoryListAsync.execute()
  if (data) {
    categoryList.value = data
  }
}

const openCreateDialog = () => {
  createForm.reset()
  formErrors.value = {}
  createDialogVisible.value = true
}

const handleCreate = async () => {
  if (!validate(createForm.formData)) {
    return
  }

  try {
    await createServiceCategory(createForm.formData)
    toast.success('创建成功')
    createDialogVisible.value = false
    fetchCategories()
  } catch (error) {
    toast.error('创建失败')
  }
}

const openEditDialog = (category: Category) => {
  editForm.formData = {
    name: category.name,
    description: category.description || '',
    icon: category.icon || '',
    sort: category.sort,
    status: category.status
  }
  formErrors.value = {}
  currentCategory.value = category
}

const handleEdit = async () => {
  if (!validate(editForm.formData) || !currentCategory.value) {
    return
  }

  try {
    await updateServiceCategory(currentCategory.value.id, editForm.formData)
    toast.success('更新成功')
    fetchCategories()
  } catch (error) {
    toast.error('更新失败')
  }
}

const openDeleteDialog = (category: Category) => {
  currentCategory.value = category
  deleteDialogVisible.value = true
}

const handleDelete = async () => {
  if (!currentCategory.value) {
    return
  }

  try {
    await deleteServiceCategory(currentCategory.value.id)
    toast.success('删除成功')
    deleteDialogVisible.value = false
    fetchCategories()
  } catch (error) {
    toast.error('删除失败')
  }
}

const toggleStatus = async (category: Category) => {
  const newStatus = (category.status as any) === 1 ? 0 : 1

  try {
    await updateServiceCategory(category.id, {
      name: category.name,
      description: category.description || '',
      icon: category.icon || '',
      sort: category.sort,
      status: newStatus as any
    })
    toast.success('状态更新成功')
    fetchCategories()
  } catch (error) {
    toast.error('状态更新失败')
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

onMounted(() => {
  fetchCategories()
})

    return { __jsx: () => (
<div className={"vs-t4yh1y categories-page"}><div className={"page-header"}><h1 className={"page-title"}>分类管理</h1>
<Button variant={"default"} onClick={openCreateDialog}><Plus className={"w-4 h-4 mr-1"} />
 添加分类 </Button></div>
{categoryListAsync.loading.value ? (<div className={"flex justify-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div ><div className={"rounded-md border"}><div className={"overflow-x-auto"}><table className={"w-full text-sm"}><thead ><tr className={"border-b bg-gray-50/50"}><th className={"h-10 px-4 text-left font-medium text-gray-500"}>分类名称</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>描述</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>排序</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>状态</th>
<th className={"h-10 px-4 text-left font-medium text-gray-500"}>创建时间</th>
<th className={"h-10 px-4 text-right font-medium text-gray-500"}>操作</th></tr></thead>
<tbody >{categoryList.value?.length === 0 ? (<tr ><td className={"h-24 text-center text-gray-500"} colSpan={6}> 暂无分类数据 </td></tr>) : null}
{(categoryList.value)?.map((category) => (<tr className={"border-b transition-colors hover:bg-gray-50/30"} key={category.id}><td className={"px-4 py-3 font-medium"}>{category.name}</td>
<td className={"px-4 py-3 max-w-[200px] truncate"}>{category.description || '-'}</td>
<td className={"px-4 py-3"}>{category.sort}</td>
<td className={"px-4 py-3"}><Badge variant={(category.status as any) === 1 ? 'default' : 'secondary'}>{(category.status as any) === 1 ? '启用' : '禁用'}</Badge></td>
<td className={"px-4 py-3"}>{formatDate(category.createdAt)}</td>
<td className={"px-4 py-3 text-right"}><div className={"flex gap-1 justify-end"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { toggleStatus(category) }}>{(category.status as any) === 0 ? (<CheckCircle className={"w-4 h-4"} />) : (<XCircle className={"w-4 h-4"} />)}
null</Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { openEditDialog(category) }}><Pencil className={"w-4 h-4"} /></Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { openDeleteDialog(category) }}><Trash2 className={"w-4 h-4"} /></Button></div></td></tr>))}</tbody></table></div></div></div>)}
null
<Dialog open={createDialogVisible.value} onOpenChange={(v) => { createDialogVisible.value = v }}><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >添加分类</DialogTitle></DialogHeader>
<form className={"space-y-4"} onSubmit={(e) => { e.preventDefault(); return handleCreate() }}><div className={"space-y-2"}><Label htmlFor={"create-name"}>分类名称 
<span className={"text-red-500"}>*</span></Label>
<Input id={"create-name"} value={createForm.formData.name ?? ''} onChange={(e) => { (createForm.formData.name as any) = e.target?.value ?? e }} placeholder={"请输入分类名称"} className={cn("", { 'border-red-500': formErrors.value?.name })} />
{formErrors.value?.name ? (<p className={"text-sm text-red-500"}>{formErrors.value?.name}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"create-description"}>描述</Label>
<textarea id={"create-description"} value={createForm.formData.description ?? ''} onChange={(e) => { createForm.formData.description = e.target.value }} placeholder={"请输入分类描述（可选）"} rows={3} className={cn("flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", { 'border-red-500': formErrors.value?.description })} />
{formErrors.value?.description ? (<p className={"text-sm text-red-500"}>{formErrors.value?.description}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"create-icon"}>图标</Label>
<Input id={"create-icon"} value={createForm.formData.icon ?? ''} onChange={(e) => { (createForm.formData.icon as any) = e.target?.value ?? e }} placeholder={"请输入图标名称（可选）"} className={cn("", { 'border-red-500': formErrors.value?.icon })} />
{formErrors.value?.icon ? (<p className={"text-sm text-red-500"}>{formErrors.value?.icon}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"create-sort"}>排序</Label>
<Input id={"create-sort"} value={createForm.formData.sort ?? ''} onChange={(e) => { (createForm.formData.sort as any) = e.target?.value ?? e }} type={"number"} placeholder={"请输入排序值"} /></div></form>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { createDialogVisible.value = false }}>取消</Button>
<Button variant={"default"} onClick={handleCreate}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={!!currentCategory.value && !deleteDialogVisible.value} onOpenChange={(e) => { (open: boolean) => { if (!open) currentCategory.value = null } }}>{currentCategory.value ? (<DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >编辑分类</DialogTitle></DialogHeader>
<form className={"space-y-4"} onSubmit={(e) => { e.preventDefault(); return handleEdit() }}><div className={"space-y-2"}><Label htmlFor={"edit-name"}>分类名称 
<span className={"text-red-500"}>*</span></Label>
<Input id={"edit-name"} value={editForm.formData.name ?? ''} onChange={(e) => { (editForm.formData.name as any) = e.target?.value ?? e }} placeholder={"请输入分类名称"} className={cn("", { 'border-red-500': formErrors.value?.name })} />
{formErrors.value?.name ? (<p className={"text-sm text-red-500"}>{formErrors.value?.name}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"edit-description"}>描述</Label>
<textarea id={"edit-description"} value={editForm.formData.description ?? ''} onChange={(e) => { editForm.formData.description = e.target.value }} placeholder={"请输入分类描述（可选）"} rows={3} className={cn("flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", { 'border-red-500': formErrors.value?.description })} />
{formErrors.value?.description ? (<p className={"text-sm text-red-500"}>{formErrors.value?.description}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"edit-icon"}>图标</Label>
<Input id={"edit-icon"} value={editForm.formData.icon ?? ''} onChange={(e) => { (editForm.formData.icon as any) = e.target?.value ?? e }} placeholder={"请输入图标名称（可选）"} className={cn("", { 'border-red-500': formErrors.value?.icon })} />
{formErrors.value?.icon ? (<p className={"text-sm text-red-500"}>{formErrors.value?.icon}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"edit-sort"}>排序</Label>
<Input id={"edit-sort"} value={editForm.formData.sort ?? ''} onChange={(e) => { (editForm.formData.sort as any) = e.target?.value ?? e }} type={"number"} placeholder={"请输入排序值"} /></div></form>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { currentCategory.value = null }}>取消</Button>
<Button variant={"default"} onClick={handleEdit}>确定</Button></DialogFooter></DialogContent>) : null}</Dialog>
<AlertDialog open={deleteDialogVisible.value} onOpenChange={(v) => { deleteDialogVisible.value = v }}><AlertDialogContent ><AlertDialogHeader ><AlertDialogTitle >确认删除</AlertDialogTitle>
<AlertDialogDescription > 确定要删除分类 "
{currentCategory.value?.name}
" 吗？此操作不可恢复。 </AlertDialogDescription></AlertDialogHeader>
<AlertDialogFooter ><AlertDialogCancel onClick={(e) => { deleteDialogVisible.value = false }}>取消</AlertDialogCancel>
<AlertDialogAction onClick={handleDelete}>确定</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div>
    ) }
  })
  return __vm.__jsx()
}
