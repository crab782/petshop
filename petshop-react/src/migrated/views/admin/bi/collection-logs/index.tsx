// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/collection-logs/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef , onUnmounted } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElCompat, ElDatePicker, ElDescriptions, ElDescriptionsItem, ElDialog, ElForm, ElFormItem, ElIcon, ElInput, ElOption, ElPagination, ElRow, ElSelect, ElStatistic, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Download, FileText, RefreshCw } from '@/migration/compat/icons'
import type { CollectionRecord } from '@/api/bi/collection'
import { getCollectionRecords, getCollectionStatistics, exportCollectionRecords } from '@/api/bi/collection'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import './index.migrated.css'
import { ElMessage } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const recordList = ref<CollectionRecord[]>([])
const detailVisible = ref(false)
const currentRecord = ref<Partial<CollectionRecord>>({})

const searchForm = reactive({
  taskId: '',
  dataSourceId: '',
  status: '',
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const statistics = ref({
  totalTasks: 0,
  completedTasks: 0,
  failedTasks: 0,
  totalRecordsCollected: 0,
  avgDuration: 0,
  successRate: 0,
  byDataSource: [] as any[],
  byDay: [] as any[]
})

const chartRef = ref<HTMLElement>()
let chartInstance: echarts.ECharts | null = null

const loadRecords = async () => {
  loading.value = true
  try {
    const res = await getCollectionRecords({
      taskId: searchForm.taskId ? Number(searchForm.taskId) : undefined,
      dataSourceId: searchForm.dataSourceId ? Number(searchForm.dataSourceId) : undefined,
      status: searchForm.status as any || undefined,
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    recordList.value = res.list || []
    pagination.total = res.total || 0
  } catch (error) {
    ElMessage.error('加载采集记录失败')
  } finally {
    loading.value = false
  }
}

const loadStatistics = async () => {
  try {
    const res = await getCollectionStatistics({
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined
    })
    statistics.value = res
    renderChart()
  } catch (error) {
    ElMessage.error('加载统计数据失败')
  }
}

const renderChart = () => {
  if (!chartRef.value) return
  
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value)
  }

  const option: EChartsOption = {
    title: {
      text: '采集趋势统计',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['采集任务数', '采集记录数', '成功率 (%)'],
      top: '30px'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: statistics.value.byDay?.map(item => item.date) || []
    },
    yAxis: [
      {
        type: 'value',
        name: '数量',
        position: 'left'
      },
      {
        type: 'value',
        name: '成功率 (%)',
        position: 'right',
        max: 100
      }
    ],
    series: [
      {
        name: '采集任务数',
        type: 'bar',
        data: statistics.value.byDay?.map(item => item.tasksCount) || [],
        itemStyle: {
          color: '#409EFF'
        }
      },
      {
        name: '采集记录数',
        type: 'bar',
        data: statistics.value.byDay?.map(item => item.recordsCollected) || [],
        itemStyle: {
          color: '#67C23A'
        }
      },
      {
        name: '成功率 (%)',
        type: 'line',
        yAxisIndex: 1,
        data: statistics.value.byDay?.map(item => item.successRate) || [],
        itemStyle: {
          color: '#E6A23C'
        },
        smooth: true
      }
    ]
  }

  chartInstance.setOption(option)
}

const handleExport = async () => {
  try {
    const res = await exportCollectionRecords({
      taskId: searchForm.taskId ? Number(searchForm.taskId) : undefined,
      dataSourceId: searchForm.dataSourceId ? Number(searchForm.dataSourceId) : undefined,
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined,
      format: 'excel'
    })
    
    if (res.downloadUrl) {
      const link = document.createElement('a')
      link.href = res.downloadUrl
      link.download = res.fileName
      link.click()
      ElMessage.success('导出成功')
    }
  } catch (error) {
    ElMessage.error('导出失败')
  }
}

const handleViewDetail = (row: CollectionRecord) => {
  currentRecord.value = row
  detailVisible.value = true
}

const getStatusTagType = (status: string) => {
  const types: Record<string, any> = {
    success: 'success',
    partial: 'warning',
    failed: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    success: '成功',
    partial: '部分成功',
    failed: '失败'
  }
  return texts[status] || status
}

const handleReset = () => {
  Object.assign(searchForm, {
    taskId: '',
    dataSourceId: '',
    status: '',
    startDate: '',
    endDate: ''
  })
  pagination.page = 1
  loadRecords()
  loadStatistics()
}

onMounted(() => {
  loadRecords()
  loadStatistics()
    const __compatWindowListener1 = () => {
      chartInstance?.resize()
    }
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
})

    return { __jsx: () => (
<div className={"vs-k7fgdj bi-collection-logs"}><h2 className={"page-title"}>采集日志</h2>
<ElCard className={"mb-4"} shadow={"hover"}><ElRow gutter={16}><ElCol span={4}><ElStatistic title={"总任务数"} value={statistics.value?.totalTasks} /></ElCol>
<ElCol span={4}><ElStatistic title={"完成任务数"} value={statistics.value?.completedTasks} /></ElCol>
<ElCol span={4}><ElStatistic title={"失败任务数"} value={statistics.value?.failedTasks} /></ElCol>
<ElCol span={4}><ElStatistic title={"总采集记录数"} value={statistics.value?.totalRecordsCollected} /></ElCol>
<ElCol span={4}><ElStatistic title={"平均耗时 (秒)"} value={statistics.value?.avgDuration} precision={2} /></ElCol>
<ElCol span={4}><ElStatistic title={"成功率"} value={statistics.value?.successRate} precision={2} suffix={"%"} /></ElCol></ElRow></ElCard>
<ElCard className={"mb-4"} shadow={"hover"}><div ref={__bindRef(chartRef)} style={["height: 400px; width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard>
<ElCard shadow={"hover"}><div className={"toolbar"}><ElForm className={"search-form"} inline={true} model={searchForm}><ElFormItem label={"任务 ID"}><ElInput modelValue={searchForm.taskId} onUpdate={(v) => { searchForm.taskId = v }} placeholder={"请输入任务 ID"} clearable={true} /></ElFormItem>
<ElFormItem label={"数据源 ID"}><ElInput modelValue={searchForm.dataSourceId} onUpdate={(v) => { searchForm.dataSourceId = v }} placeholder={"请输入数据源 ID"} clearable={true} /></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={searchForm.status} onUpdate={(v) => { searchForm.status = v }} placeholder={"请选择"} clearable={true}><ElOption label={"成功"} value={"success"} />
<ElOption label={"部分成功"} value={"partial"} />
<ElOption label={"失败"} value={"failed"} /></ElSelect></ElFormItem>
<ElFormItem label={"时间范围"}><ElDatePicker modelValue={searchForm.startDate} onUpdate={(v) => { searchForm.startDate = v }} type={"date"} placeholder={"开始日期"} value-format={"YYYY-MM-DD"} style={["width: 180px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"mx-2"}>至</span>
<ElDatePicker modelValue={searchForm.endDate} onUpdate={(v) => { searchForm.endDate = v }} type={"date"} placeholder={"结束日期"} value-format={"YYYY-MM-DD"} style={["width: 180px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={loadRecords}>查询</ElButton>
<ElButton onClick={handleReset}>重置</ElButton></ElFormItem></ElForm>
<div className={"actions"}><ElButton type={"success"} onClick={handleExport}><ElIcon ><Download  /></ElIcon>
 导出 </ElButton>
<ElButton onClick={loadRecords}><ElIcon ><RefreshCw  /></ElIcon>
 刷新 </ElButton></div></div>
<ElTable data={recordList.value} loading={loading.value} style={["width: 100%; margin-top: 16px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"id"} label={"记录 ID"} width={"80"} />
<ElTableColumn prop={"taskName"} label={"任务名称"} />
<ElTableColumn prop={"dataSourceName"} label={"数据源"} />
<ElTableColumn prop={"recordsCollected"} label={"采集记录数"} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={getStatusTagType(row.status)}>{getStatusText(row.status)}</ElTag></>)} />
<ElTableColumn prop={"startTime"} label={"开始时间"} />
<ElTableColumn prop={"endTime"} label={"结束时间"} />
<ElTableColumn prop={"duration"} label={"耗时 (秒)"} />
<ElTableColumn label={"操作"} width={"100"} vSlotDefault={({ row }) => (<><ElButton link={true} type={"primary"} onClick={(e) => { handleViewDetail(row) }}><ElIcon ><ElCompat __tag="Document"></ElCompat></ElIcon>
 详情 </ElButton></>)} /></ElTable>
<ElPagination currentPage={pagination.page} onUpdateCurrentPage={(v) => { pagination.page = v }} pageSize={pagination.pageSize} onUpdatePageSize={(v) => { pagination.pageSize = v }} total={pagination.total} pageSizes={[10, 20, 50, 100]} layout={"total, sizes, prev, pager, next, jumper"} onSizeChange={loadRecords} onCurrentChange={loadRecords} style={["margin-top: 20px; justify-content: flex-end"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard>
<ElDialog modelValue={detailVisible.value} onUpdate={(v) => { detailVisible.value = v }} title={"采集记录详情"} width={"700px"} vSlotFooter={() => (<><ElButton onClick={(e) => { detailVisible.value = false }}>关闭</ElButton></>)}><ElDescriptions column={2} border={true}><ElDescriptionsItem label={"记录 ID"}>{currentRecord.value?.id}</ElDescriptionsItem>
<ElDescriptionsItem label={"任务 ID"}>{currentRecord.value?.taskId}</ElDescriptionsItem>
<ElDescriptionsItem label={"任务名称"}>{currentRecord.value?.taskName}</ElDescriptionsItem>
<ElDescriptionsItem label={"数据源"}>{currentRecord.value?.dataSourceName}</ElDescriptionsItem>
<ElDescriptionsItem label={"采集记录数"}>{currentRecord.value?.recordsCollected}</ElDescriptionsItem>
<ElDescriptionsItem label={"状态"}><ElTag type={getStatusTagType(currentRecord.value?.status || '')}>{getStatusText(currentRecord.value?.status || '')}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"开始时间"}>{currentRecord.value?.startTime}</ElDescriptionsItem>
<ElDescriptionsItem label={"结束时间"}>{currentRecord.value?.endTime}</ElDescriptionsItem>
<ElDescriptionsItem label={"耗时 (秒)"}>{currentRecord.value?.duration}</ElDescriptionsItem>
{currentRecord.value?.errorMessage ? (<ElDescriptionsItem label={"错误信息"} span={2}>{currentRecord.value?.errorMessage}</ElDescriptionsItem>) : null}</ElDescriptions></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
