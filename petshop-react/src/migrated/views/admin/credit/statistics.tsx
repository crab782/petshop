// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/credit/statistics.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElProgress, ElTag } from '@/migration/compat/element'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { TrendingUp, Users, Star, AlertCircle } from '@/migration/compat/icons'
import {
  getCreditStatistics,
  getCreditLevelColor,
  getCreditLevelName,
  type CreditStatistics
} from '@/api/merchant/merchant-credit'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import './statistics.migrated.css'

export const Statistics = StatisticsPage
export default function StatisticsPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const statistics = ref<CreditStatistics | null>(null)

const totalMerchants = computed(() => statistics.value?.totalMerchants || 0)
const averageScore = computed(() => statistics.value?.averageScore || 0)

const levelDistribution = computed(() => {
  if (!statistics.value?.levelDistribution) return []
  return Object.entries(statistics.value.levelDistribution).map(([level, count]) => ({
    level,
    name: getCreditLevelName(level),
    count,
    color: getCreditLevelColor(level),
    percentage: totalMerchants.value > 0 ? Math.round((count / totalMerchants.value) * 100) : 0
  }))
})

const fetchStatistics = async () => {
  loading.value = true
  try {
    statistics.value = await getCreditStatistics()
  } catch (error) {
    toast.error('获取信用统计失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchStatistics()
})

    return { __jsx: () => (
<div className={"vs-vp7cw9 credit-statistics"}><div className={"page-header"}><h2 className={"page-title"}>信用统计（管理端）</h2></div>
{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<><div className={"grid grid-cols-1 md:grid-cols-3 gap-6 mb-6"}><Card ><CardContent className={"pt-6"}><div className={"stat-card"}><Users className={"stat-icon"} />
<div className={"stat-content"}><div className={"stat-value"}>{totalMerchants.value}</div>
<div className={"stat-label"}>商户总数</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"stat-card"}><Star className={"stat-icon"} />
<div className={"stat-content"}><div className={"stat-value"}>{averageScore.value}</div>
<div className={"stat-label"}>平均信用分</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"stat-card"}><TrendingUp className={"stat-icon"} />
<div className={"stat-content"}><div className={"stat-value"}>{levelDistribution.value?.length}</div>
<div className={"stat-label"}>信用等级数</div></div></div></CardContent></Card></div>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><AlertCircle className={"w-5 h-5"} />
 信用等级分布 </CardTitle></CardHeader>
<CardContent ><div className={"level-distribution"}>{(levelDistribution.value)?.map((item) => (<div className={"level-item"} key={item.level}><div className={"level-header"}><div className={"level-info"}><span className={"level-name"} style={[{ color: item.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{item.name}</span>
<span className={"level-count"}>{item.count}
 个商户</span></div>
<span className={"level-percentage"}>{item.percentage}
%</span></div>
<ElProgress percentage={item.percentage} color={item.color} showText={false} strokeWidth={12} /></div>))}</div></CardContent></Card>
<Card className={"mt-6"}><CardHeader ><CardTitle >信用等级说明</CardTitle></CardHeader>
<CardContent ><div className={"level-table"}><div className={"level-table-header"}><span className={"col-level"}>信用等级</span>
<span className={"col-score"}>分数范围</span>
<span className={"col-desc"}>等级描述</span>
<span className={"col-count"}>商户数</span></div>
{(levelDistribution.value)?.map((item) => (<div className={"level-table-row"} key={item.level}><span className={"col-level"}><ElTag color={item.color} style={["color: white"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{item.name}</ElTag></span>
<span className={"col-score"}>{item.level === 'EXCELLENT' ? '90-100' : item.level === 'GOOD' ? '80-89' : item.level === 'AVERAGE' ? '70-79' : item.level === 'POOR' ? '60-69' : '0-59'}</span>
<span className={"col-desc"}>{item.name === '优秀' ? '信用极好，享受最高权益' : item.name === '良好' ? '信用良好，享受较多权益' : item.name === '一般' ? '信用一般，基础权益' : item.name === '较差' ? '信用较差，部分功能受限' : '信用差，功能严重受限'}</span>
<span className={"col-count"}>{item.count}</span></div>))}</div></CardContent></Card></>)}
<><div className={"grid grid-cols-1 md:grid-cols-3 gap-6 mb-6"}><Card ><CardContent className={"pt-6"}><div className={"stat-card"}><Users className={"stat-icon"} />
<div className={"stat-content"}><div className={"stat-value"}>{totalMerchants.value}</div>
<div className={"stat-label"}>商户总数</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"stat-card"}><Star className={"stat-icon"} />
<div className={"stat-content"}><div className={"stat-value"}>{averageScore.value}</div>
<div className={"stat-label"}>平均信用分</div></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"stat-card"}><TrendingUp className={"stat-icon"} />
<div className={"stat-content"}><div className={"stat-value"}>{levelDistribution.value?.length}</div>
<div className={"stat-label"}>信用等级数</div></div></div></CardContent></Card></div>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><AlertCircle className={"w-5 h-5"} />
 信用等级分布 </CardTitle></CardHeader>
<CardContent ><div className={"level-distribution"}>{(levelDistribution.value)?.map((item) => (<div className={"level-item"} key={item.level}><div className={"level-header"}><div className={"level-info"}><span className={"level-name"} style={[{ color: item.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{item.name}</span>
<span className={"level-count"}>{item.count}
 个商户</span></div>
<span className={"level-percentage"}>{item.percentage}
%</span></div>
<ElProgress percentage={item.percentage} color={item.color} showText={false} strokeWidth={12} /></div>))}</div></CardContent></Card>
<Card className={"mt-6"}><CardHeader ><CardTitle >信用等级说明</CardTitle></CardHeader>
<CardContent ><div className={"level-table"}><div className={"level-table-header"}><span className={"col-level"}>信用等级</span>
<span className={"col-score"}>分数范围</span>
<span className={"col-desc"}>等级描述</span>
<span className={"col-count"}>商户数</span></div>
{(levelDistribution.value)?.map((item) => (<div className={"level-table-row"} key={item.level}><span className={"col-level"}><ElTag color={item.color} style={["color: white"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{item.name}</ElTag></span>
<span className={"col-score"}>{item.level === 'EXCELLENT' ? '90-100' : item.level === 'GOOD' ? '80-89' : item.level === 'AVERAGE' ? '70-79' : item.level === 'POOR' ? '60-69' : '0-59'}</span>
<span className={"col-desc"}>{item.name === '优秀' ? '信用极好，享受最高权益' : item.name === '良好' ? '信用良好，享受较多权益' : item.name === '一般' ? '信用一般，基础权益' : item.name === '较差' ? '信用较差，部分功能受限' : '信用差，功能严重受限'}</span>
<span className={"col-count"}>{item.count}</span></div>))}</div></CardContent></Card></></div>
    ) }
  })
  return __vm.__jsx()
}
