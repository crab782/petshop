<template>
  <div class="logistics-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>物流管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            添加物流商
          </el-button>
        </div>
      </template>

      <!-- 统计卡片 -->
      <el-row :gutter="20" class="mb-4">
        <el-col :span="6">
          <el-statistic title="合作物流商数" :value="statistics.total">
            <template #prefix>
              <el-icon><Van /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="本月发货数" :value="statistics.shipments">
            <template #prefix>
              <el-icon><ShoppingBag /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="准时送达率" :value="statistics.onTimeRate" suffix="%">
            <template #prefix>
              <el-icon><CircleCheck /></el-icon>
            </template>
          </el-statistic>
        </el-col>
        <el-col :span="6">
          <el-statistic title="平均配送时长" :value="statistics.avgDays" suffix="天">
            <template #prefix>
              <el-icon><Timer /></el-icon>
            </template>
          </el-statistic>
        </el-col>
      </el-row>

      <!-- 搜索栏 -->
      <el-form :model="searchForm" :inline="true" class="mb-4">
        <el-form-item label="物流商名称">
          <el-input v-model="searchForm.name" placeholder="请输入物流商名称" clearable style="width: 200px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 150px">
            <el-option label="启用" value="active" />
            <el-option label="停用" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item label="服务类型">
          <el-select v-model="searchForm.serviceType" placeholder="请选择服务类型" clearable style="width: 150px">
            <el-option label="普通快递" value="express" />
            <el-option label="冷链物流" value="cold_chain" />
            <el-option label="同城配送" value="local" />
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

      <!-- 表格 -->
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="name" label="物流商名称" width="200" />
        <el-table-column prop="code" label="物流编码" width="150" />
        <el-table-column prop="serviceType" label="服务类型" width="120">
          <template #default="{ row }">
            <el-tag v-if="row.serviceType === 'express'" type="primary">普通快递</el-tag>
            <el-tag v-else-if="row.serviceType === 'cold_chain'" type="success">冷链物流</el-tag>
            <el-tag v-else-if="row.serviceType === 'local'" type="warning">同城配送</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="contactPerson" label="联系人" width="120" />
        <el-table-column prop="contactPhone" label="联系电话" width="150" />
        <el-table-column prop="deliveryScore" label="服务评分" width="100" align="center">
          <template #default="{ row }">
            <el-rate v-model="row.deliveryScore" disabled show-score text-color="#ff9900" />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'active'" type="success">启用</el-tag>
            <el-tag v-else type="info">停用</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleViewDetail(row)">
              详情
            </el-button>
            <el-button link type="primary" size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button
              v-if="row.status === 'active'"
              link
              type="warning"
              size="small"
              @click="handleToggleStatus(row)"
            >
              停用
            </el-button>
            <el-button v-else link type="success" size="small" @click="handleToggleStatus(row)">
              启用
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="fetchData"
        @current-change="fetchData"
        class="mt-4"
      />
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="dialogVisible" title="物流商详情" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="物流商名称">{{ currentLogistics.name }}</el-descriptions-item>
        <el-descriptions-item label="物流编码">{{ currentLogistics.code }}</el-descriptions-item>
        <el-descriptions-item label="服务类型">
          <el-tag v-if="currentLogistics.serviceType === 'express'" type="primary">普通快递</el-tag>
          <el-tag v-else-if="currentLogistics.serviceType === 'cold_chain'" type="success">冷链物流</el-tag>
          <el-tag v-else-if="currentLogistics.serviceType === 'local'" type="warning">同城配送</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="currentLogistics.status === 'active'" type="success">启用</el-tag>
          <el-tag v-else type="info">停用</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="联系人">{{ currentLogistics.contactPerson }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentLogistics.contactPhone }}</el-descriptions-item>
        <el-descriptions-item label="服务评分" :span="2">
          <el-rate v-model="currentLogistics.deliveryScore" disabled show-score text-color="#ff9900" />
        </el-descriptions-item>
        <el-descriptions-item label="公司地址" :span="2">{{ currentLogistics.address || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentLogistics.remark || '-' }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>物流跟踪记录</el-divider>
      <el-timeline>
        <el-timeline-item
          v-for="(track, index) in currentLogistics.tracks"
          :key="index"
          :timestamp="track.time"
          placement="top"
        >
          <el-card>
            <p>{{ track.content }}</p>
          </el-card>
        </el-timeline-item>
      </el-timeline>

      <template #footer>
        <el-button @click="dialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 编辑对话框 -->
    <el-dialog v-model="editDialogVisible" :title="isEdit ? '编辑物流商' : '添加物流商'" width="600px">
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="物流商名称" required>
          <el-input v-model="editForm.name" placeholder="请输入物流商名称" />
        </el-form-item>
        <el-form-item label="物流编码" required>
          <el-input v-model="editForm.code" placeholder="请输入物流编码" />
        </el-form-item>
        <el-form-item label="服务类型" required>
          <el-select v-model="editForm.serviceType" placeholder="请选择服务类型" style="width: 100%">
            <el-option label="普通快递" value="express" />
            <el-option label="冷链物流" value="cold_chain" />
            <el-option label="同城配送" value="local" />
          </el-select>
        </el-form-item>
        <el-form-item label="联系人">
          <el-input v-model="editForm.contactPerson" placeholder="请输入联系人" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="editForm.contactPhone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="公司地址">
          <el-input v-model="editForm.address" type="textarea" :rows="2" placeholder="请输入公司地址" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="editForm.remark" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEdit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Van,
  ShoppingBag,
  CircleCheck,
  Timer,
  Search,
  Refresh,
  Plus
} from '@element-plus/icons-vue'
import { getLogisticsProviderList, updateLogisticsProvider } from '@/api/erp/logistics'

