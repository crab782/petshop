<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, ShoppingCart, X, Check } from 'lucide-vue-next'
import {
  getServicePackages,
  createServicePackage,
  updateServicePackage,
  deleteServicePackage,
  getServiceItems,
  type PmsServicePackage,
  type ServicePackageCreateRequest,
  type ServicePackageUpdateRequest,
  type PmsServiceItem
} from '@/api/pms/serviceItem'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Input from '@/components/ui/input/Input.vue'
import Switch from '@/components/ui/switch/Switch.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import Checkbox from '@/components/ui/checkbox/Checkbox.vue'
import Label from '@/components/ui/label/Label.vue'

// 服务套餐列表
const packages = ref<PmsServicePackage[]>([])
const loading = ref(false)
const selectedRows = ref<PmsServicePackage[]>([])

// 所有服务项目（用于选择）
const allServiceItems = ref<PmsServiceItem[]>([])

// 编辑弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('添加服务套餐')
const isEdit = ref(false)
const editingId = ref<number | null>(null)

const formData = ref<ServicePackageCreateRequest & { id?: number }>({
  packageName: '',
  packageDescription: '',
  packagePrice: 0,
  originalPrice: 0,
  serviceItemIds: [],
  sortOrder: 0,
  icon: '',
  status: 1
})

const formErrors = ref<Record<string, string>>({})

// 表单验证
const validateForm = (): boolean => {
  formErrors.value = {}
  let isValid = true

  if (!formData.value.packageName) {
    formErrors.value.packageName = '请输入套餐名称'
    isValid = false
  }
  if (formData.value.packagePrice <= 0) {
    formErrors.value.packagePrice = '请输入套餐价格'
    isValid = false
  }
  if (formData.value.originalPrice <= 0) {
    formErrors.value.originalPrice = '请输入原价'
    isValid = false
  }
  if (formData.value.serviceItemIds.length === 0) {
    formErrors.value.serviceItemIds = '请至少选择一个服务项目'
    isValid = false
  }

  return isValid
}

