<template>
  <div class="warehouse-list-page">
    <el-card shadow="never">
      <!-- 搜索和筛选 -->
      <div class="search-area">
        <el-form :model="searchForm" inline>
          <el-form-item label="仓库名称">
            <el-input
              v-model="searchForm.name"
              placeholder="请输入仓库名称"
              clearable
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="仓库类型">
            <el-select
              v-model="searchForm.type"
              placeholder="请选择类型"
              clearable
              style="width: 150px"
            >
              <el-option label="普通仓库" value="normal" />
              <el-option label="冷藏仓库" value="cold" />
              <el-option label="恒温仓库" value="constant" />
              <el-option label="危险品仓库" value="hazardous" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
              style="width: 120px"
            >
              <el-option label="启用" value="enabled" />
              <el-option label="禁用" value="disabled" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="handleReset">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 操作按钮 -->
      <div class="toolbar">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          添加仓库
        </el-button>
        <el-button @click="handleBatchDelete" :disabled="selectedRows.length === 0">
          <el-icon><Delete /></el-icon>
          批量删除
        </el-button>
      </div>

      <!-- 仓库列表表格 -->
      <el-table
        :data="tableData"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        border
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="仓库名称" min-width="150" />
        <el-table-column prop="code" label="仓库编码" width="120" />
        <el-table-column prop="address" label="地址" min-width="200" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.type)">
              {{ getTypeLabel(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalCapacity" label="总库容" width="100" align="right" />
        <el-table-column prop="usedCapacity" label="已用库容" width="100" align="right" />
        <el-table-column prop="usageRate" label="使用率" width="80" align="right">
          <template #default="{ row }">
            <el-progress
              :percentage="row.usageRate"
              :status="row.usageRate > 90 ? 'exception' : undefined"
            />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'enabled' ? 'success' : 'danger'">
              {{ row.status === 'enabled' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">详情</el-button>
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button link type="primary" @click="handleManageZones(row)">分区管理</el-button>
            <el-button
              link
              :type="row.status === 'enabled' ? 'warning' : 'success'"
              @click="handleToggleStatus(row)"
            >
              {{ row.status === 'enabled' ? '禁用' : '启用' }}
            </el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-area">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 仓库详情对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      destroy-on-close
    >
      <el-descriptions :column="2" border v-if="currentWarehouse">
        <el-descriptions-item label="仓库 ID">{{ currentWarehouse.id }}</el-descriptions-item>
        <el-descriptions-item label="仓库编码">{{ currentWarehouse.code }}</el-descriptions-item>
        <el-descriptions-item label="仓库名称" :span="2">{{ currentWarehouse.name }}</el-descriptions-item>
        <el-descriptions-item label="仓库类型" :span="2">
          {{ getTypeLabel(currentWarehouse.type) }}
        </el-descriptions-item>
        <el-descriptions-item label="地址" :span="2">{{ currentWarehouse.address }}</el-descriptions-item>
        <el-descriptions-item label="总库容">{{ currentWarehouse.totalCapacity }} 件</el-descriptions-item>
        <el-descriptions-item label="已用库容">{{ currentWarehouse.usedCapacity }} 件</el-descriptions-item>
        <el-descriptions-item label="使用率">{{ currentWarehouse.usageRate }}%</el-descriptions-item>
        <el-descriptions-item label="状态">
          {{ currentWarehouse.status === 'enabled' ? '启用' : '禁用' }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentWarehouse.remark || '-' }}</el-descriptions-item>
      </el-descriptions>

      <!-- 分区信息 -->
      <el-divider>仓库分区</el-divider>
      <el-table :data="currentWarehouse?.zones || []" border>
        <el-table-column prop="zoneCode" label="分区编码" width="120" />
        <el-table-column prop="zoneName" label="分区名称" width="150" />
        <el-table-column prop="zoneType" label="分区类型" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ row.zoneType }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="capacity" label="库容" width="100" align="right" />
        <el-table-column prop="usedCapacity" label="已用库容" width="100" align="right" />
        <el-table-column prop="temperature" label="温度要求" width="100">
          <template #default="{ row }">
            {{ row.temperature || '常温' }}
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 添加/编辑仓库对话框 -->
    <el-dialog
      v-model="formDialogVisible"
      :title="formDialogTitle"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="仓库名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入仓库名称" />
        </el-form-item>
        <el-form-item label="仓库编码" prop="code">
          <el-input v-model="formData.code" placeholder="请输入仓库编码" />
        </el-form-item>
        <el-form-item label="仓库类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择仓库类型" style="width: 100%">
            <el-option label="普通仓库" value="normal" />
            <el-option label="冷藏仓库" value="cold" />
            <el-option label="恒温仓库" value="constant" />
            <el-option label="危险品仓库" value="hazardous" />
          </el-select>
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input
            v-model="formData.address"
            type="textarea"
            :rows="3"
            placeholder="请输入仓库地址"
          />
        </el-form-item>
        <el-form-item label="总库容" prop="totalCapacity">
          <el-input-number
            v-model="formData.totalCapacity"
            :min="0"
            :step="100"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio label="enabled">启用</el-radio>
            <el-radio label="disabled">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="formDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 分区管理对话框 -->
    <el-dialog
      v-model="zoneDialogVisible"
      title="仓库分区管理"
      width="900px"
      destroy-on-close
    >
      <div class="zone-toolbar">
        <el-button type="primary" @click="handleAddZone">
          <el-icon><Plus /></el-icon>
          添加分区
        </el-button>
      </div>

      <el-table :data="zoneList" border>
        <el-table-column prop="zoneCode" label="分区编码" width="150" />
        <el-table-column prop="zoneName" label="分区名称" width="150" />
        <el-table-column prop="zoneType" label="分区类型" width="120" />
        <el-table-column prop="capacity" label="库容" width="100" align="right" />
        <el-table-column prop="temperature" label="温度要求" width="120" />
        <el-table-column label="操作" width="180">
          <template #default="{ row, $index }">
            <el-button link type="primary" @click="handleEditZone($index)">编辑</el-button>
            <el-button link type="danger" @click="handleDeleteZone($index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="zoneDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Delete } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'

// 类型定义
interface Warehouse {
  id: number
  name: string
  code: string
  address: string
  type: string
  totalCapacity: number
  usedCapacity: number
  usageRate: number
  status: string
  remark?: string
  zones?: Zone[]
}

interface Zone {
  zoneCode: string
  zoneName: string
  zoneType: string
  capacity: number
  usedCapacity: number
  temperature?: string
}

// 搜索表单
const searchForm = reactive({
  name: '',
  type: '',
  status: ''
})

// 表格数据
const tableData = ref<Warehouse[]>([])
const loading = ref(false)
const selectedRows = ref<Warehouse[]>([])

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 对话框
const dialogVisible = ref(false)
const formDialogVisible = ref(false)
const zoneDialogVisible = ref(false)
const dialogTitle = ref('仓库详情')
const formDialogTitle = ref('添加仓库')
const currentWarehouse = ref<Warehouse | null>(null)

// 表单
const formRef = ref<FormInstance>()
const submitting = ref(false)
const formData = reactive<Warehouse>({
  id: 0,
  name: '',
  code: '',
  address: '',
  type: 'normal',
  totalCapacity: 0,
  usedCapacity: 0,
  usageRate: 0,
  status: 'enabled',
  remark: ''
})

const formRules: FormRules = {
  name: [{ required: true, message: '请输入仓库名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入仓库编码', trigger: 'blur' }],
  type: [{ required: true, message: '请选择仓库类型', trigger: 'change' }],
  address: [{ required: true, message: '请输入仓库地址', trigger: 'blur' }],
  totalCapacity: [{ required: true, message: '请输入总库容', trigger: 'blur' }]
}

// 分区列表
const zoneList = ref<Zone[]>([])

// 类型标签映射
const getTypeTag = (type: string) => {
  const tagMap: Record<string, any> = {
    normal: '',
    cold: 'info',
    constant: 'warning',
    hazardous: 'danger'
  }
  return tagMap[type] || ''
}

// 类型标签文本
const getTypeLabel = (type: string) => {
  const labelMap: Record<string, string> = {
    normal: '普通仓库',
    cold: '冷藏仓库',
    constant: '恒温仓库',
    hazardous: '危险品仓库'
  }
  return labelMap[type] || type
}

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    // TODO: 调用后端 API
    // 模拟数据
    tableData.value = [
      {
        id: 1,
        name: '一号仓库',
        code: 'WH-001',
        address: '北京市朝阳区 XX 路 1 号',
        type: 'normal',
        totalCapacity: 2500,
        usedCapacity: 2000,
        usageRate: 80,
        status: 'enabled',
        remark: '主要存放普通商品',
        zones: [
          { zoneCode: 'Z001', zoneName: 'A 区', zoneType: '存储区', capacity: 1000, usedCapacity: 800 },
          { zoneCode: 'Z002', zoneName: 'B 区', zoneType: '拣货区', capacity: 1500, usedCapacity: 1200 }
        ]
      },
      {
        id: 2,
        name: '二号仓库',
        code: 'WH-002',
        address: '北京市朝阳区 XX 路 2 号',
        type: 'cold',
        totalCapacity: 2000,
        usedCapacity: 1500,
        usageRate: 75,
        status: 'enabled',
        remark: '冷藏仓库，温度 0-4 度',
        zones: [
          { zoneCode: 'Z003', zoneName: '冷藏区', zoneType: '冷藏区', capacity: 2000, usedCapacity: 1500, temperature: '0-4°C' }
        ]
      }
    ]
    pagination.total = tableData.value.length
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  loadData()
}

// 重置
const handleReset = () => {
  searchForm.name = ''
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

// 选择变化
const handleSelectionChange = (selection: Warehouse[]) => {
  selectedRows.value = selection
}

// 查看详情
const handleView = (row: Warehouse) => {
  currentWarehouse.value = row
  dialogTitle.value = '仓库详情'
  dialogVisible.value = true
}

// 添加
const handleAdd = () => {
  formDialogTitle.value = '添加仓库'
  Object.assign(formData, {
    id: 0,
    name: '',
    code: '',
    address: '',
    type: 'normal',
    totalCapacity: 0,
    status: 'enabled',
    remark: ''
  })
  formRef.value?.clearValidate()
  formDialogVisible.value = true
}

// 编辑
const handleEdit = (row: Warehouse) => {
  formDialogTitle.value = '编辑仓库'
  Object.assign(formData, row)
  formRef.value?.clearValidate()
  formDialogVisible.value = true
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    submitting.value = true
    try {
      // TODO: 调用后端 API
      await new Promise(resolve => setTimeout(resolve, 500))
      
      ElMessage.success(formData.id ? '更新成功' : '添加成功')
      formDialogVisible.value = false
      loadData()
    } catch (error) {
      ElMessage.error('操作失败')
    } finally {
      submitting.value = false
    }
  })
}

