// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/product-categories/attribute-edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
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

const route = getRoute()
const router = getRouter()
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
<Card ><CardContent className={"pt-6"}><div className={"flex items-center justify-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
