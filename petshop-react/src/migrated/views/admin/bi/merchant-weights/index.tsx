// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/merchant-weights/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElButton, ElCard, ElDatePicker, ElDialog, ElForm, ElFormItem, ElIcon, ElInput, ElInputNumber, ElOption, ElPagination, ElRadio, ElRadioGroup, ElSelect, ElSlider, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw } from '@/migration/compat/icons'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
type FormInstance = any
type FormRules = any
interface MerchantWeight {
  id: number
  merchantName: string
  weightScore: number
  searchWeight: number
  recommendWeight: number
  status: string
  lastAdjustTime: string
}

interface FilterForm {
  merchantName: string
  status: string
}

interface Pagination {
  page: number
  pageSize: number
  total: number
}

interface AdjustForm {
  weightScore: number
  searchWeight: number
  recommendWeight: number
  reason: string
  effectiveTime: string
  scheduledTime: Date | null
}

interface BatchAdjustForm {
  type: string
  percentage: number
  targetScore: number
  reason: string
}

interface HistoryItem {
  adjustTime: string
  operatorName: string
  beforeScore: number
  afterScore: number
  beforeSearchWeight: number
  afterSearchWeight: number
  reason: string
}

const loading = ref(false)
const submitting = ref(false)
const weightList = ref<MerchantWeight[]>([])
const adjustFormRef = ref<FormInstance>()
const historyDialogVisible = ref(false)
const adjustDialogVisible = ref(false)
const batchAdjustDialogVisible = ref(false)
const selectedMerchant = reactive<MerchantWeight>({
  id: 0,
  merchantName: '',
  weightScore: 0,
  searchWeight: 0,
  recommendWeight: 0,
  status: '',
  lastAdjustTime: ''
})
const historyList = ref<HistoryItem[]>([])

const filterForm = reactive<FilterForm>({
  merchantName: '',
  status: ''
})

const pagination = reactive<Pagination>({
  page: 1,
  pageSize: 20,
  total: 0
})

const adjustForm = reactive<AdjustForm>({
  weightScore: 50,
  searchWeight: 1.0,
  recommendWeight: 1.0,
  reason: '',
  effectiveTime: 'immediate',
  scheduledTime: null
})

const batchAdjustForm = reactive<BatchAdjustForm>({
  type: 'increase',
  percentage: 10,
  targetScore: 50,
  reason: ''
})

const adjustFormRules: FormRules = {
  weightScore: [
    { required: true, message: '请输入权重分数', trigger: 'blur' }
  ],
  searchWeight: [
    { required: true, message: '请输入搜索权重', trigger: 'blur' }
  ],
  recommendWeight: [
    { required: true, message: '请输入推荐权重', trigger: 'blur' }
  ],
  reason: [
    { required: true, message: '请输入调整原因', trigger: 'blur' }
  ]
}

const getScoreTag = (score: number) => {
  if (score >= 80) return 'success'
  if (score >= 60) return 'warning'
  if (score >= 30) return 'orange'
  return 'danger'
}

const getStatusTag = (status: string) => {
  const tagMap: Record<string, any> = {
    normal: 'success',
    demoted: 'warning',
    frozen: 'danger'
  }
  return tagMap[status] || 'info'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    normal: '正常',
    demoted: '降级',
    frozen: '冻结'
  }
  return textMap[status] || status
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const generateMockData = (): MerchantWeight[] => {
  const statuses = ['normal', 'normal', 'normal', 'demoted', 'frozen']
  const merchants = ['宠物医院 A', '宠物店 B', '美容中心 C', '寄养中心 D', '训练中心 E']
  
  return Array.from({ length: pagination.pageSize }, (_, i) => {
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    return {
      id: (pagination.page - 1) * pagination.pageSize + i + 1,
      merchantName: merchants[i % merchants.length] + Math.floor(Math.random() * 100),
      weightScore: Math.floor(Math.random() * 100),
      searchWeight: +(Math.random() * 3 + 0.5).toFixed(2),
      recommendWeight: +(Math.random() * 3 + 0.5).toFixed(2),
      status: status,
      lastAdjustTime: new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000)).toISOString()
    }
  })
}

