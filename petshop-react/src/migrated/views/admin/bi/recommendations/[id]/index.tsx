// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/recommendations/[id]/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef , onUnmounted } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElCompat, ElDescriptions, ElDescriptionsItem, ElDialog, ElEmpty, ElForm, ElFormItem, ElIcon, ElInput, ElProgress, ElRate, ElRow, ElTag, ElTimeline, ElTimelineItem } from '@/migration/compat/element'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Check,
  X,
  Star,
  TrendingUp,
  Timer,
  User,
  TrendingDown,
  CircleCheck,
  AlertTriangle,
  FileText,
  Download,
  MessageSquare
} from '@/migration/compat/icons'
import type { Recommendation, RecommendationAction } from '@/api/bi/recommendations'
import {
  getRecommendationDetail,
  updateRecommendationStatus,
  getRecommendationActions,
  createRecommendationAction,
  updateRecommendationAction
} from '@/api/bi/recommendations'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { Close, ChatDotSquare } from '@/migration/compat/icons'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const route = useRoute()

const recommendation = ref<Recommendation | null>(null)
const loading = ref(false)
const actions = ref<RecommendationAction[]>([])
const actionLoading = ref(false)
const chartRef = ref<HTMLElement | null>(null)
const chartInstance = ref<echarts.ECharts | null>(null)

const showFeedbackDialog = ref(false)
const feedbackForm = reactive({
  rating: 5,
  comment: ''
})

const categoryMap: Record<string, string> = {
  'pricing': '定价优化',
  'inventory': '库存管理',
  'marketing': '营销策略',
  'service': '服务质量',
  'product': '产品优化',
  'customer': '客户管理'
}

const typeMap: Record<string, string> = {
  'revenue': '营收增长',
  'cost': '成本优化',
  'efficiency': '效率提升',
  'quality': '质量改进',
  'growth': '业务增长',
  'retention': '客户留存'
}

const priorityMap: Record<string, string> = {
  'critical': '紧急',
  'high': '高',
  'medium': '中',
  'low': '低'
}

const statusMap: Record<string, string> = {
  'new': '未读',
  'reviewing': '审阅中',
  'accepted': '已采纳',
  'rejected': '已拒绝',
  'implemented': '已执行'
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, any> = {
    'new': 'primary',
    'reviewing': 'warning',
    'accepted': 'success',
    'rejected': 'info',
    'implemented': 'success'
  }
  return typeMap[status] || 'info'
}

const getPriorityType = (priority: string) => {
  const typeMap: Record<string, any> = {
    'critical': 'danger',
    'high': 'warning',
    'medium': 'info',
    'low': 'success'
  }
  return typeMap[priority] || 'info'
}

const loadRecommendation = async () => {
  const id = Number(route.params.id)
  if (!id) {
    ElMessage.error('无效的推荐 ID')
    router.push('/admin/bi/recommendations')
    return
  }

  loading.value = true
  try {
    const data = await getRecommendationDetail(id)
    recommendation.value = data
    await loadActions(id)
    initChart()
  } catch (error) {
    ElMessage.error('加载推荐详情失败')
  } finally {
    loading.value = false
  }
}

const loadActions = async (id: number) => {
  actionLoading.value = true
  try {
    actions.value = await getRecommendationActions(id)
  } catch (error) {
    console.error('加载行动列表失败', error)
  } finally {
    actionLoading.value = false
  }
}

const initChart = () => {
  if (!chartRef.value || !recommendation.value) return

  if (!chartInstance.value) {
    chartInstance.value = echarts.init(chartRef.value)
  }

  const option: EChartsOption = {
    title: {
      text: '预期影响分析',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['预期提升'],
      top: '10%'
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      name: '影响值'
    },
    yAxis: {
      type: 'category',
      data: recommendation.value.expectedImpact?.map(item => item.metric) || []
    },
    series: [
      {
        name: '预期提升',
        type: 'bar',
        data: recommendation.value.expectedImpact?.map(item => item.value) || [],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#83bff6' },
            { offset: 0.5, color: '#188df0' },
            { offset: 1, color: '#188df0' }
          ])
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c} {dataName}'
        }
      }
    ]
  }

  chartInstance.value.setOption(option)
  
    const __compatWindowListener1 = () => {
      chartInstance.value?.resize()
    }
  window.addEventListener('resize', __compatWindowListener1)
  onUnmounted(() => window.removeEventListener('resize', __compatWindowListener1))
}

const handleBack = () => {
  router.push('/admin/bi/recommendations')
}

