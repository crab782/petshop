<template>
  <div class="warehouse-list">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>仓库管理</span>
          <el-button type="primary" @click="openAddDialog">
            <el-icon><Plus /></el-icon>
            添加仓库
          </el-button>
        </div>
      </template>

      <!-- 搜索和筛选 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="仓库名称">
          <el-input 
            v-model="searchForm.name" 
            placeholder="请输入仓库名称"
            clearable
          />
        </el-form-item>
        <el-form-item label="仓库类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
            <el-option label="普通仓库" value="normal" />
            <el-option label="冷链仓库" value="cold_chain" />
            <el-option label="危险品库" value="hazardous" />
            <el-option label="临时仓库" value="temporary" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="启用" value="enabled" />
            <el-option label="禁用" value="disabled" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadWarehouses">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 仓库列表 -->
      <el-table 
        :data="warehouseList" 
        stripe 
        style="width: 100%"
        v-loading="loading"
      >
        <el-table-column prop="name" label="仓库名称" />
        <el-table-column prop="address" label="地址" />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.type)">
              {{ getTypeLabel(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="total_area" label="总面积 (㎡)" width="120" />
        <el-table-column prop="usage_rate" label="使用率" width="120">
          <template #default="{ row }">
            <el-progress 
              :percentage="row.usage_rate" 
              :color="getProgressColor(row.usage_rate)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'enabled' ? 'success' : 'danger'">
              {{ row.status === 'enabled' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="viewDetail(row)">
              详情
            </el-button>
            <el-button type="primary" size="small" @click="openEditDialog(row)">
              编辑
            </el-button>
            <el-button 
              type="danger" 
              size="small" 
              @click="deleteWarehouse(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadWarehouses"
        @current-change="loadWarehouses"
        class="pagination"
      />
    </el-card>

    <!-- 仓库详情对话框 -->
    <el-dialog 
      v-model="detailVisible" 
      title="仓库详情" 
      width="800px"
      destroy-on-close
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="仓库名称">{{ currentWarehouse.name }}</el-descriptions-item>
        <el-descriptions-item label="仓库类型">{{ getTypeLabel(currentWarehouse.type) }}</el-descriptions-item>
        <el-descriptions-item label="仓库地址">{{ currentWarehouse.address }}</el-descriptions-item>
        <el-descriptions-item label="总面积">{{ currentWarehouse.total_area }}㎡</el-descriptions-item>
        <el-descriptions-item label="已使用面积">{{ currentWarehouse.used_area }}㎡</el-descriptions-item>
        <el-descriptions-item label="使用率">{{ currentWarehouse.usage_rate }}%</el-descriptions-item>
        <el-descriptions-item label="负责人">{{ currentWarehouse.manager }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentWarehouse.phone }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentWarehouse.status === 'enabled' ? 'success' : 'danger'">
            {{ currentWarehouse.status === 'enabled' ? '启用' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentWarehouse.created_at }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>仓库分区</el-divider>
      <el-table :data="currentWarehouse.zones" stripe>
        <el-table-column prop="zone_name" label="分区名称" />
        <el-table-column prop="zone_code" label="分区编码" />
        <el-table-column prop="area" label="面积 (㎡)" />
        <el-table-column prop="capacity" label="容量" />
        <el-table-column prop="current_storage" label="当前存储" />
      </el-table>
    </el-dialog>

    <!-- 添加/编辑仓库对话框 -->
    <el-dialog 
      v-model="formVisible" 
      :title="isEdit ? '编辑仓库' : '添加仓库'" 
      width="600px"
      destroy-on-close
    >
      <el-form 
        ref="formRef"
        :model="warehouseForm" 
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="仓库名称" prop="name">
          <el-input v-model="warehouseForm.name" placeholder="请输入仓库名称" />
        </el-form-item>
        <el-form-item label="仓库编码" prop="code">
          <el-input v-model="warehouseForm.code" placeholder="请输入仓库编码" />
        </el-form-item>
        <el-form-item label="仓库类型" prop="type">
          <el-select v-model="warehouseForm.type" placeholder="请选择仓库类型" style="width: 100%">
            <el-option label="普通仓库" value="normal" />
            <el-option label="冷链仓库" value="cold_chain" />
            <el-option label="危险品库" value="hazardous" />
            <el-option label="临时仓库" value="temporary" />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库地址" prop="address">
          <el-input 
            v-model="warehouseForm.address" 
            type="textarea" 
            :rows="2"
            placeholder="请输入仓库地址"
          />
        </el-form-item>
        <el-form-item label="总面积 (㎡)" prop="total_area">
          <el-input-number 
            v-model="warehouseForm.total_area" 
            :min="0" 
            :precision="2"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="负责人" prop="manager">
          <el-input v-model="warehouseForm.manager" placeholder="请输入负责人姓名" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="warehouseForm.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch 
            v-model="warehouseForm.status" 
            active-value="enabled"
            inactive-value="disabled"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input 
            v-model="warehouseForm.remark" 
            type="textarea" 
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'

// 搜索表单
const searchForm = reactive({
  name: '',
  type: '',
  status: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 仓库列表
const warehouseList = ref<any[]>([])
const loading = ref(false)

// 详情对话框
const detailVisible = ref(false)
const currentWarehouse = ref<any>({})

// 表单对话框
const formVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const submitting = ref(false)

// 表单数据
const warehouseForm = reactive({
  id: null,
  name: '',
  code: '',
  type: 'normal',
  address: '',
  total_area: 0,
  manager: '',
  phone: '',
  status: 'enabled',
  remark: ''
})

// 表单验证规则
const formRules: FormRules = {
  name: [
    { required: true, message: '请输入仓库名称', trigger: 'blur' },
    { max: 100, message: '长度不能超过 100 个字符', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入仓库编码', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择仓库类型', trigger: 'change' }
  ],
  address: [
    { required: true, message: '请输入仓库地址', trigger: 'blur' }
  ],
  total_area: [
    { required: true, message: '请输入总面积', trigger: 'blur' }
  ],
  manager: [
    { required: true, message: '请输入负责人', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' }
  ]
}

// 获取类型标签
const getTypeLabel = (type: string) => {
  const typeMap: Record<string, string> = {
    normal: '普通仓库',
    cold_chain: '冷链仓库',
    hazardous: '危险品库',
    temporary: '临时仓库'
  }
  return typeMap[type] || type
}

const getTypeTag = (type: string) => {
  const tagMap: Record<string, string> = {
    normal: '',
    cold_chain: 'success',
    hazardous: 'warning',
    temporary: 'info'
  }
  return tagMap[type] || ''
}

// 获取进度条颜色
const getProgressColor = (percentage: number) => {
  if (percentage < 60) return '#67c23a'
  if (percentage < 80) return '#e6a23c'
  return '#f56c6c'
}

// 加载仓库列表
const loadWarehouses = async () => {
  loading.value = true
  try {
    // 模拟数据
    warehouseList.value = [
      {
        id: 1,
        name: '主仓库',
        code: 'WH001',
        address: '北京市朝阳区 XX 路 XX 号',
        type: 'normal',
        total_area: 1000,
        used_area: 750,
        usage_rate: 75,
        manager: '张三',
        phone: '13800138000',
        status: 'enabled',
        created_at: '2024-01-01 10:00:00',
        zones: [
          { zone_name: 'A 区', zone_code: 'A', area: 300, capacity: 1000, current_storage: 750 },
          { zone_name: 'B 区', zone_code: 'B', area: 400, capacity: 1500, current_storage: 1200 },
          { zone_name: 'C 区', zone_code: 'C', area: 300, capacity: 800, current_storage: 600 }
        ]
      },
      {
        id: 2,
        name: '冷链仓库',
        code: 'WH002',
        address: '北京市朝阳区 YY 路 YY 号',
        type: 'cold_chain',
        total_area: 500,
        used_area: 425,
        usage_rate: 85,
        manager: '李四',
        phone: '13900139000',
        status: 'enabled',
        created_at: '2024-01-05 10:00:00',
        zones: [
          { zone_name: '冷冻区', zone_code: 'F', area: 200, capacity: 500, current_storage: 450 },
          { zone_name: '冷藏区', zone_code: 'R', area: 300, capacity: 800, current_storage: 600 }
        ]
      },
      {
        id: 3,
        name: '副仓库',
        code: 'WH003',
        address: '北京市朝阳区 ZZ 路 ZZ 号',
        type: 'normal',
        total_area: 800,
        used_area: 480,
        usage_rate: 60,
        manager: '王五',
        phone: '13700137000',
        status: 'enabled',
        created_at: '2024-01-10 10:00:00',
        zones: []
      }
    ]
    pagination.total = warehouseList.value.length
  } catch (error) {
    console.error('加载仓库列表失败:', error)
    ElMessage.error('加载仓库列表失败')
  } finally {
    loading.value = false
  }
}

// 重置搜索
const resetSearch = () => {
  searchForm.name = ''
  searchForm.type = ''
  searchForm.status = ''
  loadWarehouses()
}

// 查看详情
const viewDetail = (row: any) => {
  currentWarehouse.value = { ...row }
  detailVisible.value = true
}

// 打开添加对话框
const openAddDialog = () => {
  isEdit.value = false
  Object.assign(warehouseForm, {
    id: null,
    name: '',
    code: '',
    type: 'normal',
    address: '',
    total_area: 0,
    manager: '',
    phone: '',
    status: 'enabled',
    remark: ''
  })
  formVisible.value = true
}

// 打开编辑对话框
const openEditDialog = (row: any) => {
  isEdit.value = true
  Object.assign(warehouseForm, {
    id: row.id,
    name: row.name,
    code: row.code,
    type: row.type,
    address: row.address,
    total_area: row.total_area,
    manager: row.manager,
    phone: row.phone,
    status: row.status,
    remark: row.remark || ''
  })
  formVisible.value = true
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    submitting.value = true
    try {
      // 模拟提交
      await new Promise(resolve => setTimeout(resolve, 500))
      ElMessage.success(isEdit.value ? '更新成功' : '添加成功')
      formVisible.value = false
      loadWarehouses()
    } catch (error) {
      console.error('提交失败:', error)
      ElMessage.error('操作失败')
    } finally {
      submitting.value = false
    }
  })
}

// 删除仓库
const deleteWarehouse = (row: any) => {
  ElMessageBox.confirm(
    `确定要删除仓库"${row.name}"吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      // 模拟删除
      await new Promise(resolve => setTimeout(resolve, 500))
      ElMessage.success('删除成功')
      loadWarehouses()
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

onMounted(() => {
  loadWarehouses()
})
</script>

<style scoped>
.warehouse-list {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  justify-content: flex-end;
}
</style>
