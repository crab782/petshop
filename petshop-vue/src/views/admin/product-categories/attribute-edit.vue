<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Trash2 } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Switch from '@/components/ui/switch/Switch.vue'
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
</script>

<template>
  <div class="p-6">
    <div class="flex items-center gap-4 mb-6">
      <Button variant="ghost" @click="handleBack">
        <ArrowLeft class="h-4 w-4 mr-2" />
        返回
      </Button>
      <h2 class="text-xl font-semibold">{{ isEdit ? '编辑属性' : '新建属性' }}</h2>
    </div>

    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <form v-else class="space-y-6 max-w-[800px]">
          <div class="grid grid-cols-2 gap-6">
            <div class="space-y-2">
              <Label required>属性名称</Label>
              <Input
                v-model="formData.name"
                placeholder="请输入属性名称"
                maxlength="50"
              />
            </div>
            <div class="space-y-2">
              <Label required>所属类目</Label>
              <Input
                :model-value="formData.categoryName"
                disabled
                placeholder="请选择所属类目"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-6">
            <div class="space-y-2">
              <Label required>属性类型</Label>
              <Select v-model="formData.type">
                <SelectTrigger>
                  <SelectValue placeholder="请选择属性类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="type in attributeTypes"
                    :key="type.value"
                    :value="type.value"
                  >
                    {{ type.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="space-y-2">
              <Label>排序</Label>
              <Input
                v-model.number="formData.sort"
                type="number"
                placeholder="请输入排序值"
                min="0"
              />
            </div>
          </div>

          <div class="grid grid-cols-4 gap-4">
            <div class="flex items-center justify-between p-4 border rounded-lg">
              <Label class="cursor-pointer">是否必填</Label>
              <Switch v-model="formData.required" />
            </div>
            <div class="flex items-center justify-between p-4 border rounded-lg">
              <Label class="cursor-pointer">可搜索</Label>
              <Switch v-model="formData.searchable" />
            </div>
            <div class="flex items-center justify-between p-4 border rounded-lg">
              <Label class="cursor-pointer">可排序</Label>
              <Switch v-model="formData.sortable" />
            </div>
            <div class="flex items-center justify-between p-4 border rounded-lg">
              <Label class="cursor-pointer">可筛选</Label>
              <Switch v-model="formData.filterable" />
            </div>
          </div>

          <div class="flex items-center justify-between p-4 border rounded-lg w-48">
            <Label class="cursor-pointer">启用状态</Label>
            <Switch v-model="formData.status" />
          </div>

          <div v-if="formData.type === 'select' || formData.type === 'multi_select'">
            <div class="flex justify-between items-center mb-4">
              <Label class="text-base">属性值列表</Label>
              <Button type="button" size="sm" @click="handleAddValue">
                <Plus class="h-4 w-4 mr-2" />
                添加属性值
              </Button>
            </div>

            <div v-if="formData.values.length > 0" class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b">
                    <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-16">序号</th>
                    <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">属性值</th>
                    <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(value, index) in formData.values" :key="index" class="border-b last:border-0">
                    <td class="py-3 px-4 text-sm text-center">{{ index + 1 }}</td>
                    <td class="py-3 px-4">
                      <Input v-model="value.value" placeholder="请输入属性值" />
                    </td>
                    <td class="py-3 px-4 text-center">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        class="text-destructive hover:text-destructive"
                        @click="handleRemoveValue(index)"
                      >
                        <Trash2 class="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="py-8 text-center text-muted-foreground border rounded-lg">
              暂无属性值，请点击上方按钮添加
            </div>
          </div>

          <hr class="border-border" />

          <div class="flex gap-3">
            <Button type="button" :disabled="submitLoading" @click="handleSubmit">
              {{ submitLoading ? '保存中...' : '保存' }}
            </Button>
            <Button type="button" variant="outline" @click="handleBack">取消</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
