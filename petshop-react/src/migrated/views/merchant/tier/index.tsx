// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/tier/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElDescriptions, ElDescriptionsItem, ElIcon, ElProgress, ElRow, ElTag } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import { getTierByMerchantId, TIER_LEVELS, getTierLevelColor, getTierLevelTagType } from '@/api/merchant/merchant-tier'
import { ElMessage } from '@/migration/compat/element'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const { Star } = ElementPlusIcons


const tierData = ref<any>(null)
const merchantId = 1

const fetchTierData = async () => {
  try {
    const response = await getTierByMerchantId(merchantId)
    tierData.value = response.data
  } catch (error) {
    ElMessage.error('获取分层信息失败')
  }
}

const formatGmv = (gmv: number) => {
  if (!gmv) return '0'
  return new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(gmv)
}

const getTierProgress = (tierLevel: string): number => {
  const tierIndex = TIER_LEVELS.findIndex(t => t.level === tierLevel)
  if (tierIndex === -1) return 0
  return ((tierIndex + 1) / TIER_LEVELS.length) * 100
}

const getNextTierGmv = (tierLevel: string): string => {
  const tierIndex = TIER_LEVELS.findIndex(t => t.level === tierLevel)
  if (tierIndex === -1 || tierIndex === TIER_LEVELS.length - 1) return '最高等级'
  const nextTier = TIER_LEVELS[tierIndex + 1]
  return nextTier.gmvMin >= 10000 ? `${nextTier.gmvMin / 10000}万` : `${nextTier.gmvMin}`
}

onMounted(() => {
  fetchTierData()
})

    return { __jsx: () => (
<div className={"vs-qyjcyk merchant-tier-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >商户分层查看</span>
<ElButton type={"primary"} onClick={fetchTierData}>刷新</ElButton></div></>)}>{tierData.value ? (<ElDescriptions column={2} border={true}><ElDescriptionsItem label={"商户名称"}>{tierData.value?.merchantName}</ElDescriptionsItem>
<ElDescriptionsItem label={"分层等级"}><ElTag type={getTierLevelTagType(tierData.value?.tierLevel)}>{tierData.value?.tierLevelName}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"月 GMV"}>{formatGmv(tierData.value?.monthlyGmv)}</ElDescriptionsItem>
<ElDescriptionsItem label={"流量倾斜"}>{tierData.value?.trafficBoost}
%</ElDescriptionsItem>
<ElDescriptionsItem label={"佣金比例"}>{tierData.value?.commissionRate}
%</ElDescriptionsItem>
<ElDescriptionsItem label={"分层开始时间"}>{tierData.value?.tierStartTime}</ElDescriptionsItem>
<ElDescriptionsItem label={"自动升级"}><ElTag type={tierData.value?.autoUpgrade ? 'success' : 'info'}>{tierData.value?.autoUpgrade ? '开启' : '关闭'}</ElTag></ElDescriptionsItem>
<ElDescriptionsItem label={"自动降级"}><ElTag type={tierData.value?.autoDowngrade ? 'success' : 'info'}>{tierData.value?.autoDowngrade ? '开启' : '关闭'}</ElTag></ElDescriptionsItem></ElDescriptions>) : null}
{tierData.value && tierData.value?.benefits && tierData.value?.benefits.length > 0 ? (<div className={"benefits-section"}><h3 >当前分层权益</h3>
<ElRow gutter={16}>{(tierData.value?.benefits)?.map((benefit) => (<ElCol key={benefit.id} span={8}><ElCard className={"benefit-card"} shadow={"hover"} vSlotHeader={() => (<><div className={"benefit-header"}><ElIcon ><Star  /></ElIcon>
<span >{benefit.benefitName}</span></div></>)}><p >{benefit.benefitDescription}</p>
<p className={"benefit-value"}>权益值：
{benefit.benefitValue}</p></ElCard></ElCol>))}</ElRow></div>) : null}
{tierData.value ? (<div className={"tier-progress"}><h3 >分层进度</h3>
<ElProgress percentage={getTierProgress(tierData.value?.tierLevel)} strokeWidth={20} format={() => `${tierData.tierLevelName} (${tierData.monthlyGmv} / ${getNextTierGmv(tierData.tierLevel)})`} />
<div className={"tier-levels"}>{(TIER_LEVELS)?.map((tier) => (<div key={tier.level} className={cn("", ['tier-item', { active: tier.level === tierData.value?.tierLevel }])} style={[{ backgroundColor: getTierLevelColor(tier.level) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{tier.name}</div>))}</div></div>) : null}</ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
