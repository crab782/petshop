// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/pms/analysis/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import { ElCard, ElCol, ElIcon, ElRow } from '@/migration/compat/element'
import { ref } from '@/migration/compat'
const { TrendCharts, DataAnalysis, User, Money } = ElementPlusIcons
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const stats = ref({
  totalAppointments: 1258,
  completedAppointments: 1180,
  totalRevenue: 458900,
  avgSatisfaction: 4.8
})

const chartOptions = {
  x: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
  appointments: [120, 132, 101, 134, 90, 230, 210],
  revenue: [220, 182, 191, 234, 290, 330, 310]
}

    return { __jsx: () => (
<div className={"vs-q6qm3z pms-analysis-overview"}><ElRow className={"mb-4"} gutter={16}><ElCol span={6}><ElCard shadow={"hover"}><div className={"stat-card"}><div className={"stat-icon bg-blue-100 text-blue-600"}><ElIcon size={32}><TrendCharts  /></ElIcon></div>
<div className={"stat-info"}><div className={"stat-label"}>本月预约总数</div>
<div className={"stat-value"}>{stats.value?.totalAppointments}</div></div></div></ElCard></ElCol>
<ElCol span={6}><ElCard shadow={"hover"}><div className={"stat-card"}><div className={"stat-icon bg-green-100 text-green-600"}><ElIcon size={32}><DataAnalysis  /></ElIcon></div>
<div className={"stat-info"}><div className={"stat-label"}>本月完成数</div>
<div className={"stat-value"}>{stats.value?.completedAppointments}</div></div></div></ElCard></ElCol>
<ElCol span={6}><ElCard shadow={"hover"}><div className={"stat-card"}><div className={"stat-icon bg-yellow-100 text-yellow-600"}><ElIcon size={32}><Money  /></ElIcon></div>
<div className={"stat-info"}><div className={"stat-label"}>本月总收入</div>
<div className={"stat-value"}>¥
{(stats.value?.totalRevenue / 10000).toFixed(2)}
万</div></div></div></ElCard></ElCol>
<ElCol span={6}><ElCard shadow={"hover"}><div className={"stat-card"}><div className={"stat-icon bg-purple-100 text-purple-600"}><ElIcon size={32}><User  /></ElIcon></div>
<div className={"stat-info"}><div className={"stat-label"}>平均评分</div>
<div className={"stat-value"}>{stats.value?.avgSatisfaction}</div></div></div></ElCard></ElCol></ElRow>
<ElRow gutter={16}><ElCol span={12}><ElCard shadow={"never"} vSlotHeader={() => (<><span className={"title"}>预约趋势</span></>)}><div className={"chart-placeholder"}>{(chartOptions.appointments)?.map((value, index) => (<div className={"chart-bar"} key={index} style={[{ height: `${value * 2}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{chartOptions.x[index]}</div>))}</div></ElCard></ElCol>
<ElCol span={12}><ElCard shadow={"never"} vSlotHeader={() => (<><span className={"title"}>营收趋势</span></>)}><div className={"chart-placeholder"}>{(chartOptions.revenue)?.map((value, index) => (<div className={"chart-bar"} key={index} style={[{ height: `${value}px` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{chartOptions.x[index]}</div>))}</div></ElCard></ElCol></ElRow></div>
    ) }
  })
  return __vm.__jsx()
}