const fetchWeights = async () => {
  loading.value = true
  try {
    const mockData = generateMockData()
    weightList.value = mockData
    pagination.total = 100
  } catch (error) {
    ElMessage.error('加载权重列表失败')
  } finally {
    loading.value = false
  }
}

const handleFilter = () => {
  pagination.page = 1
  fetchWeights()
}

const resetFilter = () => {
  filterForm.merchantName = ''
  filterForm.status = ''
  pagination.page = 1
  fetchWeights()
}

const openAdjustDialog = (row: MerchantWeight) => {
  selectedMerchant.id = row.id
  selectedMerchant.merchantName = row.merchantName
  selectedMerchant.weightScore = row.weightScore
  selectedMerchant.searchWeight = row.searchWeight
  selectedMerchant.recommendWeight = row.recommendWeight
  selectedMerchant.status = row.status
  selectedMerchant.lastAdjustTime = row.lastAdjustTime
  
  adjustForm.weightScore = row.weightScore
  adjustForm.searchWeight = row.searchWeight
  adjustForm.recommendWeight = row.recommendWeight
  adjustForm.reason = ''
  adjustForm.effectiveTime = 'immediate'
  adjustForm.scheduledTime = null
  
  adjustDialogVisible.value = true
}

const openBatchAdjustDialog = () => {
  batchAdjustDialogVisible.value = true
}

const submitAdjustment = async () => {
  if (!adjustFormRef.value) return
  
  await adjustFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    submitting.value = true
    try {
      await new Promise(resolve => setTimeout(resolve, 1000))
      ElMessage.success('权重调整成功')
      adjustDialogVisible.value = false
      fetchWeights()
    } catch (error) {
      ElMessage.error('权重调整失败')
    } finally {
      submitting.value = false
    }
  })
}

const submitBatchAdjustment = async () => {
  submitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 1000))
    ElMessage.success('批量调整成功')
    batchAdjustDialogVisible.value = false
    fetchWeights()
  } catch (error) {
    ElMessage.error('批量调整失败')
  } finally {
    submitting.value = false
  }
}

const viewHistory = async (row: MerchantWeight) => {
  selectedMerchant.id = row.id
  selectedMerchant.merchantName = row.merchantName
  
  historyList.value = Array.from({ length: 10 }, (_, i) => ({
    adjustTime: new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000).toISOString(),
    operatorName: `管理员${Math.floor(Math.random() * 10) + 1}`,
    beforeScore: Math.floor(Math.random() * 100),
    afterScore: Math.floor(Math.random() * 100),
    beforeSearchWeight: +(Math.random() * 3).toFixed(2),
    afterSearchWeight: +(Math.random() * 3).toFixed(2),
    reason: '定期调整'
  }))
  
  historyDialogVisible.value = true
}

