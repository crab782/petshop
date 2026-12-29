// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/finance/credit/my-score.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { RefreshCw } from '@/migration/compat/icons'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  getMyCreditScore,
  assessCredit,
  getUserAssessments,
  getCreditLevelColor,
  getRiskLevelColor,
  getRiskLevelText,
  CREDIT_LEVELS,
  type CreditAssessment
} from '@/api/finance/credit'

export const MyScore = MyScorePage
export default function MyScorePage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const refreshing = ref(false)
const historyLoading = ref(false)
const assessment = ref<CreditAssessment | null>(null)
const historyList = ref<CreditAssessment[]>([])
const detailDialogVisible = ref(false)
const currentDetail = ref<CreditAssessment | null>(null)

const creditLevels = CREDIT_LEVELS

const isValid = computed(() => {
  if (!assessment.value) return false
  const validUntil = new Date(assessment.value.validUntil)
  return validUntil >= new Date()
})

const loadMyScore = async () => {
  loading.value = true
  try {
    assessment.value = await getMyCreditScore()
  } catch (error) {
    console.error('加载信用评分失败:', error)
  } finally {
    loading.value = false
  }
}

const refreshScore = async () => {
  refreshing.value = true
  try {
    assessment.value = await assessCredit()
    alert('信用评估完成')
    await loadHistory()
  } catch (error) {
    console.error('重新评估失败:', error)
    alert('重新评估失败')
  } finally {
    refreshing.value = false
  }
}

const loadHistory = async () => {
  if (!assessment.value?.userId) return
  
  historyLoading.value = true
  try {
    historyList.value = await getUserAssessments(assessment.value.userId)
  } catch (error) {
    console.error('加载历史记录失败:', error)
  } finally {
    historyLoading.value = false
  }
}

const viewDetail = (row: CreditAssessment) => {
  currentDetail.value = row
  detailDialogVisible.value = true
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
  loadMyScore()
  loadHistory()
})

    return { __jsx: () => (
<div className={"vs-gpefmq p-5"}><Card className={"mb-5"}><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >我的信用评分</CardTitle>
<Button loading={refreshing.value} onClick={refreshScore}><RefreshCw className={"w-4 h-4 mr-2"} />
 重新评估 </Button></div></CardHeader>
<CardContent ><div className={"flex justify-center items-center py-10"}><svg className={"animate-spin h-8 w-8 text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>
null
null</CardContent></Card>
<Card className={"mb-5"}><CardHeader ><CardTitle >信用等级说明</CardTitle></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"border-b bg-muted/50"}><th className={"p-3 text-center text-sm font-medium w-28"}>信用等级</th>
<th className={"p-3 text-left text-sm font-medium"}>等级描述</th>
<th className={"p-3 text-center text-sm font-medium w-36"}>分数范围</th></tr></thead>
<tbody >{(creditLevels)?.map((level) => (<tr className={"border-b hover:bg-muted/50"} key={level.level}><td className={"p-3 text-center"}><Badge style={[{ backgroundColor: getCreditLevelColor(level.level), color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{level.level}</Badge></td>
<td className={"p-3 text-sm"}>{level.description}</td>
<td className={"p-3 text-sm text-center"}>{level.min}
 - 
{level.max}</td></tr>))}</tbody></table></div></CardContent></Card>
<Card className={"mb-5"}><CardHeader ><CardTitle >评估历史</CardTitle></CardHeader>
<CardContent ><div className={"flex justify-center items-center py-10"}><svg className={"animate-spin h-8 w-8 text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>
null</CardContent></Card>
<Dialog ><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >评估详情</DialogTitle></DialogHeader>
<div className={"py-4"}><div className={"grid grid-cols-2 gap-4 mb-4"}><div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>评估ID</div>
<div className={"px-4 py-3 text-sm flex-1"}>{currentDetail.value?.id}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>信用评分</div>
<div className={"px-4 py-3 text-sm flex-1"}><span style={[{ color: getCreditLevelColor(currentDetail.value?.creditLevel), fontWeight: 'bold' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{currentDetail.value?.creditScore}</span></div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>信用等级</div>
<div className={"px-4 py-3 text-sm flex-1"}><Badge style={[{ backgroundColor: getCreditLevelColor(currentDetail.value?.creditLevel), color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{currentDetail.value?.creditLevel}</Badge></div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>风险等级</div>
<div className={"px-4 py-3 text-sm flex-1"}><Badge style={[{ backgroundColor: getRiskLevelColor(currentDetail.value?.riskLevel), color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{getRiskLevelText(currentDetail.value?.riskLevel)}</Badge></div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>评估时间</div>
<div className={"px-4 py-3 text-sm flex-1"}>{formatDateTime(currentDetail.value?.assessedAt)}</div></div>
<div className={"flex border rounded-md"}><div className={"bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28"}>有效期至</div>
<div className={"px-4 py-3 text-sm flex-1"}>{formatDate(currentDetail.value?.validUntil)}</div></div></div>
<hr className={"my-4 border-border"} />
<div ><h4 className={"mb-2 text-sm font-medium text-foreground"}>评估数据</h4>
<pre className={"bg-muted p-4 rounded-md overflow-x-auto text-xs leading-relaxed"}>{formatAssessmentData(currentDetail.value?.assessmentData)}</pre></div></div></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
