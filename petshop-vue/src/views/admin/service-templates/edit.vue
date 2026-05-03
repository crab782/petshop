<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Trash2, Eye } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  getServiceTemplateDetail,
  createServiceTemplate,
  updateServiceTemplate
} from '@/api/serviceTemplate'

interface ServiceItem {
  name: string
  description: string
  price: number
  duration: number
  sort: number
}

interface FormData {
  name: string
  description: string
  category: string
  serviceItems: ServiceItem[]
}

const route = useRoute()
const router = useRouter()
const submitLoading = ref(false)
const previewVisible = ref(false)

const isEdit = computed(() => !!route.query.id)

const formData = reactive<FormData>({
  name: '',
  description: '',
  category: '',
  serviceItems: []
})

const totalDuration = computed(() => {
  return formData.serviceItems.reduce((sum, item) => sum + item.duration, 0)
})

const totalPrice = computed(() => {
  return formData.serviceItems.reduce((sum, item) => sum + item.price, 0)
})

const getCategoryLabel = (category: string): string => {
  const categoryMap: Record<string, string> = {
    grooming: '宠物美容',
    medical: '宠物医疗',
    training: '宠物训练',
    boarding: '宠物寄养',
    photography: '宠物摄影',
    other: '其他'
  }
  return categoryMap[category] || category
}

const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours > 0) {
    return `${hours}小时${mins}分钟`
  }
  return `${mins}分钟`
}

const validateServiceItems = (): boolean => {
  if (formData.serviceItems.length === 0) {
    toast.warning('请至少添加一个服务项')
    return false
  }

  for (let i = 0; i < formData.serviceItems.length; i++) {
    const item = formData.serviceItems[i]
    if (!item.name || !item.name.trim()) {
      toast.warning(`第${i + 1}个服务项的名称不能为空`)
      return false
    }
    if (item.price < 0) {
      toast.warning(`第${i + 1}个服务项的价格不能为负数`)
      return false
    }
    if (item.duration < 1) {
      toast.warning(`第${i + 1}个服务项的时长不能小于 1 分钟`)
      return false
    }
  }
  return true
}

const handleAddServiceItem = () => {
  formData.serviceItems.push({
    name: '',
    description: '',
    price: 0,
    duration: 30,
    sort: formData.serviceItems.length
  })
}

const handleDeleteServiceItem = (index: number) => {
  formData.serviceItems.splice(index, 1)
}

const handleSubmit = async () => {
  if (!formData.name) {
    toast.warning('请输入模板名称')
    return
  }
  if (!formData.category) {
    toast.warning('请选择适用类目')
    return
  }
  if (!validateServiceItems()) return

  submitLoading.value = true
  try {
    const data = {
      ...formData,
      serviceItems: formData.serviceItems.map((item, index) => ({
        ...item,
        sort: index
      }))
    }

    if (isEdit.value && route.query.id) {
      await updateServiceTemplate(route.query.id, data)
      toast.success('更新成功')
    } else {
      await createServiceTemplate(data)
      toast.success('创建成功')
    }

    router.push('/admin/service-templates')
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
  } finally {
    submitLoading.value = false
  }
}

const handlePreview = () => {
  if (!validateServiceItems()) return
  previewVisible.value = true
}

const handleBack = () => {
  router.back()
}

const loadTemplate = async () => {
  if (!route.query.id) return

  try {
    const res = await getServiceTemplateDetail(route.query.id)
    const template = res.data

    formData.name = template.name
    formData.description = template.description
    formData.category = template.category
    formData.serviceItems = template.serviceItems || []
  } catch (error) {
    toast.error('加载模板详情失败')
  }
}

