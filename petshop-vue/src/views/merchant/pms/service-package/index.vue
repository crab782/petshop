<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  ElTable, ElTableColumn, ElButton, ElMessage, ElMessageBox, ElDialog,
  ElForm, ElFormItem, ElInput, ElCard, ElTag, ElSwitch, ElImage,
  ElSelect, ElOption, ElInputNumber, ElCheckboxGroup, ElCheckbox, ElDivider
} from 'element-plus'
import { Plus, Edit, Delete, ShoppingCart } from '@element-plus/icons-vue'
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

const formRef = ref()

// 表单验证规则
const rules = {
  packageName: [{ required: true, message: '请输入套餐名称', trigger: 'blur' }],
  packagePrice: [{ required: true, message: '请输入套餐价格', trigger: 'blur' }],
  originalPrice: [{ required: true, message: '请输入原价', trigger: 'blur' }],
  serviceItemIds: [
    { required: true, message: '请至少选择一个服务项目', type: 'array', trigger: 'change' }
  ]
}

// 获取服务套餐列表
const fetchPackages = async () => {
  loading.value = true
  try {
    packages.value = await getServicePackages()
  } catch (error) {
    ElMessage.error('获取服务套餐列表失败')
    console.error('获取服务套餐列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取所有服务项目
const fetchServiceItems = async () => {
  try {
    allServiceItems.value = await getServiceItems(1) // 只获取启用的服务项目
  } catch (error) {
    ElMessage.error('获取服务项目列表失败')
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
  dialogVisible.value = true
}

// 删除服务套餐
const handleDelete = async (row: PmsServicePackage) => {
  try {
    await ElMessageBox.confirm(`确定要删除套餐"${row.packageName}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteServicePackage(row.id)
    ElMessage.success('删除成功')
    fetchPackages()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('删除失败:', error)
    }
  }
}

// 切换套餐状态
const handleStatusChange = async (row: PmsServicePackage) => {
  try {
    await updateServicePackage(row.id, { status: row.status })
    ElMessage.success(`${row.status === 1 ? '启用' : '禁用'}成功`)
  } catch (error) {
    ElMessage.error('状态更新失败')
    row.status = row.status === 1 ? 0 : 1
    console.error('状态更新失败:', error)
  }
}

// 保存服务套餐
const handleSave = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return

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
        ElMessage.success('套餐更新成功')
      } else {
        await createServicePackage(data as ServicePackageCreateRequest)
        ElMessage.success('套餐创建成功')
      }

      dialogVisible.value = false
      fetchPackages()
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新套餐失败' : '创建套餐失败')
      console.error('保存套餐失败:', error)
    } finally {
      loading.value = false
    }
  })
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

// 初始化
onMounted(() => {
  fetchServiceItems()
  fetchPackages()
})
</script>

<template>
  <div class="pms-service-package">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">服务套餐管理</h2>
      <div class="header-actions">
        <el-button type="primary" :icon="Plus" @click="handleAdd">添加套餐</el-button>
      </div>
    </div>

    <!-- 服务套餐列表 -->
    <el-card shadow="hover">
      <el-table
        :data="packages"
        v-loading="loading"
        style="width: 100%"
        @selection-change="(rows: PmsServicePackage[]) => selectedRows = rows"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column label="套餐图片" width="120">
          <template #default="{ row }">
            <el-image
              v-if="row.icon"
              :src="row.icon"
              fit="cover"
              style="width: 80px; height: 80px; border-radius: 8px;"
            />
            <div v-else class="image-placeholder">
              <el-icon :size="32"><ShoppingCart /></el-icon>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="packageName" label="套餐名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="packageDescription" label="套餐描述" min-width="200" show-overflow-tooltip />
        <el-table-column label="包含项目" width="120">
          <template #default="{ row }">
            <el-tag type="info">{{ getServiceCount(row) }} 个</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="价格" width="150">
          <template #default="{ row }">
            <div class="price-info">
              <span class="current-price">{{ formatPrice(row.packagePrice) }}</span>
              <span class="original-price">{{ formatPrice(row.originalPrice) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="节省金额" width="100">
          <template #default="{ row }">
            <span class="save-amount">-{{ calculateSaveAmount(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              @change="handleStatusChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="排序" width="80">
          <template #default="{ row }">
            {{ row.sortOrder || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="Edit" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link :icon="Delete" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
      >
        <el-divider content-position="left">基本信息</el-divider>

        <el-form-item label="套餐名称" prop="packageName">
          <el-input
            v-model="formData.packageName"
            placeholder="请输入套餐名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="套餐描述" prop="packageDescription">
          <el-input
            v-model="formData.packageDescription"
            type="textarea"
            :rows="3"
            placeholder="请输入套餐描述"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="套餐图片" prop="icon">
          <el-input
            v-model="formData.icon"
            placeholder="请输入图片 URL"
          />
        </el-form-item>

        <el-divider content-position="left">价格信息</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="套餐价格" prop="packagePrice">
              <el-input-number
                v-model="formData.packagePrice"
                :min="0"
                :precision="2"
                :step="1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="原价" prop="originalPrice">
              <el-input-number
                v-model="formData.originalPrice"
                :min="0"
                :precision="2"
                :step="1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-alert
          v-if="formData.originalPrice > 0 && formData.packagePrice > 0"
          title="节省金额"
          type="success"
          :closable="false"
          show-icon
          style="margin-bottom: 20px"
        >
          购买此套餐可节省：¥{{ (formData.originalPrice - formData.packagePrice).toFixed(2) }}
        </el-alert>

        <el-divider content-position="left">包含服务项目</el-divider>

        <el-form-item label="选择服务项目" prop="serviceItemIds">
          <el-checkbox-group v-model="formData.serviceItemIds">
            <div class="service-item-list">
              <el-checkbox
                v-for="item in allServiceItems"
                :key="item.id"
                :label="item.id"
                class="service-item-checkbox"
              >
                <div class="service-item-info">
                  <span class="service-name">{{ item.name }}</span>
                  <span class="service-price">{{ formatPrice(item.price) }}</span>
                </div>
              </el-checkbox>
            </div>
          </el-checkbox-group>
        </el-form-item>

        <el-divider content-position="left">排序和状态</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="排序" prop="sortOrder">
              <el-input-number
                v-model="formData.sortOrder"
                :min="0"
                :step="1"
                placeholder="数字越小越靠前"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-switch
                v-model="formData.status"
                :active-value="1"
                :inactive-value="0"
                active-text="启用"
                inactive-text="禁用"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.pms-service-package {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.image-placeholder {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
}

.price-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.current-price {
  color: #f56c6c;
  font-weight: 600;
  font-size: 16px;
}

.original-price {
  color: #909399;
  text-decoration: line-through;
  font-size: 12px;
}

.save-amount {
  color: #67c23a;
  font-weight: 600;
}

.service-item-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
  padding: 10px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.service-item-checkbox {
  width: 100%;
  margin: 0;
}

.service-item-checkbox :deep(.el-checkbox__label) {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  transition: all 0.3s;
}

.service-item-checkbox :deep(.el-checkbox__label:hover) {
  border-color: #409EFF;
  background: #f5f7fa;
}

.service-item-checkbox :deep(.el-checkbox__input.is-checked + .el-checkbox__label) {
  border-color: #409EFF;
  background: #ecf5ff;
}

.service-item-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.service-name {
  font-weight: 500;
  color: #303133;
}

.service-price {
  color: #f56c6c;
  font-weight: 600;
}

:deep(.el-divider) {
  margin: 20px 0;
}

:deep(.el-divider__text) {
  font-weight: 600;
  color: #303133;
}
</style>
