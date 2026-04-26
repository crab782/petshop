<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete, View } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'

interface DeliveryMethod {
  id: number
  name: string
  code?: string
  type: 'pickup' | 'delivery' | 'shipping' | 'virtual'
  typeLabel?: string
  description?: string
  buyerInstructions?: string
  sellerInstructions?: string
  fee?: number
  freeThreshold?: number
  sortOrder: number
  enabled: boolean
  createTime?: string
}

const loading = ref(false)
const deliveryMethods = ref<DeliveryMethod[]>([])
const searchQuery = ref('')
const typeFilter = ref('')
const enabledFilter = ref('')
const selectedDeliveryMethods = ref<DeliveryMethod[]>([])
const selectedIds = ref<number[]>([])
const dialogVisible = ref(false)
const editMode = ref(false)

const formRef = ref<FormInstance>()
const formData = ref<Partial<DeliveryMethod>>({
  name: '',
  code: '',
  type: 'delivery',
  description: '',
  buyerInstructions: '',
  sellerInstructions: '',
  fee: 0,
  freeThreshold: 0,
  sortOrder: 0,
  enabled: true
})

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入方式名称', trigger: 'blur' },
    { min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择交付类型', trigger: 'change' }
  ],
  sortOrder: [
    { required: true, message: '请输入排序值', trigger: 'blur' },
    { type: 'number', message: '排序值必须为数字', trigger: 'blur' }
  ]
}

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const typeOptions = [
  { value: 'pickup', label: '自提' },
  { value: 'delivery', label: '配送' },
  { value: 'shipping', label: '快递' },
  { value: 'virtual', label: '虚拟交付' }
]

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(opt => opt.value === type)
  return option ? option.label : type
}

const filteredDeliveryMethods = ref<DeliveryMethod[]>([])

const loadDeliveryMethods = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/delivery-methods')
    if (!response.ok) throw new Error('获取交付方式列表失败')
    const data = await response.json()
    deliveryMethods.value = data.map((method: any) => ({
      id: method.id,
      name: method.name,
      code: method.code,
      type: method.type,
      typeLabel: getTypeLabel(method.type),
      description: method.description,
      buyerInstructions: method.buyerInstructions,
      sellerInstructions: method.sellerInstructions,
      fee: method.fee,
      freeThreshold: method.freeThreshold,
      sortOrder: method.sortOrder,
      enabled: method.enabled,
      createTime: method.createdAt ? new Date(method.createdAt).toLocaleString('zh-CN') : ''
    }))
    handleSearch()
  } catch (error) {
    ElMessage.error('加载交付方式列表失败')
    console.error('Error loading delivery methods:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  let result = deliveryMethods.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(method =>
      method.name.toLowerCase().includes(query) ||
      (method.description && method.description.toLowerCase().includes(query))
    )
  }
  
  if (typeFilter.value) {
    result = result.filter(method => method.type === typeFilter.value)
  }
  
  if (enabledFilter.value !== '') {
    const enabled = enabledFilter.value === 'true'
    result = result.filter(method => method.enabled === enabled)
  }
  
  filteredDeliveryMethods.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  typeFilter.value = ''
  enabledFilter.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (selection: DeliveryMethod[]) => {
  selectedDeliveryMethods.value = selection
  selectedIds.value = selection.map(d => d.id)
}

const handleAdd = () => {
  editMode.value = false
  formData.value = {
    name: '',
    code: '',
    type: 'delivery',
    description: '',
    buyerInstructions: '',
    sellerInstructions: '',
    fee: 0,
    freeThreshold: 0,
    sortOrder: 0,
    enabled: true
  }
  dialogVisible.value = true
}

const handleEdit = (row: DeliveryMethod) => {
  editMode.value = true
  formData.value = {
    id: row.id,
    name: row.name,
    code: row.code || '',
    type: row.type,
    description: row.description || '',
    buyerInstructions: row.buyerInstructions || '',
    sellerInstructions: row.sellerInstructions || '',
    fee: row.fee,
    freeThreshold: row.freeThreshold,
    sortOrder: row.sortOrder,
    enabled: row.enabled
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    try {
      const url = editMode.value 
        ? `/api/admin/delivery-methods/${formData.value.id}`
        : '/api/admin/delivery-methods'
      
      const method = editMode.value ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData.value)
      })
      
      if (!response.ok) throw new Error(editMode.value ? '更新失败' : '创建失败')
      
      ElMessage.success(editMode.value ? '更新成功' : '创建成功')
      dialogVisible.value = false
      loadDeliveryMethods()
    } catch (error) {
      ElMessage.error(editMode.value ? '更新失败' : '创建失败')
      console.error('Error saving delivery method:', error)
    }
  })
}

