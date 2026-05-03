<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { ArrowLeft, Folder, Hash, Tag, ArrowUpDown, Image, Save } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/card/Card.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Select, { SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select/Select.vue'
import { getServiceCategoryDetail, createServiceCategory, updateServiceCategory, getServiceCategoryTree } from '@/api/serviceCategory'
import { useRouter, useRoute } from 'vue-router'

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

const router = useRouter()
const route = useRoute()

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
</script>

<template>
  <div class="p-6 space-y-6">
    <div class="flex items-center gap-4">
      <Button variant="outline" @click="handleBack">
        <ArrowLeft class="w-4 h-4 mr-2" />
        返回
      </Button>
      <h2 class="text-2xl font-bold">{{ pageTitle }}</h2>
    </div>

    <Card>
      <CardHeader>
        <CardTitle>基本信息</CardTitle>
      </CardHeader>
      <CardContent>
        <form class="space-y-6 max-w-2xl" @submit.prevent="handleSubmit">
          <div class="space-y-2">
            <Label>类目名称 <span class="text-red-500">*</span></Label>
            <div class="flex items-center gap-2">
              <Folder class="w-4 h-4 text-muted-foreground" />
              <Input
                v-model="form.name"
                placeholder="请输入类目名称"
                maxlength="100"
                :class="{ 'border-red-500': formErrors.name }"
              />
            </div>
            <p v-if="formErrors.name" class="text-sm text-red-500">{{ formErrors.name }}</p>
            <p class="text-xs text-muted-foreground">{{ form.name.length }}/100</p>
          </div>

          <div class="space-y-2">
            <Label>类目编码 <span class="text-red-500">*</span></Label>
            <div class="flex items-center gap-2">
              <Hash class="w-4 h-4 text-muted-foreground" />
              <Input
                v-model="form.code"
                placeholder="请输入类目编码，如：PET_GROOMING"
                maxlength="50"
                :class="{ 'border-red-500': formErrors.code }"
              />
            </div>
            <p v-if="formErrors.code" class="text-sm text-red-500">{{ formErrors.code }}</p>
            <p class="text-xs text-muted-foreground">编码只能包含大写字母、数字、下划线和短横线</p>
          </div>

          <div class="space-y-2">
            <Label>类目图标</Label>
            <div class="flex items-center gap-2">
              <Image class="w-4 h-4 text-muted-foreground" />
              <Input
                v-model="form.icon"
                placeholder="请输入图标名称"
              />
            </div>
            <div v-if="form.icon" class="flex items-center gap-2 p-3 bg-muted rounded-lg mt-2">
              <Tag class="w-6 h-6 text-primary" />
              <span class="text-sm">{{ form.icon }}</span>
            </div>
          </div>

          <div class="space-y-2">
            <Label>父级类目</Label>
            <Select :model-value="form.parentId?.toString() || ''" @update:model-value="handleParentChange">
              <SelectTrigger>
                <SelectValue placeholder="请选择父级类目，不选则为根类目" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">根类目</SelectItem>
                <template v-for="cat in categoryTree" :key="cat.id">
                  <SelectItem :value="cat.id.toString()">{{ cat.name }}</SelectItem>
                  <template v-if="cat.children">
                    <template v-for="child in cat.children" :key="child.id">
                      <SelectItem :value="child.id.toString()" class="pl-8">└─ {{ child.name }}</SelectItem>
                    </template>
                  </template>
                </template>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <Label>类目层级</Label>
            <div class="flex items-center gap-2">
              <ArrowUpDown class="w-4 h-4 text-muted-foreground" />
              <Input :model-value="form.level" type="number" disabled />
            </div>
            <p class="text-xs text-muted-foreground">根据父级类目自动计算，根类目为 1 级</p>
          </div>

          <div class="space-y-2">
            <Label>排序 <span class="text-red-500">*</span></Label>
            <div class="flex items-center gap-2">
              <ArrowUpDown class="w-4 h-4 text-muted-foreground" />
              <Input
                v-model.number="form.sort"
                type="number"
                placeholder="数值越小越靠前"
                :class="{ 'border-red-500': formErrors.sort }"
              />
            </div>
            <p v-if="formErrors.sort" class="text-sm text-red-500">{{ formErrors.sort }}</p>
            <p class="text-xs text-muted-foreground">数值越小越靠前</p>
          </div>

          <div class="flex gap-3 pt-4">
            <Button type="submit" :loading="submitLoading">
              <Save class="w-4 h-4 mr-2" />
              保存
            </Button>
            <Button type="button" variant="outline" @click="handleBack">
              取消
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
