// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/credit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElProgress, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Star, TrendingUp, AlertCircle, Clock } from '@/migration/compat/icons'
import {
  getCreditByMerchantId,
  getCreditLogs,
  getCreditLevelColor,
  getCreditLevelName,
  getCreditLevelTagType,
  type MerchantCredit,
  type CreditScoreLog
} from '@/api/merchant/merchant-credit'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const loading = ref(false)
const credit = ref<MerchantCredit | null>(null)
const logs = ref<CreditScoreLog[]>([])

const merchantId = computed(() => 1)

const scorePercentage = computed(() => {
  if (!credit.value) return 0
  return Math.round((credit.value.creditScore / 100) * 100)
})

const fetchCredit = async () => {
  loading.value = true
  try {
    credit.value = await getCreditByMerchantId(merchantId.value)
  } catch (error) {
    toast.error('获取信用信息失败')
  } finally {
    loading.value = false
  }
}

const fetchLogs = async () => {
  try {
    logs.value = await getCreditLogs(merchantId.value)
  } catch (error) {
    toast.error('获取信用日志失败')
  }
}

const viewDetail = () => {
  router.push(`/merchant/credit/detail/${credit.value?.id}`)
}

const formatDateTime = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

onMounted(() => {
  fetchCredit()
  fetchLogs()
})

    return { __jsx: () => (
<div className={"vs-mhgglp merchant-credit"}><div className={"page-header"}><h2 className={"page-title"}>商户信用查看</h2></div>
{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<><div className={"credit-overview mb-6"}><div className={"grid grid-cols-1 md:grid-cols-3 gap-4"}><div className={"score-card"}><div className={"score-circle"} style={[{ borderColor: getCreditLevelColor(credit.value?.creditLevel) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><div className={"score-value"}>{credit.value?.creditScore}</div>
<div className={"score-label"}>信用分</div></div>
<div className={"mt-3 text-center"}><ElTag type={getCreditLevelTagType(credit.value?.creditLevel)} size={"large"}>{getCreditLevelName(credit.value?.creditLevel)}</ElTag></div></div>
<div className={"info-card"}><h3 className={"info-title"}>信用指标</h3>
<div className={"info-grid"}><div className={"info-item"}><div className={"item-label"}>履约率</div>
<div className={"item-value"}>{credit.value?.completionRate}
%</div>
<ElProgress percentage={credit.value?.completionRate} color={getCreditLevelColor('EXCELLENT')} /></div>
<div className={"info-item"}><div className={"item-label"}>投诉率</div>
<div className={"item-value"}>{credit.value?.complaintRate}
%</div>
<ElProgress percentage={credit.value?.complaintRate} color={getCreditLevelColor('GOOD')} /></div>
<div className={"info-item"}><div className={"item-label"}>服务质量</div>
<div className={"item-value"}>{credit.value?.serviceQualityScore}
%</div>
<ElProgress percentage={credit.value?.serviceQualityScore} color={getCreditLevelColor('AVERAGE')} /></div>
<div className={"info-item"}><div className={"item-label"}>合规经营</div>
<div className={"item-value"}>{credit.value?.complianceScore}
%</div>
<ElProgress percentage={credit.value?.complianceScore} color={getCreditLevelColor('POOR')} /></div></div></div>
<div className={"time-card"}><h3 className={"time-title"}>信用信息</h3>
<div className={"time-grid"}><div className={"time-item"}><Clock className={"icon"} />
<div ><div className={"item-label"}>上次计算</div>
<div className={"item-value"}>{formatDateTime(credit.value?.lastCalculationTime || '')}</div></div></div>
<div className={"time-item"}><Star className={"icon"} />
<div ><div className={"item-label"}>手动调整</div>
<div className={"item-value"}>{credit.value?.manualAdjustScore || 0}
 分</div></div></div></div>
<ElButton className={"mt-4"} type={"primary"} onClick={viewDetail}> 查看详情 </ElButton></div></div></div>
<div className={"credit-logs"}><h3 className={"logs-title"}><AlertCircle className={"icon"} />
 信用变更日志 </h3>
<ElTable data={logs.value} border={true}><ElTableColumn prop={"eventDescription"} label={"事件描述"} />
<ElTableColumn prop={"previousScore"} label={"变更前"} width={"100"} />
<ElTableColumn prop={"newScore"} label={"变更后"} width={"100"} />
<ElTableColumn label={"等级变化"} width={"150"} vSlotDefault={({ row }) => (<><div className={"level-change"}><ElTag type={getCreditLevelTagType(row.previousLevel)} size={"small"}>{getCreditLevelName(row.previousLevel)}</ElTag>
<span className={"arrow"}>→</span>
<ElTag type={getCreditLevelTagType(row.newLevel)} size={"small"}>{getCreditLevelName(row.newLevel)}</ElTag></div></>)} />
<ElTableColumn prop={"scoreChange"} label={"分数变化"} width={"100"} vSlotDefault={({ row }) => (<><span className={cn("", { 'text-positive': row.scoreChange > 0, 'text-negative': row.scoreChange < 0 })}>{row.scoreChange > 0 ? '+' : ''}
{row.scoreChange}</span></>)} />
<ElTableColumn prop={"createdTime"} label={"时间"} width={"180"} vSlotDefault={({ row }) => (<>{formatDateTime(row.createdTime || '')}</>)} /></ElTable></div></>)}
<><div className={"credit-overview mb-6"}><div className={"grid grid-cols-1 md:grid-cols-3 gap-4"}><div className={"score-card"}><div className={"score-circle"} style={[{ borderColor: getCreditLevelColor(credit.value?.creditLevel) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><div className={"score-value"}>{credit.value?.creditScore}</div>
<div className={"score-label"}>信用分</div></div>
<div className={"mt-3 text-center"}><ElTag type={getCreditLevelTagType(credit.value?.creditLevel)} size={"large"}>{getCreditLevelName(credit.value?.creditLevel)}</ElTag></div></div>
<div className={"info-card"}><h3 className={"info-title"}>信用指标</h3>
<div className={"info-grid"}><div className={"info-item"}><div className={"item-label"}>履约率</div>
<div className={"item-value"}>{credit.value?.completionRate}
%</div>
<ElProgress percentage={credit.value?.completionRate} color={getCreditLevelColor('EXCELLENT')} /></div>
<div className={"info-item"}><div className={"item-label"}>投诉率</div>
<div className={"item-value"}>{credit.value?.complaintRate}
%</div>
<ElProgress percentage={credit.value?.complaintRate} color={getCreditLevelColor('GOOD')} /></div>
<div className={"info-item"}><div className={"item-label"}>服务质量</div>
<div className={"item-value"}>{credit.value?.serviceQualityScore}
%</div>
<ElProgress percentage={credit.value?.serviceQualityScore} color={getCreditLevelColor('AVERAGE')} /></div>
<div className={"info-item"}><div className={"item-label"}>合规经营</div>
<div className={"item-value"}>{credit.value?.complianceScore}
%</div>
<ElProgress percentage={credit.value?.complianceScore} color={getCreditLevelColor('POOR')} /></div></div></div>
<div className={"time-card"}><h3 className={"time-title"}>信用信息</h3>
<div className={"time-grid"}><div className={"time-item"}><Clock className={"icon"} />
<div ><div className={"item-label"}>上次计算</div>
<div className={"item-value"}>{formatDateTime(credit.value?.lastCalculationTime || '')}</div></div></div>
<div className={"time-item"}><Star className={"icon"} />
<div ><div className={"item-label"}>手动调整</div>
<div className={"item-value"}>{credit.value?.manualAdjustScore || 0}
 分</div></div></div></div>
<ElButton className={"mt-4"} type={"primary"} onClick={viewDetail}> 查看详情 </ElButton></div></div></div>
<div className={"credit-logs"}><h3 className={"logs-title"}><AlertCircle className={"icon"} />
 信用变更日志 </h3>
<ElTable data={logs.value} border={true}><ElTableColumn prop={"eventDescription"} label={"事件描述"} />
<ElTableColumn prop={"previousScore"} label={"变更前"} width={"100"} />
<ElTableColumn prop={"newScore"} label={"变更后"} width={"100"} />
<ElTableColumn label={"等级变化"} width={"150"} vSlotDefault={({ row }) => (<><div className={"level-change"}><ElTag type={getCreditLevelTagType(row.previousLevel)} size={"small"}>{getCreditLevelName(row.previousLevel)}</ElTag>
<span className={"arrow"}>→</span>
<ElTag type={getCreditLevelTagType(row.newLevel)} size={"small"}>{getCreditLevelName(row.newLevel)}</ElTag></div></>)} />
<ElTableColumn prop={"scoreChange"} label={"分数变化"} width={"100"} vSlotDefault={({ row }) => (<><span className={cn("", { 'text-positive': row.scoreChange > 0, 'text-negative': row.scoreChange < 0 })}>{row.scoreChange > 0 ? '+' : ''}
{row.scoreChange}</span></>)} />
<ElTableColumn prop={"createdTime"} label={"时间"} width={"180"} vSlotDefault={({ row }) => (<>{formatDateTime(row.createdTime || '')}</>)} /></ElTable></div></></div>
    ) }
  })
  return __vm.__jsx()
}
