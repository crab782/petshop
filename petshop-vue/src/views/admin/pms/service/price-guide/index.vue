<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getPriceGuides,
  getPriceGuideDetail,
  createPriceGuide,
  updatePriceGuide,
  deletePriceGuide,
  activatePriceGuide,
  deactivatePriceGuide,
  type PriceGuide,
  type PriceGuideRequest
} from '@/api/pms/service-control'
import { usePagination } from '@/composables/usePagination'
import {
  Search,
  Refresh,
  Plus,
  Edit,
  Delete,
  View,
  Switch,
  Money
} from '@element-plus/icons-vue'

const loading = ref(false)
const priceGuideList = ref<PriceGuide[]>([])
const searchQuery = ref('')

const { page, pageSize, total, setPage, setPageSize, setTotal } = usePagination(1, 10)

const statusFilter = ref('')
const serviceTypeFilter = ref('')
const cityLevelFilter = ref('')

const dialogVisible = ref(false)
const dialogTitle = computed(() => editingPriceGuide.value ? '编辑定价' : '创建定价')
const editingPriceGuide = ref<PriceGuide | null>(null)
const submitting = ref(false)

const priceGuideForm = ref<PriceGuideRequest>({
  serviceType: '',
  cityLevel: '',
  minPrice: undefined,
  maxPrice: undefined,
  guidePrice: undefined,
  unit: '元/次',
  effectiveDate: '',
  status: 'active'
})

const formRef = ref()

const formRules = {
  serviceType: [
    { required: true, message: '请选择服务类型', trigger: 'change' }
  ],
  cityLevel: [
    { required: true, message: '请选择城市级别', trigger: 'change' }
  ],
  minPrice: [
    { required: true, message: '请输入最低价格', trigger: 'blur' }
  ],
  maxPrice: [
    { required: true, message: '请输入最高价格', trigger: 'blur' }
  ],
  guidePrice: [
    { required: true, message: '请输入指导价格', trigger: 'blur' }
  ]
}

const filteredList = computed(() => {
  let result = priceGuideList.value

  if (statusFilter.value) {
    result = result.filter(item => item.status === statusFilter.value)
  }

  if (serviceTypeFilter.value) {
    result = result.filter(item => item.serviceType === serviceTypeFilter.value)
  }

  if (cityLevelFilter.value) {
    result = result.filter(item => item.cityLevel === cityLevelFilter.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(
      item =>
        item.serviceType?.toLowerCase().includes(query) ||
        item.cityLevel?.toLowerCase().includes(query)
    )
  }

  return result
})

const paginatedList = computed(() => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredList.value.slice(start, end)
})

const priceRangePercent = computed(() => (price: number, min: number, max: number) => {
  if (max === min) return 50
  return Math.min(100, Math.max(0, ((price - min) / (max - min)) * 100))
})

const handleSearch = () => {
  setPage(1)
  setTotal(filteredList.value.length)
}

const handleReset = () => {
  searchQuery.value = ''
  statusFilter.value = ''
  serviceTypeFilter.value = ''
  cityLevelFilter.value = ''
  loadPriceGuides()
}

const handleAdd = () => {
  editingPriceGuide.value = null
  priceGuideForm.value = {
    serviceType: '',
    cityLevel: '',
    minPrice: undefined,
    maxPrice: undefined,
    guidePrice: undefined,
    unit: '元/次',
    effectiveDate: '',
    status: 'active'
  }
  dialogVisible.value = true
}

const handleEdit = async (guide: PriceGuide) => {
  try {
    const res = await getPriceGuideDetail(guide.id)
    if (res.code === 200 && res.data) {
      editingPriceGuide.value = res.data
      priceGuideForm.value = {
        serviceType: res.data.serviceType,
        cityLevel: res.data.cityLevel,
        minPrice: res.data.minPrice,
        maxPrice: res.data.maxPrice,
        guidePrice: res.data.guidePrice,
        unit: res.data.unit,
        effectiveDate: res.data.effectiveDate,
        status: res.data.status
      }
      dialogVisible.value = true
    }
  } catch (error) {
    ElMessage.error('获取定价详情失败')
    console.error('Error getting price guide detail:', error)
  }
}

const handleDelete = async (guide: PriceGuide) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除定价指导 "${guide.serviceType} - ${guide.cityLevel}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const res = await deletePriceGuide(guide.id)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      loadPriceGuides()
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting price guide:', error)
    }
  }
}

const handleActivate = async (guide: PriceGuide) => {
  try {
    const res = await activatePriceGuide(guide.id)
    if (res.code === 200) {
      ElMessage.success('激活成功')
      loadPriceGuides()
    }
  } catch (error) {
    ElMessage.error('激活失败')
    console.error('Error activating price guide:', error)
  }
}