const freezeMerchant = async (row: MerchantWeight) => {
  const action = row.status === 'frozen' ? '解冻' : '冻结'
  
  try {
    await ElMessageBox.confirm(
      `确定要${action}该商家吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success(`${action}成功`)
    fetchWeights()
  } catch (error) {
  }
}

onMounted(() => {
  fetchWeights()
})

    return { __jsx: () => (
<div className={"vs-n77ttb merchant-weights"}><ElCard className={"header-card"}><div className={"header-content"}><div className={"title-section"}><h2 >商家权重管理</h2></div>
<div className={"action-section"}><ElButton type={"primary"} onClick={openBatchAdjustDialog}> 批量调整 </ElButton></div></div></ElCard>
<ElCard className={"filter-card"}><ElForm model={filterForm} inline={true}><ElFormItem label={"商家名称"}><ElInput modelValue={filterForm.merchantName} onUpdate={(v) => { filterForm.merchantName = v }} placeholder={"请输入商家名称"} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleFilter)(e) }} style={["width: 200px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"状态"}><ElSelect modelValue={filterForm.status} onUpdate={(v) => { filterForm.status = v }} placeholder={"全部"} clearable={true} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"正常"} value={"normal"} />
<ElOption label={"降级"} value={"demoted"} />
<ElOption label={"冻结"} value={"frozen"} /></ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleFilter}><ElIcon ><Search  /></ElIcon>
 查询 </ElButton>
<ElButton onClick={resetFilter}><ElIcon ><RefreshCw  /></ElIcon>
 重置 </ElButton></ElFormItem></ElForm></ElCard>
<ElCard className={"table-card"}><ElTable data={weightList.value} loading={loading.value} stripe={true} border={true} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn type={"selection"} width={"55"} />
<ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn prop={"merchantName"} label={"商家名称"} min-width={"180"} />
<ElTableColumn prop={"weightScore"} label={"权重分数"} width={"120"} align={"center"} vSlotDefault={({ row }) => (<><ElTag type={getScoreTag(row.weightScore)} size={"small"}>{row.weightScore}</ElTag></>)} />
<ElTableColumn prop={"searchWeight"} label={"搜索权重"} width={"120"} align={"center"} vSlotDefault={({ row }) => (<><span className={cn("", { 'highlight': row.searchWeight > 1.5 })}>{row.searchWeight.toFixed(2)}</span></>)} />
<ElTableColumn prop={"recommendWeight"} label={"推荐权重"} width={"120"} align={"center"} vSlotDefault={({ row }) => (<><span className={cn("", { 'highlight': row.recommendWeight > 1.5 })}>{row.recommendWeight.toFixed(2)}</span></>)} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} align={"center"} vSlotDefault={({ row }) => (<><ElTag type={getStatusTag(row.status)} size={"small"}>{getStatusText(row.status)}</ElTag></>)} />
<ElTableColumn prop={"lastAdjustTime"} label={"最后调整时间"} width={"160"} vSlotDefault={({ row }) => (<>{formatTime(row.lastAdjustTime)}</>)} />
<ElTableColumn label={"操作"} width={"220"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton link={true} type={"primary"} onClick={(e) => { viewHistory(row) }}> 历史 </ElButton>
<ElButton link={true} type={"primary"} onClick={(e) => { openAdjustDialog(row) }}> 调整 </ElButton>
<ElButton link={true} type={"danger"} onClick={(e) => { freezeMerchant(row) }}>{row.status === 'frozen' ? '解冻' : '冻结'}</ElButton></>)} /></ElTable>
<ElPagination currentPage={pagination.page} onUpdateCurrentPage={(v) => { pagination.page = v }} pageSize={pagination.pageSize} onUpdatePageSize={(v) => { pagination.pageSize = v }} total={pagination.total} pageSizes={[10, 20, 50, 100]} layout={"total, sizes, prev, pager, next, jumper"} onSizeChange={fetchWeights} onCurrentChange={fetchWeights} style={["margin-top: 20px; justify-content: flex-end"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCard>
<ElDialog modelValue={adjustDialogVisible.value} onUpdate={(v) => { adjustDialogVisible.value = v }} title={`调整商家权重 - ${selectedMerchant.merchantName}`} width={"600px"} vSlotFooter={() => (<><ElButton onClick={(e) => { adjustDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={submitAdjustment} loading={submitting.value}> 确定 </ElButton></>)}><ElForm ref={__bindRef(adjustFormRef)} model={adjustForm} rules={adjustFormRules} label-width={"120px"}><ElFormItem label={"权重分数"} prop={"weightScore"}><ElSlider modelValue={adjustForm.weightScore} onUpdate={(v) => { adjustForm.weightScore = v }} min={0} max={100} step={1} show-input={true} marks={{
              0: '最低',
              30: '低',
              60: '中',
              80: '高',
              100: '最高'
            }} /></ElFormItem>
<ElFormItem label={"搜索权重"} prop={"searchWeight"}><ElInputNumber modelValue={adjustForm.searchWeight} onUpdate={(v) => { adjustForm.searchWeight = v }} min={0.1} max={5} step={0.1} precision={2} style={["width: 200px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"form-tip"}>范围：0.1 - 5.0，默认 1.0</span></ElFormItem>
<ElFormItem label={"推荐权重"} prop={"recommendWeight"}><ElInputNumber modelValue={adjustForm.recommendWeight} onUpdate={(v) => { adjustForm.recommendWeight = v }} min={0.1} max={5} step={0.1} precision={2} style={["width: 200px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<span className={"form-tip"}>范围：0.1 - 5.0，默认 1.0</span></ElFormItem>
<ElFormItem label={"调整原因"} prop={"reason"}><ElInput modelValue={adjustForm.reason} onUpdate={(v) => { adjustForm.reason = v }} type={"textarea"} rows={3} placeholder={"请输入调整原因"} /></ElFormItem>
<ElFormItem label={"生效时间"}><ElRadioGroup modelValue={adjustForm.effectiveTime} onUpdate={(v) => { adjustForm.effectiveTime = v }}><ElRadio label={"immediate"}>立即生效</ElRadio>
<ElRadio label={"scheduled"}>定时生效</ElRadio></ElRadioGroup></ElFormItem>
{adjustForm.effectiveTime === 'scheduled' ? (<ElFormItem label={"生效时间"}><ElDatePicker modelValue={adjustForm.scheduledTime} onUpdate={(v) => { adjustForm.scheduledTime = v }} type={"datetime"} placeholder={"选择生效时间"} style={["width: 200px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>) : null}</ElForm></ElDialog>
<ElDialog modelValue={historyDialogVisible.value} onUpdate={(v) => { historyDialogVisible.value = v }} title={"权重调整历史"} width={"800px"}><ElTable data={historyList.value} stripe={true} border={true}><ElTableColumn prop={"adjustTime"} label={"调整时间"} width={"160"} vSlotDefault={({ row }) => (<>{formatTime(row.adjustTime)}</>)} />
<ElTableColumn prop={"operatorName"} label={"操作人"} width={"120"} />
<ElTableColumn prop={"beforeScore"} label={"调整前分数"} width={"100"} align={"center"} />
<ElTableColumn prop={"afterScore"} label={"调整后分数"} width={"100"} align={"center"} vSlotDefault={({ row }) => (<><ElTag type={getScoreTag(row.afterScore)} size={"small"}>{row.afterScore}</ElTag></>)} />
<ElTableColumn prop={"beforeSearchWeight"} label={"搜索权重变化"} width={"120"} align={"center"} vSlotDefault={({ row }) => (<><span className={cn("", { 'up': row.afterSearchWeight > row.beforeSearchWeight })}>{row.beforeSearchWeight.toFixed(2)}
 → 
{row.afterSearchWeight.toFixed(2)}</span></>)} />
<ElTableColumn prop={"reason"} label={"调整原因"} min-width={"200"} /></ElTable></ElDialog>
<ElDialog modelValue={batchAdjustDialogVisible.value} onUpdate={(v) => { batchAdjustDialogVisible.value = v }} title={"批量调整权重"} width={"600px"} vSlotFooter={() => (<><ElButton onClick={(e) => { batchAdjustDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={submitBatchAdjustment} loading={submitting.value}> 确定 </ElButton></>)}><ElForm model={batchAdjustForm} label-width={"120px"}><ElFormItem label={"调整类型"}><ElRadioGroup modelValue={batchAdjustForm.type} onUpdate={(v) => { batchAdjustForm.type = v }}><ElRadio label={"increase"}>提升</ElRadio>
<ElRadio label={"decrease"}>降低</ElRadio>
<ElRadio label={"custom"}>自定义</ElRadio></ElRadioGroup></ElFormItem>
{batchAdjustForm.type !== 'custom' ? (<ElFormItem label={"调整幅度"}><ElSelect modelValue={batchAdjustForm.percentage} onUpdate={(v) => { batchAdjustForm.percentage = v }} style={["width: 200px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"10%"} value={10} />
<ElOption label={"20%"} value={20} />
<ElOption label={"30%"} value={30} />
<ElOption label={"50%"} value={50} /></ElSelect></ElFormItem>) : null}
{batchAdjustForm.type === 'custom' ? (<ElFormItem label={"目标分数"}><ElSlider modelValue={batchAdjustForm.targetScore} onUpdate={(v) => { batchAdjustForm.targetScore = v }} min={0} max={100} step={1} show-input={true} /></ElFormItem>) : null}
<ElFormItem label={"调整原因"}><ElInput modelValue={batchAdjustForm.reason} onUpdate={(v) => { batchAdjustForm.reason = v }} type={"textarea"} rows={3} placeholder={"请输入批量调整原因"} /></ElFormItem></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
