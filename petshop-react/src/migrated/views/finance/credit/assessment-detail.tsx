// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/finance/credit/assessment-detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { ArrowLeft, Check } from '@/migration/compat/icons'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  getAssessmentById,
  getCreditLevelColor,
  getRiskLevelColor,
  getRiskLevelText,
  CREDIT_LEVELS,
  type CreditAssessment
} from '@/api/finance/credit'

export const AssessmentDetail = AssessmentDetailPage
export default function AssessmentDetailPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const route = useRoute()
const loading = ref(false)
const assessment = ref<CreditAssessment | null>(null)

const creditLevels = CREDIT_LEVELS

const scorePercentage = computed(() => {
  if (!assessment.value) return 0
  return ((assessment.value.creditScore - 300) / 600) * 100
})

const isValid = computed(() => {
  if (!assessment.value) return false
  const validUntil = new Date(assessment.value.validUntil)
  return validUntil >= new Date()
})

const isCurrentLevel = (level: typeof CREDIT_LEVELS[0]) => {
  if (!assessment.value) return false
  return assessment.value.creditLevel === level.level
}

const loadAssessment = async () => {
  const id = route.params.id as string
  if (!id) {
    router.back()
    return
  }

  loading.value = true
  try {
    assessment.value = await getAssessmentById(parseInt(id))
  } catch (error) {
    console.error('加载评估详情失败:', error)
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.back()
}

const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatAssessmentData = (data: string) => {
  if (!data) return '无数据'
  try {
    return JSON.stringify(JSON.parse(data), null, 2)
  } catch {
    return data
  }
}

onMounted(() => {
  loadAssessment()
})

    return { __jsx: () => (
<div className={"vs-lkuwh1 p-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >信用评估详情</CardTitle>
<Button variant={"outline"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button></div></CardHeader>
<CardContent >{loading.value ? (<div className={"flex justify-center items-center py-10"}><svg className={"animate-spin h-8 w-8 text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : ((assessment.value ? (<div className={"py-5"}><div className={"flex justify-center items-center gap-16 py-8"}><div className={"flex-shrink-0"}><div className={"relative w-[200px] h-[200px]"}><svg className={"w-[200px] h-[200px] transform -rotate-90"}><circle className={"text-muted"} cx={"100"} cy={"100"} r={"90"} stroke={"currentColor"} strokeWidth={"10"} fill={"transparent"} />
<circle cx={"100"} cy={"100"} r={"90"} stroke={getCreditLevelColor(assessment.value?.creditLevel)} strokeWidth={"10"} fill={"transparent"} strokeDasharray={2 * Math.PI * 90} strokeDashoffset={2 * Math.PI * 90 * (1 - scorePercentage.value / 100)} strokeLinecap={"round"} /></svg>
<div className={"absolute inset-0 flex flex-col items-center justify-center"}><div className={"text-5xl font-bold"} style={[{ color: getCreditLevelColor(assessment.value?.creditLevel) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{assessment.value?.creditScore}</div>
<div className={"text-sm text-muted-foreground mt-1"}>信用评分</div></div></div></div>
<div className={"flex flex-col gap-5"}><div className={"flex items-center gap-3"}><span className={"text-base font-medium text-muted-foreground"}>信用等级：</span>
<Badge className={"text-base px-3 py-1"} style={[{ backgroundColor: getCreditLevelColor(assessment.value?.creditLevel), color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{assessment.value?.creditLevel}</Badge></div>
<div className={"flex items-center gap-3"}><span className={"text-base font-medium text-muted-foreground"}>风险等级：</span>
<Badge className={"text-base px-3 py-1"} style={[{ backgroundColor: getRiskLevelColor(assessment.value?.riskLevel), color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{getRiskLevelText(assessment.value?.riskLevel)}</Badge></div></div></div>
<hr className={"my-4 border-border"} />
<div className={"mb-6"}><h3 className={"mb-4 text-base font-medium text-foreground"}>基本信息</h3>
<div className={"grid grid-cols-2 gap-4"}><div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>评估ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{assessment.value?.id}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>用户ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{assessment.value?.userId || '-'}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>商家ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{assessment.value?.merchantId || '-'}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>评估状态</div>
<div className={"px-4 py-3 text-sm flex-1"}><Badge variant={isValid.value ? 'default' : 'destructive'}>{isValid.value ? '有效' : '已过期'}</Badge></div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>评估时间</div>
<div className={"px-4 py-3 text-sm flex-1"}>{formatDateTime(assessment.value?.assessedAt)}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>有效期至</div>
<div className={"px-4 py-3 text-sm flex-1"}>{formatDate(assessment.value?.validUntil)}</div></div></div></div>
<hr className={"my-4 border-border"} />
<div className={"mb-6"}><h3 className={"mb-4 text-base font-medium text-foreground"}>评估数据</h3>
<div className={"bg-muted p-4 rounded-md overflow-x-auto"}><pre className={"text-xs leading-relaxed m-0"}>{formatAssessmentData(assessment.value?.assessmentData)}</pre></div></div>
<hr className={"my-4 border-border"} />
<div ><h3 className={"mb-4 text-base font-medium text-foreground"}>信用等级参考</h3>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"border-b bg-muted/50"}><th className={"p-3 text-center text-sm font-medium w-20"}>等级</th>
<th className={"p-3 text-left text-sm font-medium"}>描述</th>
<th className={"p-3 text-center text-sm font-medium w-28"}>分数范围</th>
<th className={"p-3 text-center text-sm font-medium w-20"}>当前</th></tr></thead>
<tbody >{(creditLevels)?.map((level) => (<tr className={"border-b hover:bg-muted/50"} key={level.level}><td className={"p-3 text-center"}><Badge style={[{ backgroundColor: getCreditLevelColor(level.level), color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{level.level}</Badge></td>
<td className={"p-3 text-sm"}>{level.description}</td>
<td className={"p-3 text-sm text-center"}>{level.min}
 - 
{level.max}</td>
<td className={"p-3 text-center"}>{isCurrentLevel(level) ? (<Check className={"w-5 h-5 text-green-500 mx-auto"} />) : null}</td></tr>))}</tbody></table></div></div></div>) : (<div className={"text-center py-10 text-muted-foreground"}> 评估记录不存在 </div>)))}
{assessment.value ? (<div className={"py-5"}><div className={"flex justify-center items-center gap-16 py-8"}><div className={"flex-shrink-0"}><div className={"relative w-[200px] h-[200px]"}><svg className={"w-[200px] h-[200px] transform -rotate-90"}><circle className={"text-muted"} cx={"100"} cy={"100"} r={"90"} stroke={"currentColor"} strokeWidth={"10"} fill={"transparent"} />
<circle cx={"100"} cy={"100"} r={"90"} stroke={getCreditLevelColor(assessment.value?.creditLevel)} strokeWidth={"10"} fill={"transparent"} strokeDasharray={2 * Math.PI * 90} strokeDashoffset={2 * Math.PI * 90 * (1 - scorePercentage.value / 100)} strokeLinecap={"round"} /></svg>
<div className={"absolute inset-0 flex flex-col items-center justify-center"}><div className={"text-5xl font-bold"} style={[{ color: getCreditLevelColor(assessment.value?.creditLevel) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{assessment.value?.creditScore}</div>
<div className={"text-sm text-muted-foreground mt-1"}>信用评分</div></div></div></div>
<div className={"flex flex-col gap-5"}><div className={"flex items-center gap-3"}><span className={"text-base font-medium text-muted-foreground"}>信用等级：</span>
<Badge className={"text-base px-3 py-1"} style={[{ backgroundColor: getCreditLevelColor(assessment.value?.creditLevel), color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{assessment.value?.creditLevel}</Badge></div>
<div className={"flex items-center gap-3"}><span className={"text-base font-medium text-muted-foreground"}>风险等级：</span>
<Badge className={"text-base px-3 py-1"} style={[{ backgroundColor: getRiskLevelColor(assessment.value?.riskLevel), color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{getRiskLevelText(assessment.value?.riskLevel)}</Badge></div></div></div>
<hr className={"my-4 border-border"} />
<div className={"mb-6"}><h3 className={"mb-4 text-base font-medium text-foreground"}>基本信息</h3>
<div className={"grid grid-cols-2 gap-4"}><div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>评估ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{assessment.value?.id}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>用户ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{assessment.value?.userId || '-'}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>商家ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{assessment.value?.merchantId || '-'}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>评估状态</div>
<div className={"px-4 py-3 text-sm flex-1"}><Badge variant={isValid.value ? 'default' : 'destructive'}>{isValid.value ? '有效' : '已过期'}</Badge></div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>评估时间</div>
<div className={"px-4 py-3 text-sm flex-1"}>{formatDateTime(assessment.value?.assessedAt)}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32"}>有效期至</div>
<div className={"px-4 py-3 text-sm flex-1"}>{formatDate(assessment.value?.validUntil)}</div></div></div></div>
<hr className={"my-4 border-border"} />
<div className={"mb-6"}><h3 className={"mb-4 text-base font-medium text-foreground"}>评估数据</h3>
<div className={"bg-muted p-4 rounded-md overflow-x-auto"}><pre className={"text-xs leading-relaxed m-0"}>{formatAssessmentData(assessment.value?.assessmentData)}</pre></div></div>
<hr className={"my-4 border-border"} />
<div ><h3 className={"mb-4 text-base font-medium text-foreground"}>信用等级参考</h3>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"border-b bg-muted/50"}><th className={"p-3 text-center text-sm font-medium w-20"}>等级</th>
<th className={"p-3 text-left text-sm font-medium"}>描述</th>
<th className={"p-3 text-center text-sm font-medium w-28"}>分数范围</th>
<th className={"p-3 text-center text-sm font-medium w-20"}>当前</th></tr></thead>
<tbody >{(creditLevels)?.map((level) => (<tr className={"border-b hover:bg-muted/50"} key={level.level}><td className={"p-3 text-center"}><Badge style={[{ backgroundColor: getCreditLevelColor(level.level), color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{level.level}</Badge></td>
<td className={"p-3 text-sm"}>{level.description}</td>
<td className={"p-3 text-sm text-center"}>{level.min}
 - 
{level.max}</td>
<td className={"p-3 text-center"}>{isCurrentLevel(level) ? (<Check className={"w-5 h-5 text-green-500 mx-auto"} />) : null}</td></tr>))}</tbody></table></div></div></div>) : (<div className={"text-center py-10 text-muted-foreground"}> 评估记录不存在 </div>)}
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
