<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  ElTable,
  ElTableColumn,
  ElButton,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption,
  ElMessage,
  ElMessageBox,
  ElPagination,
  ElCard,
  ElTag,
  ElEmpty,
  ElDatePicker,
  ElTabs,
  ElTabPane,
  ElRadioGroup,
  ElRadio,
  ElInputNumber
} from 'element-plus'
import { Plus, Edit, Delete, Search, Refresh, VideoPlay, VideoPause } from '@element-plus/icons-vue'
import {
  getFullReductions,
  createFullReduction,
  updateFullReduction,
  deleteFullReduction,
  startFullReduction,
  endFullReduction,
  type FullReductionPromotion
} from '@/api/promotion'
import { usePagination } from '@/composables/usePagination'
import { useRouter } from 'vue-router'

const router = useRouter()

const activeTab = ref('full-reduction')
const fullReductionList = ref<FullReductionPromotion[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)

const searchForm = ref({
  keyword: '',
  status: ''
})

const { page, pageSize, total, setTotal, setPage, setPageSize, reset: resetPagination } = usePagination(1, 10)

const formRef = ref()
const formModel = ref<Partial<FullReductionPromotion>>({
  activityName: '',
  activityType: 1,
  thresholdAmount: undefined,
  thresholdQuantity: undefined,
  reductionAmount: 0,
  maxDiscountAmount: undefined,
  applicableScope: 1,
  totalLimit: undefined,
  perUserLimit: 1,
  startTime: '',
  endTime: '',
  status: 0,
  description: ''
})