const handleAccept = async () => {
  if (!recommendation.value) return
  
  try {
    await ElMessageBox.confirm(
      '确定要采纳该建议吗？',
      '采纳建议',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await updateRecommendationStatus(recommendation.value.id, 'accepted')
    ElMessage.success('建议已采纳')
    await loadRecommendation()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleReject = async () => {
  if (!recommendation.value) return
  
  try {
    const { value } = await ElMessageBox.prompt(
      '请输入拒绝原因（可选）',
      '拒绝建议',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /.{0,500}/,
        inputErrorMessage: '原因不能超过 500 字'
      }
    )
    
    await updateRecommendationStatus(recommendation.value.id, 'rejected', value)
    ElMessage.success('建议已拒绝')
    await loadRecommendation()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleImplement = async () => {
  if (!recommendation.value) return
  
  try {
    await ElMessageBox.confirm(
      '确定要标记为已执行吗？',
      '确认执行',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await updateRecommendationStatus(recommendation.value.id, 'implemented')
    ElMessage.success('已标记为已执行')
    await loadRecommendation()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleAddAction = async () => {
  if (!recommendation.value) return
  
  try {
    const { value } = await ElMessageBox.prompt(
      '请输入行动内容',
      '添加执行行动',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /.{1,500}/,
        inputErrorMessage: '行动内容不能为空'
      }
    )
    
    await createRecommendationAction(recommendation.value.id, {
      action: value,
      status: 'pending'
    })
    ElMessage.success('行动已添加')
    await loadActions(recommendation.value.id)
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleUpdateActionStatus = async (action: RecommendationAction, status: RecommendationAction['status']) => {
  if (!recommendation.value) return
  
  try {
    await updateRecommendationAction(recommendation.value.id, action.id, { status })
    ElMessage.success('状态已更新')
    await loadActions(recommendation.value.id)
  } catch (error) {
    ElMessage.error('更新状态失败')
  }
}

const handleFeedback = () => {
  showFeedbackDialog.value = true
}

const submitFeedback = async () => {
  try {
    ElMessage.success('反馈已提交')
    showFeedbackDialog.value = false
    feedbackForm.rating = 5
    feedbackForm.comment = ''
  } catch (error) {
    ElMessage.error('提交反馈失败')
  }
}

const handleExport = async () => {
  ElMessage.info('导出功能开发中')
}

onMounted(() => {
  loadRecommendation()
})

    return { __jsx: () => (
<div className={"vs-2rlnpz recommendation-detail"} loading={loading.value}><div className={"page-header"}><ElButton icon={ArrowLeft} text={true} onClick={handleBack}> 返回列表 </ElButton>
<div className={"header-actions"}>{recommendation.value?.status === 'accepted' ? (<ElButton type={"success"} icon={CircleCheck} onClick={handleImplement}> 确认执行 </ElButton>) : null}
{recommendation.value?.status === 'new' || recommendation.value?.status === 'reviewing' ? (<ElButton type={"success"} icon={Check} onClick={handleAccept}> 采纳建议 </ElButton>) : null}
{recommendation.value?.status === 'new' || recommendation.value?.status === 'reviewing' ? (<ElButton type={"danger"} icon={Close} onClick={handleReject}> 拒绝 </ElButton>) : null}
<ElButton icon={Download} onClick={handleExport}> 导出 </ElButton></div></div>
{recommendation.value ? (<div className={"detail-content"}><ElRow gutter={24}><ElCol span={16}><ElCard className={"mb-6"} shadow={"never"} vSlotHeader={() => (<><div className={"card-header"}><h3 className={"detail-title"}>{recommendation.value?.title}</h3>
<div className={"status-badges"}><ElTag className={"mr-2"} type={getPriorityType(recommendation.value?.priority)} size={"small"}>{priorityMap[recommendation.value?.priority]}
优先级 </ElTag>
<ElTag className={"mr-2"} type={getStatusType(recommendation.value?.status)} size={"small"}>{statusMap[recommendation.value?.status]}</ElTag>
<ElTag size={"small"} effect={"plain"}>{categoryMap[recommendation.value?.category]}</ElTag></div></div></>)}><div className={"detail-section"}><h4 className={"section-title"}><ElIcon ><ElCompat __tag="Document"></ElCompat></ElIcon>
 建议描述 </h4>
<p className={"description"}>{recommendation.value?.description}</p></div>
<div className={"detail-section"}><h4 className={"section-title"}><ElIcon ><ElCompat __tag="DataLine"></ElCompat></ElIcon>
 预期影响 </h4>
<ElDescriptions column={2} border={true}>{(recommendation.value?.expectedImpact)?.map((impact, index) => (<ElDescriptionsItem key={index} label={impact.metric}><ElTag type={"success"} size={"small"}>{impact.value}
{impact.unit}</ElTag>
<span className={"text-gray-500 ml-2"}>(
{impact.timeframe}
)</span></ElDescriptionsItem>))}</ElDescriptions></div>
<div className={"detail-section"}><h4 className={"section-title"}><ElIcon ><ElCompat __tag="TrendCharts"></ElCompat></ElIcon>
 影响分析图表 </h4>
<div className={"chart-container"} ref={__bindRef(chartRef)} style={["height: 300px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"detail-section"}><h4 className={"section-title"}><ElIcon ><CircleCheck  /></ElIcon>
 实施步骤 </h4>
<ElTimeline >{(recommendation.value?.implementationSteps)?.map((step, index) => (<ElTimelineItem key={index} timestamp={`步骤 ${index + 1}`} placement={"top"}><ElCard ><p >{step}</p></ElCard></ElTimelineItem>))}</ElTimeline></div>
<div className={"detail-section"}><h4 className={"section-title"}><ElIcon ><ElCompat __tag="Warning"></ElCompat></ElIcon>
 相关数据 </h4>
<ElCard className={"related-data"} shadow={"never"}><pre >{JSON.stringify(recommendation.value?.relatedData, null, 2)}</pre></ElCard></div></ElCard></ElCol>
<ElCol span={8}><ElCard className={"mb-6"} shadow={"never"} vSlotHeader={() => (<><span className={"font-bold"}>基本信息</span></>)}><ElDescriptions column={1} border={true}><ElDescriptionsItem label={"创建时间"}>{new Date(recommendation.value?.createdAt).toLocaleString()}</ElDescriptionsItem>
<ElDescriptionsItem label={"更新时间"}>{new Date(recommendation.value?.updatedAt).toLocaleString()}</ElDescriptionsItem>
<ElDescriptionsItem label={"置信度"}><ElProgress percentage={recommendation.value?.confidence * 100} format={percentage => `${percentage.toFixed(1)}%`} /></ElDescriptionsItem>
{recommendation.value?.assignedToName ? (<ElDescriptionsItem label={"负责人"}><ElIcon ><User  /></ElIcon>
 
{recommendation.value?.assignedToName}</ElDescriptionsItem>) : null}
{recommendation.value?.dueDate ? (<ElDescriptionsItem label={"截止日期"}><ElIcon ><Timer  /></ElIcon>
 
{new Date(recommendation.value?.dueDate).toLocaleDateString()}</ElDescriptionsItem>) : null}
{recommendation.value?.reviewedAt ? (<ElDescriptionsItem label={"审阅时间"}>{new Date(recommendation.value?.reviewedAt).toLocaleString()}</ElDescriptionsItem>) : null}
{recommendation.value?.reviewedByName ? (<ElDescriptionsItem label={"审阅人"}>{recommendation.value?.reviewedByName}</ElDescriptionsItem>) : null}</ElDescriptions></ElCard>
<ElCard className={"mb-6"} shadow={"never"} vSlotHeader={() => (<><div className={"card-header"}><span className={"font-bold"}>执行行动</span>
<ElButton type={"primary"} size={"small"} onClick={handleAddAction}> 添加行动 </ElButton></div></>)}><div loading={actionLoading.value}>{actions.value?.length === 0 ? (<div className={"empty-actions"}><ElEmpty description={"暂无执行行动"} imageSize={80} /></div>) : (<div className={"action-list"}>{(actions.value)?.map((action) => (<div className={"action-item"} key={action.id}><div className={"action-content"}><p className={"action-text"}>{action.action}</p>
<div className={"action-meta"}><ElTag type={action.status === 'completed' ? 'success' : action.status === 'in_progress' ? 'warning' : 'info'} size={"small"}>{action.status === 'pending' ? '待处理' : action.status === 'in_progress' ? '进行中' : action.status === 'completed' ? '已完成' : '已阻塞'}</ElTag>
{action.progress ? (<span className={"ml-2 text-sm"}> 进度：
{action.progress}
% </span>) : null}</div></div>
<div className={"action-actions"}>{action.status === 'pending' ? (<ElButton type={"warning"} size={"small"} onClick={(e) => { handleUpdateActionStatus(action, 'in_progress') }}> 开始 </ElButton>) : null}
{action.status === 'in_progress' ? (<ElButton type={"success"} size={"small"} onClick={(e) => { handleUpdateActionStatus(action, 'completed') }}> 完成 </ElButton>) : null}</div></div>))}</div>)}
null</div></ElCard>
<ElCard shadow={"never"} vSlotHeader={() => (<><span className={"font-bold"}>相关建议</span></>)}><div className={"related-recommendations"}><ElEmpty description={"暂无相关建议"} imageSize={60} /></div></ElCard>
<ElCard className={"mt-6"} shadow={"never"} vSlotHeader={() => (<><span className={"font-bold"}>反馈评价</span></>)}><div className={"feedback-section"}><p className={"feedback-text"}>这条建议对您有帮助吗？</p>
<ElButton type={"primary"} icon={ChatDotSquare} onClick={handleFeedback} block={true}> 提交反馈 </ElButton></div></ElCard></ElCol></ElRow></div>) : null}
<ElDialog modelValue={showFeedbackDialog.value} onUpdate={(v) => { showFeedbackDialog.value = v }} title={"提交反馈"} width={"500px"} vSlotFooter={() => (<><ElButton onClick={(e) => { showFeedbackDialog.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={submitFeedback}>提交</ElButton></>)}><ElForm model={feedbackForm} label-width={"80px"}><ElFormItem label={"满意度"}><ElRate modelValue={feedbackForm.rating} onUpdate={(v) => { feedbackForm.rating = v }} colors={['#99A9BF', '#F7BA2A', '#FF9900']} /></ElFormItem>
<ElFormItem label={"评价内容"}><ElInput modelValue={feedbackForm.comment} onUpdate={(v) => { feedbackForm.comment = v }} type={"textarea"} rows={4} placeholder={"请输入您的评价（可选）"} /></ElFormItem></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