const handleDeactivate = async (guide: PriceGuide) => {
  try {
    const res = await deactivatePriceGuide(guide.id)
    if (res.code === 200) {
      ElMessage.success('停用成功')
      loadPriceGuides()
    }
  } catch (error) {
    ElMessage.error('停用失败')
    console.error('Error deactivating price guide:', error)
  }
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()

    if (priceGuideForm.value.minPrice! > priceGuideForm.value.maxPrice!) {
      ElMessage.error('最低价格不能高于最高价格')
      return
    }

    if (
      priceGuideForm.value.guidePrice! < priceGuideForm.value.minPrice! ||
      priceGuideForm.value.guidePrice! > priceGuideForm.value.maxPrice!
    ) {
      ElMessage.error('指导价格必须在最低价格和最高价格之间')
      return
    }

    submitting.value = true
    let res

    if (editingPriceGuide.value) {
      res = await updatePriceGuide(editingPriceGuide.value.id, priceGuideForm.value)
    } else {
      res = await createPriceGuide(priceGuideForm.value)
    }

    if (res.code === 200) {
      ElMessage.success(editingPriceGuide.value ? '更新成功' : '创建成功')
      dialogVisible.value = false
      loadPriceGuides()
    }
  } catch (error: any) {
    if (error.message !== 'cancel') {
      ElMessage.error('操作失败')
      console.error('Error saving price guide:', error)
    }
  } finally {
    submitting.value = false
  }
}

const loadPriceGuides = async () => {
  loading.value = true
  try {
    const res = await getPriceGuides({
      status: statusFilter.value || undefined,
      serviceType: serviceTypeFilter.value || undefined,
      cityLevel: cityLevelFilter.value || undefined,
      page: page.value,
      pageSize: pageSize.value
    })
    if (res.code === 200 && res.data) {
      priceGuideList.value = res.data
      setTotal(res.data.length)
    }
  } catch (error) {
    ElMessage.error('加载定价指导列表失败')
    console.error('Error loading price guides:', error)
  } finally {
    loading.value = false
  }
}

const getStatusTagType = (status: string) => {
  return status === 'active' ? 'success' : 'info'
}

const getStatusText = (status: string) => {
  return status === 'active' ? '生效中' : '已停用'
}

const getCityLevelText = (level: string) => {
  const texts: Record<string, string> = {
    'tier1': '一线城市',
    'tier2': '二线城市',
    'tier3': '三线城市',
    'tier4': '四线城市'
  }
  return texts[level] || level
}

const getStatistics = computed(() => {
  const activeCount = priceGuideList.value.filter(item => item.status === 'active').length
  const totalCount = priceGuideList.value.length
  const avgGuidePrice = priceGuideList.value.reduce((sum, item) => sum + (item.guidePrice || 0), 0) / totalCount || 0
  
  return {
    totalCount,
    activeCount,
    inactiveCount: totalCount - activeCount,
    avgGuidePrice: avgGuidePrice.toFixed(2)
  }
})

onMounted(() => {
  loadPriceGuides()
})
</script>