const formRules = {
  activityName: [{ required: true, message: '请输入活动名称', trigger: 'blur' }],
  activityType: [{ required: true, message: '请选择活动类型', trigger: 'change' }],
  reductionAmount: [{ required: true, message: '请输入减免金额', trigger: 'blur' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
}

const fetchFullReductions = async () => {
  loading.value = true
  try {
    const res = await getFullReductions({
      page: page.value,
      pageSize: pageSize.value,
      keyword: searchForm.value.keyword || undefined,
      status: searchForm.value.status ? Number(searchForm.value.status) : undefined
    })
    fullReductionList.value = res.data || []
    setTotal(res.total || 0)
  } catch (error) {
    console.error('获取满减活动列表失败:', error)
    ElMessage.error('获取满减活动列表失败，请稍后重试')
    fullReductionList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  setPage(1)
  fetchFullReductions()
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    status: ''
  }
  resetPagination()
  fetchFullReductions()
}

const handlePageChange = (newPage: number) => {
  setPage(newPage)
  fetchFullReductions()
}

const handleSizeChange = (newSize: number) => {
  setPageSize(newSize)
}

const handleAdd = () => {
  isEdit.value = false
  formModel.value = {
    activityName: '',
    activityType: 1,
    thresholdAmount: undefined,
    thresholdQuantity: undefined,
    reductionAmount: 0,
    maxDiscountAmount: undefined,
    applicableScope: 1,
    totalLimit: undefined,
    perUserLimit: 1,
    startTime: '',
    endTime: '',
    status: 0,
    description: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: FullReductionPromotion) => {
  isEdit.value = true
  formModel.value = { ...row }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    if (isEdit.value && formModel.value.id) {
      await updateFullReduction(formModel.value.id, formModel.value)
      ElMessage.success('更新成功')
    } else {
      await createFullReduction(formModel.value)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchFullReductions()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('提交失败:', error)
      ElMessage.error(error.message || '操作失败，请稍后重试')
    }
  }
}

const handleDelete = async (row: FullReductionPromotion) => {
  try {
    await ElMessageBox.confirm(`确定要删除活动"${row.activityName}"吗？`, '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteFullReduction(row.id)
    ElMessage.success('删除成功')
    fetchFullReductions()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败，请稍后重试')
    }
  }
}

const handleStart = async (row: FullReductionPromotion) => {
  try {
    await ElMessageBox.confirm(`确定要启动活动"${row.activityName}"吗？`, '启动确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await startFullReduction(row.id)
    ElMessage.success('活动已启动')
    fetchFullReductions()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('启动失败:', error)
      ElMessage.error('启动失败，请稍后重试')
    }
  }
}

const handleEnd = async (row: FullReductionPromotion) => {
  try {
    await ElMessageBox.confirm(`确定要结束活动"${row.activityName}"吗？`, '结束确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await endFullReduction(row.id)
    ElMessage.success('活动已结束')
    fetchFullReductions()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('结束失败:', error)
      ElMessage.error('结束失败，请稍后重试')
    }
  }
}

const getStatusType = (status: number) => {
  const statusMap: Record<number, any> = {
    0: 'info',
    1: 'success',
    2: 'warning',
    3: 'danger'
  }
  return statusMap[status] || 'info'
}

const getStatusText = (status: number) => {
  const textMap: Record<number, string> = {
    0: '未开始',
    1: '进行中',
    2: '已结束',
    3: '已停用'
  }
  return textMap[status] || '未知'
}

const getActivityTypeText = (type: number) => {
  const typeMap: Record<number, string> = {
    1: '满金额减',
    2: '满件数减'
  }
  return typeMap[type] || '未知'
}

const formatDate = (date: string | undefined) => {
  if (!date) return '-'
  return date.split('T')[0] + ' ' + (date.split('T')[1] || '').split('.')[0]
}

const formatCurrency = (value: number | undefined) => {
  if (value === undefined) return '-'
  return `¥${value.toFixed(2)}`
}

onMounted(() => {
  fetchFullReductions()
})
</script>

<template>
  <div class="promotions-page">
    <el-card shadow="hover" class="title-card">
      <template #header>
        <div class="card-header">
          <span class="page-title">促销活动管理</span>
        </div>
      </template>
    </el-card>

    <el-card shadow="hover" class="tabs-card">
      <el-tabs v-model="activeTab" type="border-card">
        <el-tab-pane label="满减活动" name="full-reduction">
          <div class="search-bar">
            <el-form :model="searchForm" inline>
              <el-form-item label="活动名称">
                <el-input
                  v-model="searchForm.keyword"
                  placeholder="请输入活动名称"
                  clearable
                  style="width: 180px"
                />
              </el-form-item>
              <el-form-item label="状态">
                <el-select
                  v-model="searchForm.status"
                  placeholder="请选择状态"
                  clearable
                  style="width: 120px"
                >
                  <el-option label="全部" value="" />
                  <el-option label="未开始" value="0" />
                  <el-option label="进行中" value="1" />
                  <el-option label="已结束" value="2" />
                  <el-option label="已停用" value="3" />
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

          <div class="table-toolbar">
            <el-button type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>
              创建满减活动
            </el-button>
          </div>

          <el-table
            :data="fullReductionList"
            v-loading="loading"
            style="width: 100%"
          >
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="activityName" label="活动名称" min-width="180" show-overflow-tooltip />
            <el-table-column label="活动类型" width="100">
              <template #default="{ row }">
                <el-tag size="small">{{ getActivityTypeText(row.activityType) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="优惠规则" min-width="200">
              <template #default="{ row }">
                <div v-if="row.activityType === 1">
                  满{{ formatCurrency(row.thresholdAmount) }}减{{ formatCurrency(row.reductionAmount) }}
                </div>
                <div v-else>
                  满{{ row.thresholdQuantity }}件减{{ formatCurrency(row.reductionAmount) }}
                </div>
                <div v-if="row.maxDiscountAmount" class="text-secondary" style="font-size: 12px">
                  最高优惠{{ formatCurrency(row.maxDiscountAmount) }}
                </div>
              </template>
            </el-table-column>
            <el-table-column label="使用时间" width="220">
              <template #default="{ row }">
                <div>{{ formatDate(row.startTime) }}</div>
                <div class="text-secondary" style="font-size: 12px">至 {{ formatDate(row.endTime) }}</div>
              </template>
            </el-table-column>
            <el-table-column label="限次" width="100">
              <template #default="{ row }">
                <div>总限：{{ row.totalLimit || '∞' }}</div>
                <div class="text-secondary" style="font-size: 12px">人限：{{ row.perUserLimit }}</div>
              </template>
            </el-table-column>
            <el-table-column label="已使用" width="80">
              <template #default="{ row }">
                {{ row.usedCount }}
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)" size="small">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="280" fixed="right">
              <template #default="{ row }">
                <el-button
                  v-if="row.status === 0"
                  type="success"
                  size="small"
                  :icon="VideoPlay"
                  @click="handleStart(row)"
                >
                  开始
                </el-button>
                <el-button
                  v-if="row.status === 1"
                  type="warning"
                  size="small"
                  :icon="VideoPause"
                  @click="handleEnd(row)"
                >
                  结束
                </el-button>
                <el-button type="primary" size="small" @click="handleEdit(row)">
                  <el-icon><Edit /></el-icon>
                  编辑
                </el-button>
                <el-button type="danger" size="small" @click="handleDelete(row)">
                  <el-icon><Delete /></el-icon>
                  删除
                </el-button>
              </template>
            </el-table-column>
            <template #empty>
              <el-empty description="暂无满减活动数据" />
            </template>
          </el-table>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="page"
              v-model:page-size="pageSize"
              :page-sizes="[10, 20, 50]"
              :total="total"
              layout="total, sizes, prev, pager, next, jumper"
              @current-change="handlePageChange"
              @size-change="handleSizeChange"
            />
          </div>
        </el-tab-pane>

        <el-tab-pane label="折扣活动" name="discount">
          <el-empty description="折扣活动功能开发中" />
        </el-tab-pane>

        <el-tab-pane label="秒杀活动" name="flash-sale">
          <el-empty description="秒杀活动功能开发中" />
        </el-tab-pane>

        <el-tab-pane label="拼团活动" name="group-buying">
          <el-empty description="拼团活动功能开发中" />
        </el-tab-pane>

        <el-tab-pane label="叠加规则" name="stack-rule">
          <el-empty description="活动叠加规则功能开发中" />
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑满减活动' : '创建满减活动'"
      width="700px"
    >
      <el-form
        ref="formRef"
        :model="formModel"
        :rules="formRules"
        label-width="120px"
      >
        <el-form-item label="活动名称" prop="activityName">
          <el-input v-model="formModel.activityName" placeholder="请输入活动名称" />
        </el-form-item>

        <el-form-item label="活动类型" prop="activityType">
          <el-radio-group v-model="formModel.activityType">
            <el-radio :label="1">满金额减</el-radio>
            <el-radio :label="2">满件数减</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item
          v-if="formModel.activityType === 1"
          label="满金额阈值"
          prop="thresholdAmount"
        >
          <el-input-number
            v-model="formModel.thresholdAmount"
            :min="0"
            :precision="2"
            :step="1"
            style="width: 100%"
            placeholder="满多少金额"
          />
        </el-form-item>

        <el-form-item
          v-else
          label="满件数阈值"
          prop="thresholdQuantity"
        >
          <el-input-number
            v-model="formModel.thresholdQuantity"
            :min="1"
            style="width: 100%"
            placeholder="满多少件"
          />
        </el-form-item>

        <el-form-item label="减免金额" prop="reductionAmount">
          <el-input-number
            v-model="formModel.reductionAmount"
            :min="0"
            :precision="2"
            :step="0.1"
            style="width: 100%"
            placeholder="减免金额"
          />
        </el-form-item>

        <el-form-item label="最高优惠" prop="maxDiscountAmount">
          <el-input-number
            v-model="formModel.maxDiscountAmount"
            :min="0"
            :precision="2"
            :step="0.1"
            style="width: 100%"
            placeholder="可选，限制最大优惠金额"
          />
        </el-form-item>

        <el-form-item label="适用范围" prop="applicableScope">
          <el-select v-model="formModel.applicableScope" style="width: 100%">
            <el-option label="全店通用" :value="1" />
            <el-option label="指定商品" :value="2" />
            <el-option label="指定分类" :value="3" />
          </el-select>
        </el-form-item>

        <el-form-item label="活动总限次" prop="totalLimit">
          <el-input-number
            v-model="formModel.totalLimit"
            :min="0"
            style="width: 100%"
            placeholder="可选，不限制留空"
          />
        </el-form-item>

        <el-form-item label="每人限享" prop="perUserLimit">
          <el-input-number
            v-model="formModel.perUserLimit"
            :min="0"
            style="width: 100%"
            placeholder="每人最多享受次数，0 为不限制"
          />
        </el-form-item>

        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker
            v-model="formModel.startTime"
            type="datetime"
            placeholder="选择开始时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="formModel.endTime"
            type="datetime"
            placeholder="选择结束时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item label="活动说明" prop="description">
          <el-input
            v-model="formModel.description"
            type="textarea"
            :rows="3"
            placeholder="请输入活动说明"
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
.promotions-page {
  padding: 0;
}

.title-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.tabs-card {
  border-radius: 12px;
}

.search-bar {
  margin-bottom: 16px;
}

.table-toolbar {
  margin-bottom: 16px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.text-secondary {
  color: #909399;
}
</style>
