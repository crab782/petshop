<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Refresh,
  Plus,
  Edit,
  Delete,
  Search,
  Calendar,
  Clock,
  Check,
  Close,
  User,
  OfficeBuilding,
  Tools,
  Monitor
} from '@element-plus/icons-vue'
import type { EChartsOption } from 'echarts'
import VChart from 'vue-echarts'
import type {
  ResourceSchedule,
  ResourceScheduleRequest,
  ResourceScheduleUpdateRequest
} from '@/api/pms/appointment-control'
import {
  getResourceSchedules,
  getResourceScheduleDetail,
  createResourceSchedule,
  updateResourceSchedule,
  deleteResourceSchedule,
  getResourceUsageStatistics,
  checkResourceConflict,
  getResourceAvailability
} from '@/api/pms/appointment-control'

// 资源列表
const resourceList = ref<ResourceSchedule[]>([])

// 资源统计
const usageStatistics = reactive({
  totalSchedules: 0,
  availableSchedules: 0,
  bookedSchedules: 0,
  unavailableSchedules: 0,
  usageRate: 0,
  byResourceType: [] as Array<{
    resourceType: string
    total: number
    booked: number
    usageRate: number
  }>
})

// 查询参数
const queryParams = reactive({
  merchantId: undefined as number | undefined,
  resourceType: '',
  resourceId: undefined as number | undefined,
  startDate: '',
  endDate: '',
  status: '',
  page: 1,
  pageSize: 20
})

// 加载状态
const loading = ref(false)

// 分页
const pagination = reactive({
  total: 0,
  page: 1,
  pageSize: 20
})

// 日历视图
const calendarView = ref<'day' | 'week' | 'month'>('week')
const currentDate = ref(new Date())

// 对话框
const dialogVisible = ref(false)
const dialogTitle = computed(() => editingId.value ? '编辑排班' : '创建排班')
const editingId = ref<number | undefined>()

// 表单数据
const form = reactive({
  merchantId: 1,
  resourceType: 'staff' as 'staff' | 'vet' | 'room' | 'equipment',
  resourceName: '',
  resourceId: 1,
  scheduleDate: new Date().toISOString().split('T')[0],
  startTime: '09:00',
  endTime: '18:00',
  status: 'available' as 'available' | 'booked' | 'unavailable'
})

// 表单验证规则
const formRules = {
  merchantId: [{ required: true, message: '请选择商家', trigger: 'change' }],
  resourceType: [{ required: true, message: '请选择资源类型', trigger: 'change' }],
  resourceId: [{ required: true, message: '请选择资源', trigger: 'change' }],
  scheduleDate: [{ required: true, message: '请选择日期', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
}

// 表单引用
const formRef = ref()

// 资源类型选项
const resourceTypeOptions = [
  { label: '技师', value: 'staff', icon: User },
  { label: '兽医', value: 'vet', icon: User },
  { label: '房间', value: 'room', icon: OfficeBuilding },
  { label: '设备', value: 'equipment', icon: Tools }
]

// 资源状态选项
const statusOptions = [
  { label: '可用', value: 'available', color: '#67C23A' },
  { label: '已预订', value: 'booked', color: '#409EFF' },
  { label: '不可用', value: 'unavailable', color: '#F56C6C' }
]

// 资源使用率图表
const usageChartData = ref<EChartsOption>({
  title: {
    text: '资源使用率分析',
    left: 'center'
  },
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b}: {c} ({d}%)'
  },
  legend: {
    orient: 'vertical',
    left: 'left',
    top: 'middle'
  },
  series: [
    {
      name: '资源状态',
      type: 'pie',
      radius: '60%',
      data: [
        { value: 0, name: '可用', itemStyle: { color: '#67C23A' } },
        { value: 0, name: '已预订', itemStyle: { color: '#409EFF' } },
        { value: 0, name: '不可用', itemStyle: { color: '#F56C6C' } }
      ] as Array<{ value: number; name: string; itemStyle: { color: string } }>,
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }
  ]
})