// 切换状态
const handleToggleStatus = async (row: Warehouse) => {
  try {
    await ElMessageBox.confirm(
      `确定要${row.status === 'enabled' ? '禁用' : '启用'}该仓库吗？`,
      '提示',
      { type: 'warning' }
    )
    
    // TODO: 调用后端 API
    row.status = row.status === 'enabled' ? 'disabled' : 'enabled'
    ElMessage.success('操作成功')
  } catch {
    // 取消操作
  }
}

// 删除
const handleDelete = async (row: Warehouse) => {
  try {
    await ElMessageBox.confirm('确定要删除该仓库吗？', '警告', { type: 'warning' })
    
    // TODO: 调用后端 API
    const index = tableData.value.findIndex(item => item.id === row.id)
    if (index !== -1) {
      tableData.value.splice(index, 1)
      pagination.total--
    }
    ElMessage.success('删除成功')
  } catch {
    // 取消操作
  }
}

// 批量删除
const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(`确定要删除选中的${selectedRows.value.length}个仓库吗？`, '警告', { type: 'warning' })
    
    // TODO: 调用后端 API
    selectedRows.value.forEach(row => {
      const index = tableData.value.findIndex(item => item.id === row.id)
      if (index !== -1) {
        tableData.value.splice(index, 1)
      }
    })
    pagination.total -= selectedRows.value.length
    selectedRows.value = []
    ElMessage.success('批量删除成功')
  } catch {
    // 取消操作
  }
}

// 分页变化
const handleSizeChange = () => loadData()
const handlePageChange = () => loadData()

// 分区管理
const handleManageZones = (row: Warehouse) => {
  currentWarehouse.value = row
  zoneList.value = row.zones || []
  zoneDialogVisible.value = true
}

// 添加分区
const handleAddZone = () => {
  zoneList.value.push({
    zoneCode: '',
    zoneName: '',
    zoneType: '',
    capacity: 0,
    usedCapacity: 0
  })
}

// 编辑分区
const handleEditZone = (index: number) => {
  ElMessage.info('编辑分区功能')
}

// 删除分区
const handleDeleteZone = (index: number) => {
  zoneList.value.splice(index, 1)
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.warehouse-list-page {
  padding: 20px;
  
  .search-area {
    margin-bottom: 20px;
  }
  
  .toolbar {
    margin-bottom: 16px;
  }
  
  .pagination-area {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
  
  .zone-toolbar {
    margin-bottom: 16px;
  }
}
</style>
