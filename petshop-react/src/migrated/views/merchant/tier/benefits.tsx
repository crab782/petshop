// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/tier/benefits.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCard, ElEmpty, ElOption, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { getTierBenefits, TIER_LEVELS } from '@/api/merchant/merchant-tier'
import { ElMessage } from '@/migration/compat/element'
import './benefits.migrated.css'

export const Benefits = BenefitsPage
export default function BenefitsPage() {
  const __vm = useCompatSetup(() => {
const selectedTier = ref('GOLD')
const benefits = ref<any[]>([])

const fetchBenefits = async () => {
  try {
    const response = await getTierBenefits(selectedTier.value)
    benefits.value = response.data || []
  } catch (error) {
    ElMessage.error('获取权益列表失败')
  }
}

onMounted(() => {
  fetchBenefits()
})

    return { __jsx: () => (
<div className={"vs-1jortq tier-benefits-container"}><ElCard vSlotHeader={({ row }) => (<><div className={"card-header"}><span >分层权益管理</span>
<ElSelect placeholder={"选择分层等级"} onChange={fetchBenefits}>{(TIER_LEVELS)?.map((tier) => (<ElOption key={tier.level} label={tier.name} value={tier.level} />))}</ElSelect></div></>)}><ElTable data={benefits.value} border={true} stripe={true}><ElTableColumn prop={"benefitName"} label={"权益名称"} width={"180"} />
<ElTableColumn prop={"benefitType"} label={"权益类型"} width={"150"} vSlotDefault={({ row }) => (<>{row.benefitTypeName || row.benefitType}</>)} />
<ElTableColumn prop={"benefitDescription"} label={"权益描述"} />
<ElTableColumn prop={"benefitValue"} label={"权益值"} width={"120"} />
<ElTableColumn prop={"sortOrder"} label={"排序"} width={"80"} />
<ElTableColumn label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={row.isActive ? 'success' : 'info'}>{row.isActive ? '启用' : '禁用'}</ElTag></>)} /></ElTable>
null</ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
