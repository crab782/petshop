// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/tier/statistics.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCard, ElCol, ElIcon, ElProgress, ElRow } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import { getTierStatistics, TIER_LEVELS, getTierLevelColor, getTierLevelName } from '@/api/merchant/merchant-tier'
import { ElMessage } from '@/migration/compat/element'
import './statistics.migrated.css'

export const Statistics = StatisticsPage
export default function StatisticsPage() {
  const __vm = useCompatSetup(() => {
const { User, Money, Top, Bottom } = ElementPlusIcons


const statistics = ref<any>({})

const fetchStatistics = async () => {
  try {
    const response = await getTierStatistics()
    statistics.value = response.data || {}
  } catch (error) {
    ElMessage.error('获取统计数据失败')
  }
}

const formatGmv = (gmv: number) => {
  if (!gmv) return '0'
  const wan = gmv / 10000
  return `${wan.toFixed(2)}万`
}

const getGmvPercentage = (gmv: number, total: number): number => {
  if (!total || !gmv) return 0
  return Math.round((gmv / total) * 100)
}

onMounted(() => {
  fetchStatistics()
})

    return { __jsx: () => (
<div className={"vs-2v3uv4 tier-statistics-container"}><ElRow gutter={16}><ElCol span={6}><ElCard shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >总商户数</span>
<ElIcon ><User  /></ElIcon></div></>)}><div className={"stat-value"}>{statistics.value?.totalMerchants || 0}</div></ElCard></ElCol>
<ElCol span={6}><ElCard shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >总月 GMV</span>
<ElIcon ><Money  /></ElIcon></div></>)}><div className={"stat-value"}>{formatGmv(statistics.value?.totalMonthlyGmv)}</div></ElCard></ElCol>
<ElCol span={6}><ElCard shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >本月升级</span>
<ElIcon ><Top  /></ElIcon></div></>)}><div className={"stat-value success"}>{statistics.value?.upgradeCountThisMonth || 0}</div></ElCard></ElCol>
<ElCol span={6}><ElCard shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >本月降级</span>
<ElIcon ><Bottom  /></ElIcon></div></>)}><div className={"stat-value danger"}>{statistics.value?.downgradeCountThisMonth || 0}</div></ElCard></ElCol></ElRow>
<ElRow gutter={16} style={["margin-top: 20px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCol span={12}><ElCard vSlotHeader={() => (<><span >分层商户分布</span></>)}>{statistics.value?.tierMerchantCount ? (<div className={"tier-distribution"}>{(statistics.value?.tierMerchantCount)?.map((count, tier) => (<div className={"tier-item"} key={tier}><div className={"tier-name"} style={[{ backgroundColor: getTierLevelColor(tier) }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{getTierLevelName(tier)}</div>
<div className={"tier-count"}>{count}
 家</div>
<div className={"tier-percent"}>{statistics.value?.tierPercentage?.[tier] || 0}
%</div></div>))}</div>) : null}</ElCard></ElCol>
<ElCol span={12}><ElCard vSlotHeader={() => (<><span >分层 GMV 分布</span></>)}>{statistics.value?.tierGmvSum ? (<div className={"gmv-distribution"}>{(statistics.value?.tierGmvSum)?.map((gmv, tier) => (<div className={"gmv-item"} key={tier}><span className={"tier-name"}>{getTierLevelName(tier)}</span>
<ElProgress percentage={getGmvPercentage(gmv, statistics.value?.totalMonthlyGmv)} strokeWidth={12} color={getTierLevelColor(tier)} />
<span className={"gmv-value"}>{formatGmv(gmv)}</span></div>))}</div>) : null}</ElCard></ElCol></ElRow>
<ElRow gutter={16} style={["margin-top: 20px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElCol span={24}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >平均佣金比例</span>
<span className={"commission-rate"}>{statistics.value?.avgCommissionRate || 0}
%</span></div></>)} /></ElCol></ElRow></div>
    ) }
  })
  return __vm.__jsx()
}