const handleDelete = async (row: DeliveryMethod) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除交付方式 "${row.name}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await fetch(`/api/admin/delivery-methods/${row.id}`, {
      method: 'DELETE'
    })
    
    if (!response.ok) throw new Error('删除失败')
    
    ElMessage.success('删除成功')
    loadDeliveryMethods()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting delivery method:', error)
    }
  }
}

const handleToggleEnabled = async (row: DeliveryMethod) => {
  try {
    const response = await fetch(`/api/admin/delivery-methods/${row.id}/toggle`, {
      method: 'PUT'
    })
    
    if (!response.ok) throw new Error('状态更新失败')
    
    ElMessage.success('状态更新成功')
    loadDeliveryMethods()
  } catch (error) {
    ElMessage.error('状态更新失败')
    console.error('Error toggling delivery method:', error)
  }
}

onMounted(() => {
  loadDeliveryMethods()
})
</script>

<template>
  <div class="delivery-method-config-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>交付方式配置</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入方式名称"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="交付类型">
          <el-select v-model="typeFilter" placeholder="全部类型" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="自提" value="pickup" />
            <el-option label="配送" value="delivery" />
            <el-option label="快递" value="shipping" />
            <el-option label="虚拟交付" value="virtual" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态筛选">
          <el-select v-model="enabledFilter" placeholder="全部状态" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="启用" value="true" />
            <el-option label="禁用" value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <div class="batch-actions">
        <el-button type="primary" size="small" :icon="Plus" @click="handleAdd">
          添加方式
        </el-button>
      </div>

      <el-table
        :data="filteredDeliveryMethods.slice((pagination.current - 1) * pagination.pageSize, pagination.current * pagination.pageSize)"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="方式 ID" width="80" />
        <el-table-column prop="name" label="方式名称" min-width="150" />
        <el-table-column prop="code" label="方式编码" width="120" />
        <el-table-column prop="type" label="交付类型" width="120">
          <template #default="{ row }">
            <el-tag :type="row.type === 'pickup' ? 'info' : row.type === 'delivery' ? 'primary' : row.type === 'shipping' ? 'success' : 'warning'" size="small">
              {{ row.typeLabel || row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="fee" label="费用" width="100">
          <template #default="{ row }">
            <span v-if="row.fee === 0 || row.fee === null">免费</span>
            <span v-else>¥{{ row.fee.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column prop="buyerInstructions" label="买家说明" min-width="150" show-overflow-tooltip />
        <el-table-column prop="enabled" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.enabled" type="success" size="small">
              启用
            </el-tag>
            <el-tag v-else type="danger" size="small">
              禁用
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.enabled"
              type="warning"
              size="small"
              @click="handleToggleEnabled(row)"
            >
              禁用
            </el-button>
            <el-button
              v-else
              type="success"
              size="small"
              @click="handleToggleEnabled(row)"
            >
              启用
            </el-button>
            <el-popconfirm
              title="确定要删除该方式吗？"
              @confirm="handleDelete(row)"
            >
              <template #reference>
                <el-button type="danger" size="small" :icon="Delete">
                  删除
                </el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="editMode ? '编辑交付方式' : '添加交付方式'"
      width="700px"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px">
        <el-form-item label="方式名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入方式名称" />
        </el-form-item>
        <el-form-item label="方式编码" prop="code">
          <el-input v-model="formData.code" placeholder="请输入方式编码（可选）" />
        </el-form-item>
        <el-form-item label="交付类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择交付类型" style="width: 100%">
            <el-option label="自提" value="pickup" />
            <el-option label="配送" value="delivery" />
            <el-option label="快递" value="shipping" />
            <el-option label="虚拟交付" value="virtual" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="formData.sortOrder" :min="0" :max="999" style="width: 100%" />
        </el-form-item>
        <el-form-item label="费用" prop="fee">
          <el-input-number
            v-model="formData.fee"
            :min="0"
            :precision="2"
            :step="0.1"
            style="width: 100%"
            placeholder="0 表示免费"
          />
        </el-form-item>
        <el-form-item label="包邮门槛" prop="freeThreshold">
          <el-input-number
            v-model="formData.freeThreshold"
            :min="0"
            :precision="2"
            :step="10"
            style="width: 100%"
            placeholder="0 表示不包邮"
          />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="2"
            placeholder="请输入方式描述"
          />
        </el-form-item>
        <el-form-item label="买家说明" prop="buyerInstructions">
          <el-input
            v-model="formData.buyerInstructions"
            type="textarea"
            :rows="3"
            placeholder="请输入买家操作说明"
          />
        </el-form-item>
        <el-form-item label="卖家说明" prop="sellerInstructions">
          <el-input
            v-model="formData.sellerInstructions"
            type="textarea"
            :rows="3"
            placeholder="请输入卖家操作说明"
          />
        </el-form-item>
        <el-form-item label="状态" prop="enabled">
          <el-switch
            v-model="formData.enabled"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.delivery-method-config-management {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.batch-actions {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  gap: 12px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
