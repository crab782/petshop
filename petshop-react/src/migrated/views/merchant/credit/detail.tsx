// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/credit/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElProgress, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, TrendingUp, Star, AlertCircle, Clock, User, FileText } from '@/migration/compat/icons'
import {
  getCreditScoreDetail,
  getCreditLogs,
  getCreditLevelColor,
  getCreditLevelName,
  getCreditLevelTagType,
  type MerchantCredit,
  type CreditScoreLog
} from '@/api/merchant/merchant-credit'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import './detail.migrated.css'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()
const loading = ref(false)
const credit = ref<MerchantCredit | null>(null)
const logs = ref<CreditScoreLog[]>([])

const creditId = computed(() => Number(route.params.id))

const scorePercentage = computed(() => {
  if (!credit.value) return 0
  return Math.round((credit.value.creditScore / 100) * 100)
})

const indicators = computed(() => {
  if (!credit.value) return []
  return [
    {
      name: '履约率',
      value: credit.value.completionRate,
      weight: '30%',
      color: getCreditLevelColor('EXCELLENT'),
      icon: '✓'
    },
    {
      name: '投诉率',
      value: credit.value.complaintRate,
      weight: '25%',
      color: getCreditLevelColor('GOOD'),
      icon: '!'
    },
    {
      name: '服务质量',
      value: credit.value.serviceQualityScore,
      weight: '25%',
      color: getCreditLevelColor('AVERAGE'),
      icon: '★'
    },
    {
      name: '合规经营',
      value: credit.value.complianceScore,
      weight: '20%',
      color: getCreditLevelColor('POOR'),
      icon: '⚖'
    }
  ]
})

const fetchCreditDetail = async () => {
  loading.value = true
  try {
    credit.value = await getCreditScoreDetail(creditId.value)
  } catch (error) {
    toast.error('获取信用详情失败')
  } finally {
    loading.value = false
  }
}

const fetchLogs = async () => {
  try {
    logs.value = await getCreditLogs(creditId.value)
  } catch (error) {
    toast.error('获取信用日志失败')
  }
}

const goBack = () => {
  router.back()
}

const formatDateTime = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

onMounted(() => {
  fetchCreditDetail()
  fetchLogs()
})

    return { __jsx: () => (
<div className={"vs-fhmuio credit-detail"}><div className={"page-header"}><Button variant={"outline"} size={"sm"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-1"} />
 返回 </Button>
<h2 className={"page-title"}>信用分数详情</h2></div>
<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
<><Card className={"mb-6"}><CardHeader ><CardTitle className={"flex items-center gap-2"}><Star className={"w-5 h-5"} />
 信用总览 </CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-3 gap-6"}><div className={"score-section"}><div className={"score-circle"} style={[{ borderColor: getCreditLevelColor(credit.value?.creditLevel) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><div className={"score-value"}>{credit.value?.creditScore}</div>
<div className={"score-label"}>信用分</div></div>
<div className={"mt-3 text-center"}><ElTag type={getCreditLevelTagType(credit.value?.creditLevel)} size={"large"}>{getCreditLevelName(credit.value?.creditLevel)}</ElTag></div>
<p className={"score-description mt-2 text-sm text-gray-500 text-center"}> 信用分数范围：0-100 分 </p></div>
<div className={"detail-section col-span-2"}><h3 className={"section-title"}>评分构成</h3>
<div className={"indicator-grid"}>{(indicators.value)?.map((indicator) => (<div className={"indicator-card"} key={indicator.name}><div className={"indicator-header"}><span className={"indicator-icon"} style={[{ color: indicator.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{indicator.icon}</span>
<span className={"indicator-name"}>{indicator.name}</span>
<span className={"indicator-weight"}>权重 
{indicator.weight}</span></div>
<div className={"indicator-value"}>{indicator.value}
%</div>
<ElProgress percentage={indicator.value} color={indicator.color} showText={false} /></div>))}</div></div></div></CardContent></Card>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-6 mb-6"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Clock className={"w-5 h-5"} />
 计算信息 </CardTitle></CardHeader>
<CardContent ><div className={"info-grid"}><div className={"info-row"}><span className={"label"}>上次计算时间</span>
<span className={"value"}>{formatDateTime(credit.value?.lastCalculationTime || '')}</span></div>
<div className={"info-row"}><span className={"label"}>手动调整分数</span>
<span className={"value"}>{credit.value?.manualAdjustScore || 0}
 分</span></div>
<div className={"info-row"}><span className={"label"}>调整原因</span>
<span className={"value"}>{credit.value?.adjustReason || '无'}</span></div>
<div className={"info-row"}><span className={"label"}>调整时间</span>
<span className={"value"}>{formatDateTime(credit.value?.adjustTime || '')}</span></div></div></CardContent></Card>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><AlertCircle className={"w-5 h-5"} />
 信用等级说明 </CardTitle></CardHeader>
<CardContent ><div className={"level-table"}><div className={cn("level-row", { active: credit.value?.creditLevel === 'EXCELLENT' })}><span className={"level-name"}>优秀</span>
<span className={"level-range"}>90 - 100</span>
<span className={"level-desc"}>信用极好，享受最高权益</span></div>
<div className={cn("level-row", { active: credit.value?.creditLevel === 'GOOD' })}><span className={"level-name"}>良好</span>
<span className={"level-range"}>80 - 89</span>
<span className={"level-desc"}>信用良好，享受较多权益</span></div>
<div className={cn("level-row", { active: credit.value?.creditLevel === 'AVERAGE' })}><span className={"level-name"}>一般</span>
<span className={"level-range"}>70 - 79</span>
<span className={"level-desc"}>信用一般，基础权益</span></div>
<div className={cn("level-row", { active: credit.value?.creditLevel === 'POOR' })}><span className={"level-name"}>较差</span>
<span className={"level-range"}>60 - 69</span>
<span className={"level-desc"}>信用较差，部分功能受限</span></div>
<div className={cn("level-row", { active: credit.value?.creditLevel === 'BAD' })}><span className={"level-name"}>差</span>
<span className={"level-range"}>0 - 59</span>
<span className={"level-desc"}>信用差，功能严重受限</span></div></div></CardContent></Card></div>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><FileText className={"w-5 h-5"} />
 信用变更日志 </CardTitle></CardHeader>
<CardContent ><ElTable data={logs.value} border={true}><ElTableColumn prop={"eventDescription"} label={"事件描述"} />
<ElTableColumn prop={"previousScore"} label={"变更前"} width={"100"} />
<ElTableColumn prop={"newScore"} label={"变更后"} width={"100"} />
<ElTableColumn label={"等级变化"} width={"150"} vSlotDefault={({ row }) => (<><div className={"level-change"}><ElTag type={getCreditLevelTagType(row.previousLevel)} size={"small"}>{getCreditLevelName(row.previousLevel)}</ElTag>
<span className={"arrow"}>→</span>
<ElTag type={getCreditLevelTagType(row.newLevel)} size={"small"}>{getCreditLevelName(row.newLevel)}</ElTag></div></>)} />
<ElTableColumn prop={"scoreChange"} label={"分数变化"} width={"100"} vSlotDefault={({ row }) => (<><span className={cn("", { 'text-positive': row.scoreChange > 0, 'text-negative': row.scoreChange < 0 })}>{row.scoreChange > 0 ? '+' : ''}
{row.scoreChange}</span></>)} />
<ElTableColumn prop={"createdTime"} label={"时间"} width={"180"} vSlotDefault={({ row }) => (<>{formatDateTime(row.createdTime || '')}</>)} /></ElTable></CardContent></Card></></div>
    ) }
  })
  return __vm.__jsx()
}