onMounted(() => {
  if (isEdit.value) {
    loadTemplate()
  } else {
    formData.serviceItems = [{
      name: '',
      description: '',
      price: 0,
      duration: 30,
      sort: 0
    }]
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
      <h2 class="text-xl font-semibold">{{ isEdit ? '编辑服务模板' : '新建服务模板' }}</h2>
    </div>

    <Card>
      <CardContent class="pt-6">
        <form class="space-y-6 max-w-[1200px]">
          <div class="space-y-2">
            <Label required>模板名称</Label>
            <Input
              v-model="formData.name"
              placeholder="请输入模板名称"
              class="max-w-[500px]"
              maxlength="100"
            />
          </div>

          <div class="space-y-2">
            <Label>模板描述</Label>
            <textarea
              v-model="formData.description"
              placeholder="请输入模板描述"
              rows="4"
              maxlength="500"
              class="flex min-h-[100px] w-full max-w-[600px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <div class="space-y-2">
            <Label required>适用类目</Label>
            <Select v-model="formData.category">
              <SelectTrigger class="max-w-[300px]">
                <SelectValue placeholder="请选择适用类目" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="grooming">宠物美容</SelectItem>
                <SelectItem value="medical">宠物医疗</SelectItem>
                <SelectItem value="training">宠物训练</SelectItem>
                <SelectItem value="boarding">宠物寄养</SelectItem>
                <SelectItem value="photography">宠物摄影</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <hr class="border-border" />

          <div class="space-y-4">
            <div class="flex justify-between items-center">
              <Label required class="text-base">服务项列表</Label>
              <Button type="button" size="sm" @click="handleAddServiceItem">
                <Plus class="h-4 w-4 mr-2" />
                添加服务项
              </Button>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full">
                <thead>
                  <tr class="border-b">
                    <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-16">序号</th>
                    <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground min-w-[180px]">服务名称</th>
                    <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground min-w-[200px]">服务描述</th>
                    <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-32">价格 (元)</th>
                    <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-32">时长 (分钟)</th>
                    <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground w-24">排序</th>
                    <th class="py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in formData.serviceItems" :key="index" class="border-b last:border-0">
                    <td class="py-3 px-4 text-sm text-center">{{ index + 1 }}</td>
                    <td class="py-3 px-4">
                      <Input v-model="item.name" placeholder="服务名称" />
                    </td>
                    <td class="py-3 px-4">
                      <Input v-model="item.description" placeholder="服务描述" />
                    </td>
                    <td class="py-3 px-4">
                      <Input
                        v-model.number="item.price"
                        type="number"
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                      />
                    </td>
                    <td class="py-3 px-4">
                      <Input
                        v-model.number="item.duration"
                        type="number"
                        placeholder="分钟"
                        min="1"
                      />
                    </td>
                    <td class="py-3 px-4">
                      <Input
                        v-model.number="item.sort"
                        type="number"
                        placeholder="0"
                        min="0"
                      />
                    </td>
                    <td class="py-3 px-4 text-center">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        class="text-destructive hover:text-destructive"
                        @click="handleDeleteServiceItem(index)"
                      >
                        <Trash2 class="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="grid grid-cols-3 gap-4 p-4 bg-muted/50 rounded-lg">
              <div class="text-center">
                <div class="text-xl font-bold">{{ formData.serviceItems.length }}</div>
                <div class="text-sm text-muted-foreground">服务项数量</div>
              </div>
              <div class="text-center">
                <div class="text-xl font-bold">{{ totalDuration }}</div>
                <div class="text-sm text-muted-foreground">总时长 (分钟)</div>
              </div>
              <div class="text-center">
                <div class="text-xl font-bold text-red-500">¥{{ totalPrice.toFixed(2) }}</div>
                <div class="text-sm text-muted-foreground">总价 (元)</div>
              </div>
            </div>
          </div>

          <hr class="border-border" />

          <div class="flex gap-3">
            <Button type="button" :disabled="submitLoading" @click="handleSubmit">
              {{ submitLoading ? '保存中...' : '保存模板' }}
            </Button>
            <Button type="button" variant="outline" @click="handlePreview">
              <Eye class="h-4 w-4 mr-2" />
              预览模板
            </Button>
            <Button type="button" variant="outline" @click="handleBack">取消</Button>
          </div>
        </form>
      </CardContent>
    </Card>

    <Dialog v-model:open="previewVisible">
      <DialogContent class="max-w-[700px]">
        <DialogHeader>
          <DialogTitle>模板预览</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <h3 class="text-lg font-semibold">{{ formData.name || '未命名模板' }}</h3>
          <p class="text-muted-foreground">{{ formData.description || '暂无描述' }}</p>
          <hr class="border-border" />
          <div class="flex flex-wrap gap-4 text-sm">
            <span>类目：{{ getCategoryLabel(formData.category) || '未选择' }}</span>
            <span>服务项：{{ formData.serviceItems.length }} 个</span>
            <span>总时长：{{ formatDuration(totalDuration) }}</span>
            <span>总价：¥{{ totalPrice.toFixed(2) }}</span>
          </div>
          <hr class="border-border" />
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b">
                  <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">服务名称</th>
                  <th class="py-3 px-4 text-left text-sm font-medium text-muted-foreground">描述</th>
                  <th class="py-3 px-4 text-right text-sm font-medium text-muted-foreground">价格 (元)</th>
                  <th class="py-3 px-4 text-right text-sm font-medium text-muted-foreground">时长 (分钟)</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in formData.serviceItems" :key="index" class="border-b last:border-0">
                  <td class="py-3 px-4 text-sm">{{ item.name || '-' }}</td>
                  <td class="py-3 px-4 text-sm text-muted-foreground">{{ item.description || '-' }}</td>
                  <td class="py-3 px-4 text-sm text-right">¥{{ item.price.toFixed(2) }}</td>
                  <td class="py-3 px-4 text-sm text-right">{{ item.duration }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="previewVisible = false">关闭</Button>
          <Button @click="previewVisible = false">确认使用此模板</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