// 统计
const statistics = ref({
  total: 0,
  shipments: 0,
  onTimeRate: 96.8,
  avgDays: 2.5
})

// 搜索表单
const searchForm = reactive({
  name: '',
  status: '',
  serviceType: ''
})

// 表格数据
const tableData = ref([])
const loading = ref(false)

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 对话框
const dialogVisible = ref(false)
const editDialogVisible = ref(false)
const isEdit = ref(false)
const currentLogistics = ref({
  name: '',
  code: '',
  serviceType: '',
  status: '',
  contactPerson: '',
  contactPhone: '',
  deliveryScore: 0,
  address: '',
  remark: '',
  tracks: []
})

// 编辑表单
const editForm = reactive({
  id: null,
  name: '',
  code: '',
  serviceType: '',
  contactPerson: '',
  contactPhone: '',
  address: '',
  remark: ''
})

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const res = await getLogisticsProviderList(params)
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.total = res.data.total
    }
  } catch (error) {
    ElMessage.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

// 重置
const handleReset = () => {
  searchForm.name = ''
  searchForm.status = ''
  searchForm.serviceType = ''
  handleSearch()
}

// 查看详情
const handleViewDetail = (row: any) => {
  currentLogistics.value = { ...row }
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row: any) => {
  isEdit.value = true
  editForm.id = row.id
  editForm.name = row.name
  editForm.code = row.code
  editForm.serviceType = row.serviceType
  editForm.contactPerson = row.contactPerson
  editForm.contactPhone = row.contactPhone
  editForm.address = row.address
  editForm.remark = row.remark
  editDialogVisible.value = true
}

// 添加
const handleAdd = () => {
  isEdit.value = false
  Object.assign(editForm, {
    id: null,
    name: '',
    code: '',
    serviceType: '',
    contactPerson: '',
    contactPhone: '',
    address: '',
    remark: ''
  })
  editDialogVisible.value = true
}

// 提交编辑
const submitEdit = async () => {
  try {
    const res = await updateLogisticsProvider(editForm)
    if (res.code === 0) {
      ElMessage.success(isEdit.value ? '更新成功' : '添加成功')
      editDialogVisible.value = false
      fetchData()
    }
  } catch (error) {
    ElMessage.error(isEdit.value ? '更新失败' : '添加失败')
  }
}

// 切换状态
const handleToggleStatus = async (row: any) => {
  try {
    const newStatus = row.status === 'active' ? 'inactive' : 'active'
    const res = await updateLogisticsProvider({
      ...row,
      status: newStatus
    })
    if (res.code === 0) {
      ElMessage.success(newStatus === 'active' ? '启用成功' : '停用成功')
      fetchData()
    }
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.logistics-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mb-4 {
  margin-bottom: 16px;
}

.mt-4 {
  margin-top: 16px;
}
</style>
