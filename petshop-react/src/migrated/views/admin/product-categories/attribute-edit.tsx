// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/product-categories/attribute-edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Trash2 } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  getCategoryAttributeDetail,
  createCategoryAttribute,
  updateCategoryAttribute
} from '@/api/productCategory'

export const AttributeEdit = AttributeEditPage
export default function AttributeEditPage() {
  const __vm = useCompatSetup(() => {
interface AttributeValue {
  id?: number
  value: string
  sort: number
}

interface FormData {
  name: string
  categoryId: number | null
  categoryName: string
  type: string
  required: boolean
  searchable: boolean
  sortable: boolean
  filterable: boolean
  values: AttributeValue[]
  sort: number
  status: boolean
}

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const submitLoading = ref(false)

const isEdit = computed(() => !!route.query.id)

const formData = reactive<FormData>({
  name: '',
  categoryId: null,
  categoryName: '',
  type: 'text',
  required: false,
  searchable: true,
  sortable: false,
  filterable: false,
  values: [],
  sort: 0,
  status: true
})

const attributeTypes = [
  { value: 'text', label: '文本' },
  { value: 'number', label: '数字' },
  { value: 'select', label: '单选' },
  { value: 'multi_select', label: '多选' },
  { value: 'date', label: '日期' },
  { value: 'datetime', label: '日期时间' },
  { value: 'boolean', label: '布尔值' },
  { value: 'color', label: '颜色' },
  { value: 'image', label: '图片' }
]

const loadAttributeDetail = async () => {
  const id = route.query.id as string
  if (!id) return

  loading.value = true
  try {
    const data = await getCategoryAttributeDetail(id)
    Object.assign(formData, data)
  } catch (error: any) {
    toast.error(error.message || '加载属性详情失败')
    console.error('Error loading attribute detail:', error)
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.push({ 
    path: '/admin/product-categories/attributes',
    query: { categoryId: formData.categoryId }
  })
}

const handleAddValue = () => {
  formData.values.push({
    value: '',
    sort: formData.values.length
  })
}

const handleRemoveValue = (index: number) => {
  formData.values.splice(index, 1)
}

const handleSubmit = async () => {
  if (!formData.name) {
    toast.warning('请输入属性名称')
    return
  }
  if (!formData.categoryId) {
    toast.warning('请选择所属类目')
    return
  }

  if ((formData.type === 'select' || formData.type === 'multi_select') && formData.values.length === 0) {
    toast.warning('请至少添加一个属性值')
    return
  }

  submitLoading.value = true
  try {
    const data = {
      ...formData,
      values: formData.values.map((v, index) => ({
        ...v,
        sort: index
      }))
    }

    if (isEdit.value && route.query.id) {
      await updateCategoryAttribute(route.query.id, data)
      toast.success('更新成功')
    } else {
      await createCategoryAttribute(data)
      toast.success('创建成功')
    }

    handleBack()
  } catch (error: any) {
    toast.error(error.message || '保存失败')
    console.error('Error saving attribute:', error)
  } finally {
    submitLoading.value = false
  }
}

onMounted(() => {
  if (route.query.categoryId) {
    formData.categoryId = Number(route.query.categoryId)
  }
  if (route.query.categoryName) {
    formData.categoryName = route.query.categoryName as string
  }
  
  if (isEdit.value) {
    loadAttributeDetail()
  }
})

    return { __jsx: () => (
<div className={"vs-z29xk0 p-6"}><div className={"flex items-center gap-4 mb-6"}><Button variant={"ghost"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>{isEdit.value ? '编辑属性' : '新建属性'}</h2></div>
<Card ><CardContent className={"pt-6"}>{loading.value ? (<div className={"flex items-center justify-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<form className={"space-y-6 max-w-[800px]"}><div className={"grid grid-cols-2 gap-6"}><div className={"space-y-2"}><Label required={true}>属性名称</Label>
<Input value={formData.name ?? ''} onChange={(e) => { formData.name = e.target?.value ?? e }} placeholder={"请输入属性名称"} maxLength={"50"} /></div>
<div className={"space-y-2"}><Label required={true}>所属类目</Label>
<Input modelValue={formData.categoryName} disabled={true} placeholder={"请选择所属类目"} /></div></div>
<div className={"grid grid-cols-2 gap-6"}><div className={"space-y-2"}><Label required={true}>属性类型</Label>
<Select value={formData.type} onValueChange={(v) => { formData.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择属性类型"} /></SelectTrigger>
<SelectContent >{(attributeTypes)?.map((type) => (<SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >排序</Label>
<Input value={formData.sort ?? ''} onChange={(e) => { formData.sort = e.target?.value ?? e }} type={"number"} placeholder={"请输入排序值"} min={"0"} /></div></div>
<div className={"grid grid-cols-4 gap-4"}><div className={"flex items-center justify-between p-4 border rounded-lg"}><Label className={"cursor-pointer"}>是否必填</Label>
<Switch modelValue={formData.required} onUpdate={(v) => { formData.required = v }} /></div>
<div className={"flex items-center justify-between p-4 border rounded-lg"}><Label className={"cursor-pointer"}>可搜索</Label>
<Switch modelValue={formData.searchable} onUpdate={(v) => { formData.searchable = v }} /></div>
<div className={"flex items-center justify-between p-4 border rounded-lg"}><Label className={"cursor-pointer"}>可排序</Label>
<Switch modelValue={formData.sortable} onUpdate={(v) => { formData.sortable = v }} /></div>
<div className={"flex items-center justify-between p-4 border rounded-lg"}><Label className={"cursor-pointer"}>可筛选</Label>
<Switch modelValue={formData.filterable} onUpdate={(v) => { formData.filterable = v }} /></div></div>
<div className={"flex items-center justify-between p-4 border rounded-lg w-48"}><Label className={"cursor-pointer"}>启用状态</Label>
<Switch modelValue={formData.status} onUpdate={(v) => { formData.status = v }} /></div>
{formData.type === 'select' || formData.type === 'multi_select' ? (<div ><div className={"flex justify-between items-center mb-4"}><Label className={"text-base"}>属性值列表</Label>
<Button type={"button"} size={"sm"} onClick={handleAddValue}><Plus className={"h-4 w-4 mr-2"} />
 添加属性值 </Button></div>
{formData.values.length > 0 ? (<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-16"}>序号</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>属性值</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24"}>操作</th></tr></thead>
<tbody >{(formData.values)?.map((value, index) => (<tr className={"border-b last:border-0"} key={index}><td className={"py-3 px-4 text-sm text-center"}>{index + 1}</td>
<td className={"py-3 px-4"}><Input value={value.value ?? ''} onChange={(e) => { value.value = e.target?.value ?? e }} placeholder={"请输入属性值"} /></td>
<td className={"py-3 px-4 text-center"}><Button className={"text-destructive hover:text-destructive"} type={"button"} variant={"ghost"} size={"sm"} onClick={(e) => { handleRemoveValue(index) }}><Trash2 className={"h-4 w-4"} /></Button></td></tr>))}</tbody></table></div>) : (<div className={"py-8 text-center text-muted-foreground border rounded-lg"}> 暂无属性值，请点击上方按钮添加 </div>)}
null</div>) : null}
<hr className={"border-border"} />
<div className={"flex gap-3"}><Button type={"button"} disabled={submitLoading.value} onClick={handleSubmit}>{submitLoading.value ? '保存中...' : '保存'}</Button>
<Button type={"button"} variant={"outline"} onClick={handleBack}>取消</Button></div></form>)}
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