// 获取服务套餐列表
const fetchPackages = async () => {
  loading.value = true
  try {
    packages.value = await getServicePackages()
  } catch (error) {
    toast.error('获取服务套餐列表失败')
    console.error('获取服务套餐列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取所有服务项目
const fetchServiceItems = async () => {
  try {
    allServiceItems.value = await getServiceItems(1)
  } catch (error) {
    toast.error('获取服务项目列表失败')
    console.error('获取服务项目列表失败:', error)
  }
}

// 添加服务套餐
const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '添加服务套餐'
  editingId.value = null
  formData.value = {
    packageName: '',
    packageDescription: '',
    packagePrice: 0,
    originalPrice: 0,
    serviceItemIds: [],
    sortOrder: 0,
    icon: '',
    status: 1
  }
  formErrors.value = {}
  dialogVisible.value = true
}

// 编辑服务套餐
const handleEdit = (row: PmsServicePackage) => {
  isEdit.value = true
  dialogTitle.value = '编辑服务套餐'
  editingId.value = row.id
  formData.value = {
    id: row.id,
    packageName: row.packageName,
    packageDescription: row.packageDescription || '',
    packagePrice: Number(row.packagePrice),
    originalPrice: Number(row.originalPrice),
    serviceItemIds: row.serviceItemIds ? JSON.parse(row.serviceItemIds) : [],
    sortOrder: row.sortOrder || 0,
    icon: row.icon || '',
    status: row.status
  }
  formErrors.value = {}
  dialogVisible.value = true
}

// 删除服务套餐
const handleDelete = async (row: PmsServicePackage) => {
  if (!confirm(`确定要删除套餐"${row.packageName}"吗？`)) return

  try {
    await deleteServicePackage(row.id)
    toast.success('删除成功')
    fetchPackages()
  } catch (error) {
    toast.error('删除失败')
    console.error('删除失败:', error)
  }
}

// 切换套餐状态
const handleStatusChange = async (row: PmsServicePackage) => {
  try {
    await updateServicePackage(row.id, { status: row.status })
    toast.success(`${row.status === 1 ? '启用' : '禁用'}成功`)
  } catch (error) {
    toast.error('状态更新失败')
    row.status = row.status === 1 ? 0 : 1
    console.error('状态更新失败:', error)
  }
}

// 保存服务套餐
const handleSave = async () => {
  if (!validateForm()) return

  loading.value = true
  try {
    const data = {
      packageName: formData.value.packageName,
      packageDescription: formData.value.packageDescription,
      packagePrice: formData.value.packagePrice,
      originalPrice: formData.value.originalPrice,
      serviceItemIds: formData.value.serviceItemIds,
      sortOrder: formData.value.sortOrder,
      icon: formData.value.icon,
      status: formData.value.status
    }

    if (isEdit.value && editingId.value) {
      await updateServicePackage(editingId.value, data as ServicePackageUpdateRequest)
      toast.success('套餐更新成功')
    } else {
      await createServicePackage(data as ServicePackageCreateRequest)
      toast.success('套餐创建成功')
    }

    dialogVisible.value = false
    fetchPackages()
  } catch (error) {
    toast.error(isEdit.value ? '更新套餐失败' : '创建套餐失败')
    console.error('保存套餐失败:', error)
  } finally {
    loading.value = false
  }
}

// 格式化价格
const formatPrice = (price: number) => {
  return `¥${price.toFixed(2)}`
}

// 计算节省金额
const calculateSaveAmount = (pkg: PmsServicePackage) => {
  return (pkg.originalPrice - pkg.packagePrice).toFixed(2)
}

// 获取套餐包含的服务数量
const getServiceCount = (pkg: PmsServicePackage) => {
  if (!pkg.serviceItemIds) return 0
  try {
    const ids = JSON.parse(pkg.serviceItemIds)
    return Array.isArray(ids) ? ids.length : 0
  } catch {
    return 0
  }
}

// 获取套餐服务名称列表
const getServiceNames = (pkg: PmsServicePackage) => {
  if (!pkg.serviceItemIds) return []
  try {
    const ids = JSON.parse(pkg.serviceItemIds)
    if (!Array.isArray(ids)) return []
    return ids.map((id: number) => {
      const item = allServiceItems.value.find(i => i.id === id)
      return item ? item.name : '未知服务'
    })
  } catch {
    return []
  }
}

// 切换服务项目选择
const toggleServiceItem = (itemId: number) => {
  const index = formData.value.serviceItemIds.indexOf(itemId)
  if (index > -1) {
    formData.value.serviceItemIds.splice(index, 1)
  } else {
    formData.value.serviceItemIds.push(itemId)
  }
}

// 初始化
onMounted(() => {
  fetchServiceItems()
  fetchPackages()
})
</script>

<template>
  <div class="pms-service-package p-6">
    <!-- 页面标题 -->
    <div class="flex justify-between items-center mb-5">
      <h2 class="text-xl font-semibold text-gray-900">服务套餐管理</h2>
      <Button class="bg-primary" @click="handleAdd">
        <Plus class="h-4 w-4 mr-1" />
        添加套餐
      </Button>
    </div>

    <!-- 服务套餐列表 -->
    <Card>
      <CardContent class="pt-6">
        <div v-if="loading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="packages.length === 0" class="text-center py-8">
          <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <ShoppingCart class="w-8 h-8 text-gray-400" />
          </div>
          <p class="text-gray-500">暂无服务套餐数据</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full">
            <thead>
              <tr class="border-b border-gray-200">
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">套餐图片</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">套餐名称</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">套餐描述</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-600">包含项目</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">价格</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">节省金额</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-600">状态</th>
                <th class="py-3 px-4 text-center text-sm font-medium text-gray-600">排序</th>
                <th class="py-3 px-4 text-left text-sm font-medium text-gray-600">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in packages" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                <td class="py-3 px-4">
                  <img v-if="row.icon" :src="row.icon" class="w-20 h-20 rounded-lg object-cover" />
                  <div v-else class="w-20 h-20 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                    <ShoppingCart class="h-8 w-8" />
                  </div>
                </td>
                <td class="py-3 px-4 text-sm font-medium text-gray-900 max-w-[200px] truncate">{{ row.packageName }}</td>
                <td class="py-3 px-4 text-sm text-gray-700 max-w-[200px] truncate">{{ row.packageDescription }}</td>
                <td class="py-3 px-4 text-sm text-center">
                  <Badge variant="secondary">{{ getServiceCount(row) }} 个</Badge>
                </td>
                <td class="py-3 px-4">
                  <div class="flex flex-col gap-1">
                    <span class="text-red-600 font-semibold text-base">{{ formatPrice(row.packagePrice) }}</span>
                    <span class="text-gray-400 line-through text-xs">{{ formatPrice(row.originalPrice) }}</span>
                  </div>
                </td>
                <td class="py-3 px-4 text-sm text-green-600 font-semibold">-{{ calculateSaveAmount(row) }}</td>
                <td class="py-3 px-4 text-center">
                  <Switch
                    :model-value="row.status === 1"
                    @update:model-value="(v) => { row.status = v ? 1 : 0; handleStatusChange(row) }"
                  />
                </td>
                <td class="py-3 px-4 text-sm text-center text-gray-700">{{ row.sortOrder || 0 }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-2">
                    <Button variant="link" size="sm" class="h-auto p-0 text-primary" @click="handleEdit(row)">
                      <Edit class="h-4 w-4 mr-1" />
                      编辑
                    </Button>
                    <Button variant="link" size="sm" class="h-auto p-0 text-red-600" @click="handleDelete(row)">
                      <Trash2 class="h-4 w-4 mr-1" />
                      删除
                    </Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <!-- 编辑弹窗 -->
    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{{ dialogTitle }}</DialogTitle>
        </DialogHeader>

        <div class="space-y-6 py-4">
          <!-- 基本信息 -->
          <div>
            <h3 class="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">基本信息</h3>
            <div class="space-y-4">
              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">套餐名称 <span class="text-red-500">*</span></label>
                <Input
                  v-model="formData.packageName"
                  placeholder="请输入套餐名称"
                  maxlength="100"
                  :class="formErrors.packageName ? 'border-red-500' : ''"
                />
                <p v-if="formErrors.packageName" class="text-xs text-red-500">{{ formErrors.packageName }}</p>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">套餐描述</label>
                <textarea
                  v-model="formData.packageDescription"
                  placeholder="请输入套餐描述"
                  maxlength="500"
                  rows="3"
                  class="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                ></textarea>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">套餐图片</label>
                <Input
                  v-model="formData.icon"
                  placeholder="请输入图片 URL"
                />
              </div>
            </div>
          </div>

          <!-- 价格信息 -->
          <div>
            <h3 class="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">价格信息</h3>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">套餐价格 <span class="text-red-500">*</span></label>
                <Input
                  v-model="formData.packagePrice"
                  type="number"
                  step="1"
                  :min="0"
                  :class="formErrors.packagePrice ? 'border-red-500' : ''"
                />
                <p v-if="formErrors.packagePrice" class="text-xs text-red-500">{{ formErrors.packagePrice }}</p>
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">原价 <span class="text-red-500">*</span></label>
                <Input
                  v-model="formData.originalPrice"
                  type="number"
                  step="1"
                  :min="0"
                  :class="formErrors.originalPrice ? 'border-red-500' : ''"
                />
                <p v-if="formErrors.originalPrice" class="text-xs text-red-500">{{ formErrors.originalPrice }}</p>
              </div>
            </div>

            <div v-if="formData.originalPrice > 0 && formData.packagePrice > 0" class="mt-4 p-3 bg-green-50 border border-green-200 rounded-md text-green-700 text-sm">
              购买此套餐可节省：{{ formatPrice(formData.originalPrice - formData.packagePrice) }}
            </div>
          </div>

          <!-- 包含服务项目 -->
          <div>
            <h3 class="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">包含服务项目</h3>
            <div :class="['grid grid-cols-2 gap-3 max-h-[300px] overflow-y-auto p-3 border border-gray-200 rounded-md', formErrors.serviceItemIds ? 'border-red-500' : '']">
              <div
                v-for="item in allServiceItems"
                :key="item.id"
                :class="['flex items-center gap-2 p-2.5 border rounded-md cursor-pointer transition hover:border-blue-400 hover:bg-blue-50', formData.serviceItemIds.includes(item.id) ? 'border-blue-400 bg-blue-50' : 'border-gray-200']"
                @click="toggleServiceItem(item.id)"
              >
                <Checkbox :model-value="formData.serviceItemIds.includes(item.id)" />
                <div class="flex-1 flex justify-between items-center">
                  <span class="font-medium text-sm text-gray-900">{{ item.name }}</span>
                  <span class="text-red-600 font-semibold text-sm">{{ formatPrice(item.price) }}</span>
                </div>
              </div>
            </div>
            <p v-if="formErrors.serviceItemIds" class="text-xs text-red-500 mt-1">{{ formErrors.serviceItemIds }}</p>
          </div>

          <!-- 排序和状态 -->
          <div>
            <h3 class="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">排序和状态</h3>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">排序</label>
                <Input
                  v-model="formData.sortOrder"
                  type="number"
                  step="1"
                  :min="0"
                  placeholder="数字越小越靠前"
                />
              </div>

              <div class="space-y-2">
                <label class="text-sm font-medium text-gray-700">状态</label>
                <div class="flex items-center gap-2">
                  <Switch v-model="formData.status" :model-value="formData.status === 1" @update:model-value="(v) => formData.status = v ? 1 : 0" />
                  <span class="text-sm text-gray-600">{{ formData.status === 1 ? '启用' : '禁用' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="dialogVisible = false">取消</Button>
          <Button class="bg-primary" :disabled="loading" @click="handleSave">保存</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