<template>
  <div class="price-guide-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/pms/dashboard' }">PMS 首页</el-breadcrumb-item>
      <el-breadcrumb-item>服务项目管控</el-breadcrumb-item>
      <el-breadcrumb-item>定价指导管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
            <el-icon :size="30"><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">总定价数</div>
            <div class="stat-value">{{ getStatistics.totalCount }}</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
            <el-icon :size="30"><Switch /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">生效中</div>
            <div class="stat-value">{{ getStatistics.activeCount }}</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
            <el-icon :size="30"><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">已停用</div>
            <div class="stat-value">{{ getStatistics.inactiveCount }}</div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
            <el-icon :size="30"><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-title">平均指导价</div>
            <div class="stat-value">¥{{ getStatistics.avgGuidePrice }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入服务类型或城市级别"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item label="服务类型">
          <el-select v-model="serviceTypeFilter" placeholder="全部" clearable style="width: 150px">
            <el-option label="宠物美容" value="grooming" />
            <el-option label="宠物医疗" value="medical" />
            <el-option label="宠物训练" value="training" />
            <el-option label="宠物寄养" value="boarding" />
          </el-select>
        </el-form-item>

        <el-form-item label="城市级别">
          <el-select v-model="cityLevelFilter" placeholder="全部" clearable style="width: 150px">
            <el-option label="一线城市" value="tier1" />
            <el-option label="二线城市" value="tier2" />
            <el-option label="三线城市" value="tier3" />
            <el-option label="四线城市" value="tier4" />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="statusFilter" placeholder="全部" clearable style="width: 120px">
            <el-option label="生效中" value="active" />
            <el-option label="已停用" value="inactive" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
          <el-button type="success" @click="handleAdd">
            <el-icon><Plus /></el-icon> 创建定价
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="paginatedList"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="定价 ID" width="80" />
        <el-table-column prop="serviceType" label="服务类型" width="120">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.serviceType }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="cityLevel" label="城市级别" width="120">
          <template #default="{ row }">
            {{ getCityLevelText(row.cityLevel || '') }}
          </template>
        </el-table-column>
        
        <el-table-column label="价格区间" min-width="250">
          <template #default="{ row }">
            <div class="price-range">
              <span class="price-label">最低：¥{{ row.minPrice }}</span>
              <el-progress
                :percentage="priceRangePercent(row.guidePrice || 0, row.minPrice || 0, row.maxPrice || 1)"
                :color="row.status === 'active' ? '#67C23A' : '#909399'"
                :stroke-width="8"
                :show-text="false"
                style="flex: 1; margin: 0 10px;"
              />
              <span class="price-label">最高：¥{{ row.maxPrice }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="guidePrice" label="指导价" width="100">
          <template #default="{ row }">
            <span class="guide-price">¥{{ row.guidePrice }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="unit" label="单位" width="80" />

        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="effectiveDate" label="生效日期" width="120" />

        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleEdit(row)"
            >
              查看
            </el-button>
            <el-button
              v-if="row.status === 'active'"
              type="warning"
              size="small"
              @click="handleDeactivate(row)"
            >
              停用
            </el-button>
            <el-button
              v-else
              type="success"
              size="small"
              @click="handleActivate(row)"
            >
              激活
            </el-button>
            <el-button
              type="danger"
              size="small"
              :icon="Delete"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="setPage"
          @size-change="setPageSize"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="formRef?.resetFields()"
    >
      <el-form
        ref="formRef"
        :model="priceGuideForm"
        :rules="formRules"
        label-width="120px"
      >
        <el-form-item label="服务类型" prop="serviceType">
          <el-select v-model="priceGuideForm.serviceType" placeholder="请选择服务类型" style="width: 100%">
            <el-option label="宠物美容" value="grooming" />
            <el-option label="宠物医疗" value="medical" />
            <el-option label="宠物训练" value="training" />
            <el-option label="宠物寄养" value="boarding" />
          </el-select>
        </el-form-item>

        <el-form-item label="城市级别" prop="cityLevel">
          <el-select v-model="priceGuideForm.cityLevel" placeholder="请选择城市级别" style="width: 100%">
            <el-option label="一线城市" value="tier1" />
            <el-option label="二线城市" value="tier2" />
            <el-option label="三线城市" value="tier3" />
            <el-option label="四线城市" value="tier4" />
          </el-select>
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最低价格" prop="minPrice">
              <el-input-number
                v-model="priceGuideForm.minPrice"
                :min="0"
                :precision="2"
                :step="1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="最高价格" prop="maxPrice">
              <el-input-number
                v-model="priceGuideForm.maxPrice"
                :min="0"
                :precision="2"
                :step="1"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="指导价格" prop="guidePrice">
          <el-input-number
            v-model="priceGuideForm.guidePrice"
            :min="0"
            :precision="2"
            :step="1"
            style="width: 100%"
          />
          <div class="form-tip">指导价格应在最低价格和最高价格之间</div>
        </el-form-item>

        <el-form-item label="计价单位">
          <el-input
            v-model="priceGuideForm.unit"
            placeholder="请输入计价单位"
            style="width: 200px"
          />
          <span class="unit-example">示例：元/次、元/小时、元/kg</span>
        </el-form-item>

        <el-form-item label="生效日期">
          <el-date-picker
            v-model="priceGuideForm.effectiveDate"
            type="date"
            placeholder="选择生效日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="状态">
          <el-radio-group v-model="priceGuideForm.status">
            <el-radio label="active">生效中</el-radio>
            <el-radio label="inactive">已停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="submitting"
          @click="handleSubmit"
        >
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.price-guide-management {
  padding: 20px;

  .el-breadcrumb {
    margin-bottom: 20px;
  }

  .stats-row {
    margin-bottom: 20px;

    .stat-card {
      display: flex;
      align-items: center;
      padding: 20px;
      border-radius: 8px;

      .stat-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        margin-right: 15px;
        color: white;
      }

      .stat-content {
        .stat-title {
          font-size: 14px;
          color: #909399;
          margin-bottom: 5px;
        }

        .stat-value {
          font-size: 24px;
          font-weight: bold;
          color: #303133;
        }
      }
    }
  }

  .search-card {
    margin-top: 20px;

    .search-form {
      margin-bottom: 0;
    }
  }

  .table-card {
    margin-top: 20px;

    .price-range {
      display: flex;
      align-items: center;
      gap: 10px;

      .price-label {
        font-size: 13px;
        color: #606266;
        white-space: nowrap;
      }

      .guide-price {
        font-weight: bold;
        color: #f56c6c;
        font-size: 15px;
      }
    }

    .pagination-wrapper {
      margin-top: 20px;
      display: flex;
      justify-content: flex-end;
    }
  }

  .form-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 5px;
  }

  .unit-example {
    font-size: 12px;
    color: #909399;
    margin-left: 10px;
  }
}
</style>
