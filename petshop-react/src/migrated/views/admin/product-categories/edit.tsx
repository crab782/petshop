// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/product-categories/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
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
  getProductCategoryDetail,
  createProductCategory,
  updateProductCategory,
  getProductCategories
} from '@/api/productCategory'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
interface FormData {
  name: string
  parentId: number | null
  parentName: string
  icon: string
  sort: number
  status: boolean
  description: string
}

interface Category {
  id: number
  name: string
  children?: Category[]
}

const route = getRoute()
const router = getRouter()
const loading = ref(false)
const submitLoading = ref(false)
const categoryTree = ref<Category[]>([])

const isEdit = computed(() => !!route.query.id)

const formData = reactive<FormData>({
  name: '',
  parentId: null,
  parentName: '',
  icon: '',
  sort: 0,
  status: true,
  description: ''
})

const loadCategoryTree = async () => {
  try {
    const data = await getProductCategories()
    categoryTree.value = data || []
  } catch (error: any) {
    console.error('Error loading category tree:', error)
  }
}

const loadCategoryDetail = async () => {
  const id = route.query.id as string
  if (!id) return

  loading.value = true
  try {
    const data = await getProductCategoryDetail(id)
    Object.assign(formData, data)
  } catch (error: any) {
    toast.error(error.message || '加载类目详情失败')
    console.error('Error loading category detail:', error)
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.push({ path: '/admin/product-categories' })
}

const handleSubmit = async () => {
  if (!formData.name) {
    toast.warning('请输入类目名称')
    return
  }

  submitLoading.value = true
  try {
    const data = { ...formData }

    if (isEdit.value && route.query.id) {
      await updateProductCategory(route.query.id, data)
      toast.success('更新成功')
    } else {
      await createProductCategory(data)
      toast.success('创建成功')
    }

    handleBack()
  } catch (error: any) {
    toast.error(error.message || '保存失败')
    console.error('Error saving category:', error)
  } finally {
    submitLoading.value = false
  }
}

onMounted(() => {
  loadCategoryTree()
  if (isEdit.value) {
    loadCategoryDetail()
  }
})

    return { __jsx: () => (
<div className={"vs-kpsmz3 p-6"}><div className={"flex items-center gap-4 mb-6"}><Button variant={"ghost"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>{isEdit.value ? '编辑类目' : '新建类目'}</h2></div>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center justify-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
