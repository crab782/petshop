<template>
  <div class="shelf-list-page">
    <el-card shadow="never">
      <!-- 搜索和筛选 -->
      <div class="search-area">
        <el-form :model="searchForm" inline>
          <el-form-item label="货架编号">
            <el-input
              v-model="searchForm.shelfCode"
              placeholder="请输入货架编号"
              clearable
              style="width: 180px"
            />
          </el-form-item>
          <el-form-item label="所属仓库">
            <el-select
              v-model="searchForm.warehouseId"
              placeholder="请选择仓库"
              clearable
              style="width: 150px"
            >
              <el-option label="一号仓库" :value="1" />
              <el-option label="二号仓库" :value="2" />
              <el-option label="三号仓库" :value="3" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
              style="width: 120px"
            >
              <el-option label="空闲" value="idle" />
              <el-option label="使用中" value="in_use" />
              <el-option label="维修中" value="maintenance" />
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
          添加货架
        </el-button>
        <el-button @click="handleBatchUpdateStatus" :disabled="selectedRows.length === 0">
          <el-icon><Setting /></el-icon>
          批量设置状态
        </el-button>
      </div>

      <!-- 货架列表表格 -->
      <el-table
        :data="tableData"
        v-loading="loading"
        @selection-change="handleSelectionChange"
        border
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="shelfCode" label="货架编号" width="120" />
        <el-table-column prop="warehouseName" label="所属仓库" width="120" />
        <el-table-column prop="zoneName" label="所在区域" width="100" />
        <el-table-column prop="levels" label="层数" width="80" align="center" />
        <el-table-column prop="capacity" label="容量 (件)" width="100" align="right" />
        <el-table-column prop="usedCapacity" label="已用容量 (件)" width="100" align="right" />
        <el-table-column prop="usageRate" label="使用率" width="100" align="right">
          <template #default="{ row }">
            <el-progress
              :percentage="row.usageRate"
              :status="row.usageRate > 90 ? 'exception' : (row.usageRate > 70 ? 'warning' : undefined)"
              :stroke-width="18"
            />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="loadBearing" label="承重 (kg)" width="100" align="right" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">详情</el-button>
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
            <el-button
              link
              :type="row.status === 'in_use' ? 'warning' : 'success'"
              @click="handleToggleStatus(row)"
            >
              {{ row.status === 'in_use' ? '设为空闲' : '设为使用中' }}
            </el-button>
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

    <!-- 货架详情对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="货架详情"
      width="800px"
      destroy-on-close
    >
      <el-descriptions :column="2" border v-if="currentShelf">
        <el-descriptions-item label="货架 ID">{{ currentShelf.id }}</el-descriptions-item>
        <el-descriptions-item label="货架编号">{{ currentShelf.shelfCode }}</el-descriptions-item>
        <el-descriptions-item label="所属仓库" :span="2">{{ currentShelf.warehouseName }}</el-descriptions-item>
        <el-descriptions-item label="所在区域">{{ currentShelf.zoneName }}</el-descriptions-item>
        <el-descriptions-item label="货架类型">{{ currentShelf.shelfType || '标准货架' }}</el-descriptions-item>
        <el-descriptions-item label="层数">{{ currentShelf.levels }} 层</el-descriptions-item>
        <el-descriptions-item label="容量">{{ currentShelf.capacity }} 件</el-descriptions-item>
        <el-descriptions-item label="已用容量">{{ currentShelf.usedCapacity }} 件</el-descriptions-item>
        <el-descriptions-item label="使用率">{{ currentShelf.usageRate }}%</el-descriptions-item>
        <el-descriptions-item label="承重">{{ currentShelf.loadBearing }} kg</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTag(currentShelf.status)">
            {{ getStatusLabel(currentShelf.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentShelf.createdAt }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentShelf.remark || '-' }}</el-descriptions-item>
      </el-descriptions>

      <!-- 层信息 -->
      <el-divider>货架分层信息</el-divider>
      <el-table :data="currentShelf?.layers || []" border size="small">
        <el-table-column prop="layerNum" label="层号" width="80" align="center" />
        <el-table-column prop="layerName" label="层名称" width="120" />
        <el-table-column prop="capacity" label="容量" width="100" align="right" />
        <el-table-column prop="usedCapacity" label="已用容量" width="100" align="right" />
        <el-table-column prop="maxWeight" label="最大承重 (kg)" width="120" align="right" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === 'idle' ? 'success' : 'info'">
              {{ row.status === 'idle' ? '空闲' : '使用中' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 添加/编辑货架对话框 -->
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
        <el-form-item label="货架编号" prop="shelfCode">
          <el-input v-model="formData.shelfCode" placeholder="请输入货架编号" />
        </el-form-item>
        <el-form-item label="所属仓库" prop="warehouseId">
          <el-select v-model="formData.warehouseId" placeholder="请选择仓库" style="width: 100%">
            <el-option label="一号仓库" :value="1" />
            <el-option label="二号仓库" :value="2" />
            <el-option label="三号仓库" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="所在区域" prop="zoneName">
          <el-input v-model="formData.zoneName" placeholder="请输入所在区域" />
        </el-form-item>
        <el-form-item label="货架类型" prop="shelfType">
          <el-select v-model="formData.shelfType" placeholder="请选择货架类型" style="width: 100%">
            <el-option label="标准货架" value="standard" />
            <el-option label="重型货架" value="heavy" />
            <el-option label="轻型货架" value="light" />
            <el-option label="流利式货架" value="flow" />
            <el-option label="阁楼式货架" value="mezzanine" />
          </el-select>
        </el-form-item>
        <el-form-item label="层数" prop="levels">
          <el-input-number
            v-model="formData.levels"
            :min="1"
            :max="10"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="总容量" prop="capacity">
          <el-input-number
            v-model="formData.capacity"
            :min="0"
            :step="50"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="承重 (kg)" prop="loadBearing">
          <el-input-number
            v-model="formData.loadBearing"
            :min="0"
            :step="100"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio label="idle">空闲</el-radio>
            <el-radio label="in_use">使用中</el-radio>
            <el-radio label="maintenance">维修中</el-radio>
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Setting } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'

// 类型定义
interface Shelf {
  id: number
  shelfCode: string
  warehouseId: number
  warehouseName: string
  zoneName: string
  shelfType?: string
  levels: number
  capacity: number
  usedCapacity: number
  usageRate: number
  loadBearing: number
  status: string
  createdAt?: string
  remark?: string
  layers?: Layer[]
}

interface Layer {
  layerNum: number
  layerName: string
  capacity: number
  usedCapacity: number
  maxWeight: number
  status: string
}

// 搜索表单
const searchForm = reactive({
  shelfCode: '',
  warehouseId: null as number | null,
  status: ''
})

// 表格数据
const tableData = ref<Shelf[]>([])
const loading = ref(false)
const selectedRows = ref<Shelf[]>([])

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 对话框
const dialogVisible = ref(false)
const formDialogVisible = ref(false)
const formDialogTitle = ref('添加货架')
const currentShelf = ref<Shelf | null>(null)

// 表单
const formRef = ref<FormInstance>()
const submitting = ref(false)
const formData = reactive<Shelf>({
  id: 0,
  shelfCode: '',
  warehouseId: 1,
  warehouseName: '',
  zoneName: '',
  shelfType: 'standard',
  levels: 5,
  capacity: 0,
  usedCapacity: 0,
  usageRate: 0,
  loadBearing: 1000,
  status: 'idle',
  remark: ''
})

const formRules: FormRules = {
  shelfCode: [{ required: true, message: '请输入货架编号', trigger: 'blur' }],
  warehouseId: [{ required: true, message: '请选择所属仓库', trigger: 'change' }],
  zoneName: [{ required: true, message: '请输入所在区域', trigger: 'blur' }],
  levels: [{ required: true, message: '请输入层数', trigger: 'blur' }],
  capacity: [{ required: true, message: '请输入容量', trigger: 'blur' }]
}

// 状态标签映射
const getStatusTag = (status: string) => {
  const tagMap: Record<string, any> = {
    idle: 'success',
    in_use: '',
    maintenance: 'warning'
  }
  return tagMap[status] || ''
}

// 状态标签文本
const getStatusLabel = (status: string) => {
  const labelMap: Record<string, string> = {
    idle: '空闲',
    in_use: '使用中',
    maintenance: '维修中'
  }
  return labelMap[status] || status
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
        shelfCode: 'SH-001',
        warehouseId: 1,
        warehouseName: '一号仓库',
        zoneName: 'A 区',
        shelfType: 'standard',
        levels: 5,
        capacity: 500,
        usedCapacity: 380,
        usageRate: 76,
        loadBearing: 2000,
        status: 'in_use',
        createdAt: '2024-01-15',
        remark: '标准货架',
        layers: [
          { layerNum: 1, layerName: '第一层', capacity: 100, usedCapacity: 80, maxWeight: 400, status: 'in_use' },
          { layerNum: 2, layerName: '第二层', capacity: 100, usedCapacity: 75, maxWeight: 400, status: 'in_use' },
          { layerNum: 3, layerName: '第三层', capacity: 100, usedCapacity: 90, maxWeight: 400, status: 'in_use' },
          { layerNum: 4, layerName: '第四层', capacity: 100, usedCapacity: 70, maxWeight: 400, status: 'in_use' },
          { layerNum: 5, layerName: '第五层', capacity: 100, usedCapacity: 65, maxWeight: 400, status: 'in_use' }
        ]
      },
      {
        id: 2,
        shelfCode: 'SH-002',
        warehouseId: 1,
        warehouseName: '一号仓库',
        zoneName: 'A 区',
        shelfType: 'heavy',
        levels: 4,
        capacity: 800,
        usedCapacity: 200,
        usageRate: 25,
        loadBearing: 5000,
        status: 'idle',
        createdAt: '2024-01-16',
        remark: '重型货架'
      },
      {
        id: 3,
        shelfCode: 'SH-003',
        warehouseId: 2,
        warehouseName: '二号仓库',
        zoneName: 'B 区',
        shelfType: 'light',
        levels: 6,
        capacity: 300,
        usedCapacity: 280,
        usageRate: 93,
        loadBearing: 800,
        status: 'in_use',
        createdAt: '2024-01-17'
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
  searchForm.shelfCode = ''
  searchForm.warehouseId = null
  searchForm.status = ''
  handleSearch()
}

// 选择变化
const handleSelectionChange = (selection: Shelf[]) => {
  selectedRows.value = selection
}

// 查看详情
const handleView = (row: Shelf) => {
  currentShelf.value = row
  dialogVisible.value = true
}

// 添加
const handleAdd = () => {
  formDialogTitle.value = '添加货架'
  Object.assign(formData, {
    id: 0,
    shelfCode: '',
    warehouseId: 1,
    zoneName: '',
    shelfType: 'standard',
    levels: 5,
    capacity: 0,
    loadBearing: 1000,
    status: 'idle',
    remark: ''
  })
  formRef.value?.clearValidate()
  formDialogVisible.value = true
}

// 编辑
const handleEdit = (row: Shelf) => {
  formDialogTitle.value = '编辑货架'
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
const handleToggleStatus = async (row: Shelf) => {
  try {
    const newStatus = row.status === 'in_use' ? 'idle' : 'in_use'
    await ElMessageBox.confirm(
      `确定要将货架状态改为${getStatusLabel(newStatus)}吗？`,
      '提示',
      { type: 'warning' }
    )
    
    // TODO: 调用后端 API
    row.status = newStatus
    ElMessage.success('操作成功')
  } catch {
    // 取消操作
  }
}

// 批量设置状态
const handleBatchUpdateStatus = async () => {
  try {
    await ElMessageBox.prompt('请选择要设置的状态', '批量设置状态', {
      inputType: 'select',
      inputOptions: [
        { label: '空闲', value: 'idle' },
        { label: '使用中', value: 'in_use' },
        { label: '维修中', value: 'maintenance' }
      ]
    })
    
    // TODO: 调用后端 API
    ElMessage.success(`已更新${selectedRows.value.length}个货架的状态`)
  } catch {
    // 取消操作
  }
}

// 分页变化
const handleSizeChange = () => loadData()
const handlePageChange = () => loadData()

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.shelf-list-page {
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
}
</style>