// 资源类型使用率图表
const resourceTypeChartData = ref<EChartsOption>({
  title: {
    text: '各类资源使用率',
    left: 'center'
  },
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  legend: {
    data: ['使用率', '预订率'],
    top: '10%'
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    top: '20%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: [] as string[]
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      formatter: '{value}%'
    }
  },
  series: [
    {
      name: '使用率',
      type: 'bar',
      data: [] as number[],
      itemStyle: {
        color: '#409EFF'
      },
      label: {
        show: true,
        formatter: '{c}%'
      }
    },
    {
      name: '预订率',
      type: 'bar',
      data: [] as number[],
      itemStyle: {
        color: '#67C23A'
      },
      label: {
        show: true,
        formatter: '{c}%'
      }
    }
  ]
})

// 状态标签类型
const getStatusType = (status: string) => {
  const typeMap: Record<string, 'success' | 'primary' | 'danger'> = {
    available: 'success',
    booked: 'primary',
    unavailable: 'danger'
  }
  return typeMap[status] || 'info'
}

// 资源类型标签
const getResourceTypeLabel = (type: string) => {
  const option = resourceTypeOptions.find(opt => opt.value === type)
  return option?.label || type
}

// 加载资源列表
const loadResourceList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: queryParams.page,
      pageSize: queryParams.pageSize
    }
    
    if (queryParams.resourceType) params.resourceType = queryParams.resourceType
    if (queryParams.resourceId) params.resourceId = queryParams.resourceId
    if (queryParams.startDate) params.startDate = queryParams.startDate
    if (queryParams.endDate) params.endDate = queryParams.endDate
    if (queryParams.status) params.status = queryParams.status

    const res = await getResourceSchedules(params)
    if (res.code === 200 && res.data) {
      resourceList.value = res.data
      pagination.total = res.data.length
    }
  } catch (error) {
    ElMessage.error('加载资源列表失败')
    console.error('加载资源列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 加载统计数据
const loadUsageStatistics = async () => {
  try {
    const params: any = {}
    if (queryParams.startDate) params.startDate = queryParams.startDate
    if (queryParams.endDate) params.endDate = queryParams.endDate
    if (queryParams.resourceType) params.resourceType = queryParams.resourceType

    const res = await getResourceUsageStatistics(params)
    if (res.code === 200 && res.data) {
      usageStatistics.totalSchedules = res.data.totalSchedules
      usageStatistics.availableSchedules = res.data.availableSchedules
      usageStatistics.bookedSchedules = res.data.bookedSchedules
      usageStatistics.unavailableSchedules = res.data.unavailableSchedules
      usageStatistics.usageRate = res.data.usageRate
      usageStatistics.byResourceType = res.data.byResourceType

      // 更新饼图
      usageChartData.value.series![0].data = [
        { value: res.data.availableSchedules, name: '可用', itemStyle: { color: '#67C23A' } },
        { value: res.data.bookedSchedules, name: '已预订', itemStyle: { color: '#409EFF' } },
        { value: res.data.unavailableSchedules, name: '不可用', itemStyle: { color: '#F56C6C' } }
      ]

      // 更新柱状图
      if (res.data.byResourceType) {
        resourceTypeChartData.value.xAxis!.data = res.data.byResourceType.map(item => {
          const typeOption = resourceTypeOptions.find(opt => opt.value === item.resourceType)
          return typeOption?.label || item.resourceType
        })
        resourceTypeChartData.value.series![0].data = res.data.byResourceType.map(item => 
          parseFloat(item.usageRate.toFixed(2))
        )
        resourceTypeChartData.value.series![1].data = res.data.byResourceType.map(item => 
          parseFloat(((item.booked / item.total) * 100).toFixed(2))
        )
      }
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

// 打开创建对话框
const openCreateDialog = () => {
  editingId.value = undefined
  resetForm()
  dialogVisible.value = true
}

// 打开编辑对话框
const openEditDialog = async (schedule: ResourceSchedule) => {
  editingId.value = schedule.id
  try {
    const res = await getResourceScheduleDetail(schedule.id)
    if (res.code === 200 && res.data) {
      const data = res.data
      form.merchantId = data.merchantId
      form.resourceType = data.resourceType
      form.resourceName = data.resourceName || ''
      form.resourceId = data.resourceId
      form.scheduleDate = data.scheduleDate
      form.startTime = data.startTime
      form.endTime = data.endTime
      form.status = data.status
      dialogVisible.value = true
    }
  } catch (error) {
    ElMessage.error('加载排班详情失败')
    console.error('加载排班详情失败:', error)
  }
}

// 重置表单
const resetForm = () => {
  form.merchantId = 1
  form.resourceType = 'staff'
  form.resourceName = ''
  form.resourceId = 1
  form.scheduleDate = new Date().toISOString().split('T')[0]
  form.startTime = '09:00'
  form.endTime = '18:00'
  form.status = 'available'
  formRef.value?.clearValidate()
}

// 冲突检测
const checkConflict = async () => {
  try {
    const res = await checkResourceConflict(
      form.merchantId,
      form.resourceType,
      form.resourceId,
      form.scheduleDate,
      form.startTime,
      form.endTime
    )

    if (res.code === 200 && res.data) {
      if (res.data.hasConflict) {
        ElMessageBox.confirm(
          `检测到 ${res.data.conflicts.length} 个时间冲突，是否继续保存？`,
          '冲突提醒',
          {
            confirmButtonText: '继续',
            cancelButtonText: '取消',
            type: 'warning'
          }
        )
        return false
      }
    }
    return true
  } catch (error) {
    console.error('冲突检测失败:', error)
    return true
  }
}

// 提交表单
const submitForm = async () => {
  try {
    await formRef.value?.validate()

    // 冲突检测
    const hasConflict = await checkConflict()
    if (!hasConflict) return

    const data: ResourceScheduleRequest = {
      merchantId: form.merchantId,
      resourceType: form.resourceType,
      resourceId: form.resourceId,
      scheduleDate: form.scheduleDate,
      startTime: form.startTime,
      endTime: form.endTime,
      status: form.status
    }

    if (editingId.value) {
      const updateData: ResourceScheduleUpdateRequest = {
        status: form.status,
        startTime: form.startTime,
        endTime: form.endTime
      }
      await updateResourceSchedule(editingId.value, updateData)
      ElMessage.success('更新成功')
    } else {
      await createResourceSchedule(data)
      ElMessage.success('创建成功')
    }

    dialogVisible.value = false
    loadResourceList()
    loadUsageStatistics()
  } catch (error: any) {
    if (error !== false) {
      ElMessage.error('操作失败')
      console.error('操作失败:', error)
    }
  }
}

// 删除排班
const deleteSchedule = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这条排班记录吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await deleteResourceSchedule(id)
    ElMessage.success('删除成功')
    loadResourceList()
    loadUsageStatistics()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 搜索
const handleSearch = () => {
  queryParams.page = 1
  loadResourceList()
  loadUsageStatistics()
}

// 重置筛选
const resetFilter = () => {
  queryParams.resourceType = ''
  queryParams.resourceId = undefined
  queryParams.startDate = ''
  queryParams.endDate = ''
  queryParams.status = ''
  queryParams.page = 1
  loadResourceList()
  loadUsageStatistics()
}

// 刷新数据
const refreshData = () => {
  loadResourceList()
  loadUsageStatistics()
  ElMessage.success('数据已刷新')
}

// 分页变化
const handleSizeChange = (val: number) => {
  queryParams.pageSize = val
  loadResourceList()
}

const handleCurrentChange = (val: number) => {
  queryParams.page = val
  loadResourceList()
}

// 日历视图变化
const onCalendarViewChange = (view: 'day' | 'week' | 'month') => {
  calendarView.value = view
  loadResourceList()
}

// 查询资源可用性
const checkAvailability = async () => {
  if (!queryParams.merchantId || !queryParams.resourceType || !queryParams.startDate) {
    ElMessage.warning('请选择商家、资源类型和日期')
    return
  }

  try {
    const res = await getResourceAvailability(
      queryParams.merchantId!,
      queryParams.resourceType,
      queryParams.startDate
    )

    if (res.code === 200 && res.data) {
      resourceList.value = res.data
      ElMessage.success(`查询到 ${res.data.length} 个可用资源`)
    }
  } catch (error) {
    ElMessage.error('查询可用性失败')
    console.error('查询可用性失败:', error)
  }
}

onMounted(() => {
  loadResourceList()
  loadUsageStatistics()
})
</script>

<template>
  <div class="appointment-resource">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h2>
          <el-icon :size="24"><Calendar /></el-icon>
          资源统筹
        </h2>
        <p>PMS 系统 - 资源排班管理与使用率分析</p>
      </div>
      <div class="header-right">
        <el-button
          type="primary"
          :icon="Refresh"
          @click="refreshData"
          :loading="loading"
        >
          刷新
        </el-button>
        <el-button
          type="success"
          :icon="Plus"
          @click="openCreateDialog"
        >
          创建排班
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card total-card">
          <div class="stat-title">总排班数</div>
          <div class="stat-value">{{ usageStatistics.totalSchedules }}</div>
          <div class="stat-detail">所有资源</div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card available-card">
          <div class="stat-title">可用资源</div>
          <div class="stat-value">{{ usageStatistics.availableSchedules }}</div>
          <div class="stat-detail">
            占比：{{ usageStatistics.totalSchedules > 0 ? ((usageStatistics.availableSchedules / usageStatistics.totalSchedules) * 100).toFixed(1) : 0 }}%
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card booked-card">
          <div class="stat-title">已预订</div>
          <div class="stat-value">{{ usageStatistics.bookedSchedules }}</div>
          <div class="stat-detail">
            占比：{{ usageStatistics.totalSchedules > 0 ? ((usageStatistics.bookedSchedules / usageStatistics.totalSchedules) * 100).toFixed(1) : 0 }}%
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card shadow="hover" class="stat-card usage-card">
          <div class="stat-title">使用率</div>
          <div class="stat-value">{{ usageStatistics.usageRate.toFixed(1) }}%</div>
          <div class="stat-detail">
            平均资源利用率
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选区域 -->
    <el-card shadow="always" class="filter-card">
      <el-form :inline="true" :model="queryParams">
        <el-form-item label="资源类型">
          <el-select
            v-model="queryParams.resourceType"
            placeholder="全部"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="option in resourceTypeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select
            v-model="queryParams.status"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="日期范围">
          <el-date-picker
            v-model="queryParams.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
        </el-form-item>

        <el-form-item label="至">
          <el-date-picker
            v-model="queryParams.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 150px"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">
            搜索
          </el-button>
        </el-form-item>

        <el-form-item>
          <el-button :icon="Refresh" @click="resetFilter">
            重置
          </el-button>
        </el-form-item>

        <el-form-item>
          <el-button type="info" @click="checkAvailability">
            查询可用性
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="charts-row">
      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <el-icon><Monitor /></el-icon>
              <span>资源状态分布</span>
            </div>
          </template>
          <v-chart
            :option="usageChartData"
            autoresize
            style="height: 300px"
          />
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <el-icon><Tools /></el-icon>
              <span>各类资源使用率</span>
            </div>
          </template>
          <v-chart
            :option="resourceTypeChartData"
            autoresize
            style="height: 300px"
          />
        </el-card>
      </el-col>
    </el-row>

    <!-- 资源列表表格 -->
    <el-card shadow="always" class="table-card">
      <div class="table-header">
        <div class="view-switcher">
          <el-button-group>
            <el-button
              :type="calendarView === 'day' ? 'primary' : ''"
              @click="onCalendarViewChange('day')"
            >
              日视图
            </el-button>
            <el-button
              :type="calendarView === 'week' ? 'primary' : ''"
              @click="onCalendarViewChange('week')"
            >
              周视图
            </el-button>
            <el-button
              :type="calendarView === 'month' ? 'primary' : ''"
              @click="onCalendarViewChange('month')"
            >
              月视图
            </el-button>
          </el-button-group>
        </div>
      </div>

      <el-table
        :data="resourceList"
        :loading="loading"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column prop="id" label="排班 ID" width="80" />
        
        <el-table-column prop="merchantName" label="商家" width="150" />
        
        <el-table-column prop="resourceType" label="资源类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.resourceType)">
              {{ getResourceTypeLabel(row.resourceType) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="resourceName" label="资源名称" width="150" />
        
        <el-table-column prop="scheduleDate" label="排班日期" width="120">
          <template #default="{ row }">
            {{ new Date(row.scheduleDate).toLocaleDateString('zh-CN') }}
          </template>
        </el-table-column>

        <el-table-column prop="startTime" label="开始时间" width="100">
          <template #default="{ row }">
            <el-icon><Clock /></el-icon>
            {{ row.startTime }}
          </template>
        </el-table-column>

        <el-table-column prop="endTime" label="结束时间" width="100">
          <template #default="{ row }">
            <el-icon><Clock /></el-icon>
            {{ row.endTime }}
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ statusOptions.find(s => s.value === row.status)?.label || row.status }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              :icon="Edit"
              @click="openEditDialog(row)"
            >
              编辑
            </el-button>
            <el-button
              link
              type="danger"
              :icon="Delete"
              @click="deleteSchedule(row.id)"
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
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <!-- 创建/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="商家 ID" prop="merchantId">
          <el-input-number
            v-model="form.merchantId"
            :min="1"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="资源类型" prop="resourceType">
          <el-radio-group v-model="form.resourceType">
            <el-radio
              v-for="option in resourceTypeOptions"
              :key="option.value"
              :label="option.value"
            >
              {{ option.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="资源 ID" prop="resourceId">
          <el-input-number
            v-model="form.resourceId"
            :min="1"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="资源名称">
          <el-input
            v-model="form.resourceName"
            placeholder="选填"
          />
        </el-form-item>

        <el-form-item label="排班日期" prop="scheduleDate">
          <el-date-picker
            v-model="form.scheduleDate"
            type="date"
            placeholder="选择日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="时间范围" prop="startTime">
          <el-time-picker
            v-model="form.startTime"
            placeholder="开始时间"
            format="HH:mm"
            value-format="HH:mm"
            style="width: 45%"
          />
          <span style="margin: 0 10px">至</span>
          <el-time-picker
            v-model="form.endTime"
            placeholder="结束时间"
            format="HH:mm"
            value-format="HH:mm"
            style="width: 45%"
          />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.value"
            >
              <el-tag :type="getStatusType(option.value)" size="small">
                {{ option.label }}
              </el-tag>
            </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.appointment-resource {
  padding: 20px;

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .header-left {
      h2 {
        margin: 0 0 5px 0;
        font-size: 24px;
        color: #303133;
        display: flex;
        align-items: center;
        gap: 10px;
      }

      p {
        margin: 0;
        color: #909399;
        font-size: 14px;
      }
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 10px;
    }
  }

  .stats-row {
    margin-bottom: 20px;

    .stat-card {
      padding: 20px;
      border-radius: 8px;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-5px);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      }

      .stat-title {
        font-size: 14px;
        color: #909399;
        margin-bottom: 10px;
      }

      .stat-value {
        font-size: 32px;
        font-weight: bold;
        color: #303133;
        margin-bottom: 8px;
      }

      .stat-detail {
        font-size: 12px;
        color: #909399;
      }
    }

    .total-card {
      background: linear-gradient(135deg, #f0f9ff 0%, #e6f4f1 100%);
    }

    .available-card {
      background: linear-gradient(135deg, #f0f9ff 0%, #e8f5e9 100%);
    }

    .booked-card {
      background: linear-gradient(135deg, #f0f9ff 0%, #e3f2fd 100%);
    }

    .usage-card {
      background: linear-gradient(135deg, #f0f9ff 0%, #fff3e0 100%);
    }
  }

  .filter-card {
    margin-bottom: 20px;
  }

  .charts-row {
    margin-bottom: 20px;

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: bold;
      font-size: 16px;
    }
  }

  .table-card {
    .table-header {
      margin-bottom: 15px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .el-pagination {
      display: flex;
    }
  }
}
</style>
