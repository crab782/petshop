<template>
  <div class="shelf-list">
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span>货架管理</span>
          <el-button type="primary" @click="openAddDialog">
            <el-icon><Plus /></el-icon>
            添加货架
          </el-button>
        </div>
      </template>

      <!-- 搜索和筛选 -->
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="货架编号">
          <el-input 
            v-model="searchForm.code" 
            placeholder="请输入货架编号"
            clearable
          />
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="searchForm.warehouse_id" placeholder="请选择仓库" clearable>
            <el-option label="主仓库" :value="1" />
            <el-option label="冷链仓库" :value="2" />
            <el-option label="副仓库" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="空闲" value="idle" />
            <el-option label="使用中" value="in_use" />
            <el-option label="维修中" value="maintenance" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadShelves">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 货架列表 -->
      <el-table 
        :data="shelfList" 
        stripe 
        style="width: 100%"
        v-loading="loading"
      >
        <el-table-column prop="code" label="货架编号" width="150" />
        <el-table-column prop="warehouse_name" label="仓库" width="150" />
        <el-table-column prop="layers" label="层数" width="100" />
        <el-table-column prop="capacity" label="容量" width="100" />
        <el-table-column prop="current_storage" label="当前存放" width="100" />
        <el-table-column prop="utilization" label="利用率" width="120">
          <template #default="{ row }">
            <el-progress 
              :percentage="row.utilization" 
              :color="getProgressColor(row.utilization)"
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
              @click="deleteShelf(row)"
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
        @size-change="loadShelves"
        @current-change="loadShelves"
        class="pagination"
      />
    </el-card>

    <!-- 货架详情对话框 -->
    <el-dialog 
      v-model="detailVisible" 
      title="货架详情" 
      width="900px"
      destroy-on-close
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="货架编号">{{ currentShelf.code }}</el-descriptions-item>
        <el-descriptions-item label="仓库">{{ currentShelf.warehouse_name }}</el-descriptions-item>
        <el-descriptions-item label="层数">{{ currentShelf.layers }}</el-descriptions-item>
        <el-descriptions-item label="容量">{{ currentShelf.capacity }}</el-descriptions-item>
        <el-descriptions-item label="当前存放">{{ currentShelf.current_storage }}</el-descriptions-item>
        <el-descriptions-item label="利用率">{{ currentShelf.utilization }}%</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTag(currentShelf.status)">
            {{ getStatusLabel(currentShelf.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="负责人">{{ currentShelf.manager }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>存放商品列表</el-divider>
      <el-table :data="currentShelf.products" stripe>
        <el-table-column prop="product_name" label="商品名称" />
        <el-table-column prop="product_code" label="商品编码" />
        <el-table-column prop="layer" label="层数" width="100" />
        <el-table-column prop="quantity" label="数量" width="100" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="storage_date" label="入库时间" width="180" />
      </el-table>
    </el-dialog>

    <!-- 添加/编辑货架对话框 -->
    <el-dialog 
      v-model="formVisible" 
      :title="isEdit ? '编辑货架' : '添加货架'" 
      width="600px"
      destroy-on-close
    >
      <el-form 
        ref="formRef"
        :model="shelfForm" 
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="货架编号" prop="code">
          <el-input v-model="shelfForm.code" placeholder="请输入货架编号" />
        </el-form-item>
        <el-form-item label="所属仓库" prop="warehouse_id">
          <el-select v-model="shelfForm.warehouse_id" placeholder="请选择仓库" style="width: 100%">
            <el-option label="主仓库" :value="1" />
            <el-option label="冷链仓库" :value="2" />
            <el-option label="副仓库" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="层数" prop="layers">
          <el-input-number 
            v-model="shelfForm.layers" 
            :min="1" 
            :max="10"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="容量" prop="capacity">
          <el-input-number 
            v-model="shelfForm.capacity" 
            :min="0"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="负责人" prop="manager">
          <el-input v-model="shelfForm.manager" placeholder="请输入负责人姓名" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="shelfForm.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="空闲" value="idle" />
            <el-option label="使用中" value="in_use" />
            <el-option label="维修中" value="maintenance" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input 
            v-model="shelfForm.remark" 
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
  code: '',
  warehouse_id: null as number | null,
  status: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 货架列表
const shelfList = ref<any[]>([])
const loading = ref(false)

// 详情对话框
const detailVisible = ref(false)
const currentShelf = ref<any>({})

// 表单对话框
const formVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const submitting = ref(false)

// 表单数据
const shelfForm = reactive({
  id: null,
  code: '',
  warehouse_id: null as number | null,
  layers: 3,
  capacity: 100,
  manager: '',
  status: 'idle',
  remark: ''
})

// 表单验证规则
const formRules: FormRules = {
  code: [
    { required: true, message: '请输入货架编号', trigger: 'blur' }
  ],
  warehouse_id: [
    { required: true, message: '请选择所属仓库', trigger: 'change' }
  ],
  layers: [
    { required: true, message: '请输入层数', trigger: 'blur' }
  ],
  capacity: [
    { required: true, message: '请输入容量', trigger: 'blur' }
  ],
  manager: [
    { required: true, message: '请输入负责人', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

// 获取状态标签
const getStatusLabel = (status: string) => {
  const statusMap: Record<string, string> = {
    idle: '空闲',
    in_use: '使用中',
    maintenance: '维修中'
  }
  return statusMap[status] || status
}

const getStatusTag = (status: string) => {
  const tagMap: Record<string, string> = {
    idle: 'success',
    in_use: 'primary',
    maintenance: 'warning'
  }
  return tagMap[status] || ''
}

// 获取进度条颜色
const getProgressColor = (percentage: number) => {
  if (percentage < 60) return '#67c23a'
  if (percentage < 80) return '#e6a23c'
  return '#f56c6c'
}

// 加载货架列表
const loadShelves = async () => {
  loading.value = true
  try {
    // 模拟数据
    shelfList.value = [
      {
        id: 1,
        code: 'SH-A-001',
        warehouse_id: 1,
        warehouse_name: '主仓库',
        layers: 4,
        capacity: 200,
        current_storage: 150,
        utilization: 75,
        status: 'in_use',
        manager: '张三',
        products: [
          { product_name: '狗粮 10kg', product_code: 'P001', layer: 1, quantity: 50, unit: '袋', storage_date: '2024-01-10' },
          { product_name: '猫粮 10kg', product_code: 'P002', layer: 2, quantity: 40, unit: '袋', storage_date: '2024-01-11' },
          { product_name: '宠物零食', product_code: 'P003', layer: 3, quantity: 60, unit: '盒', storage_date: '2024-01-12' }
        ]
      },
      {
        id: 2,
        code: 'SH-A-002',
        warehouse_id: 1,
        warehouse_name: '主仓库',
        layers: 4,
        capacity: 200,
        current_storage: 120,
        utilization: 60,
        status: 'in_use',
        manager: '李四',
        products: []
      },
      {
        id: 3,
        code: 'SH-B-001',
        warehouse_id: 2,
        warehouse_name: '冷链仓库',
        layers: 3,
        capacity: 150,
        current_storage: 140,
        utilization: 93,
        status: 'in_use',
        manager: '王五',
        products: []
      },
      {
        id: 4,
        code: 'SH-C-001',
        warehouse_id: 3,
        warehouse_name: '副仓库',
        layers: 5,
        capacity: 300,
        current_storage: 0,
        utilization: 0,
        status: 'idle',
        manager: '赵六',
        products: []
      },
      {
        id: 5,
        code: 'SH-A-003',
        warehouse_id: 1,
        warehouse_name: '主仓库',
        layers: 4,
        capacity: 200,
        current_storage: 50,
        utilization: 25,
        status: 'maintenance',
        manager: '张三',
        products: []
      }
    ]
    pagination.total = shelfList.value.length
  } catch (error) {
    console.error('加载货架列表失败:', error)
    ElMessage.error('加载货架列表失败')
  } finally {
    loading.value = false
  }
}

// 重置搜索
const resetSearch = () => {
  searchForm.code = ''
  searchForm.warehouse_id = null
  searchForm.status = ''
  loadShelves()
}

// 查看详情
const viewDetail = (row: any) => {
  currentShelf.value = { ...row }
  detailVisible.value = true
}

// 打开添加对话框
const openAddDialog = () => {
  isEdit.value = false
  Object.assign(shelfForm, {
    id: null,
    code: '',
    warehouse_id: null,
    layers: 3,
    capacity: 100,
    manager: '',
    status: 'idle',
    remark: ''
  })
  formVisible.value = true
}

// 打开编辑对话框
const openEditDialog = (row: any) => {
  isEdit.value = true
  Object.assign(shelfForm, {
    id: row.id,
    code: row.code,
    warehouse_id: row.warehouse_id,
    layers: row.layers,
    capacity: row.capacity,
    manager: row.manager,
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
      loadShelves()
    } catch (error) {
      console.error('提交失败:', error)
      ElMessage.error('操作失败')
    } finally {
      submitting.value = false
    }
  })
}

// 删除货架
const deleteShelf = (row: any) => {
  ElMessageBox.confirm(
    `确定要删除货架"${row.code}"吗？`,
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
      loadShelves()
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

onMounted(() => {
  loadShelves()
})
</script>

<style scoped>
.shelf-list {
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
