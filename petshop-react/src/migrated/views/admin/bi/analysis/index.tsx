// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/analysis/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElAlert, ElButton, ElCard, ElCol, ElIcon, ElRow, ElTag } from '@/migration/compat/element'
import { ref } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import './index.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const { DataAnalysis, TrendCharts: TrendChartsIcon, User, Shop: StoreIcon, ShoppingCart, Promotion, DataLine } = ElementPlusIcons

const router = useRouter()
const loading = ref(false)

const analysisPages = [
  {
    title: '用户行为分析',
    description: '用户路径桑基图、转化漏斗、留存率曲线、行为画像雷达图',
    icon: User,
    color: '#409EFF',
    path: '/admin/bi/analysis/users'
  },
  {
    title: '店铺运营分析',
    description: '店铺活动趋势、服务质量评分、健康度仪表盘、店铺对比',
    icon: StoreIcon,
    color: '#67C23A',
    path: '/admin/bi/analysis/shops'
  },
  {
    title: '商品销售分析',
    description: '销售趋势、库存周转热力图、利润分析、ABC 分类',
    icon: ShoppingCart,
    color: '#E6A23C',
    path: '/admin/bi/analysis/products'
  },
  {
    title: '营销效果分析',
    description: '活动参与统计、转化漏斗、ROI 对比、渠道效果雷达图',
    icon: Promotion,
    color: '#F56C6C',
    path: '/admin/bi/analysis/marketing'
  },
  {
    title: '多维度分析',
    description: '自定义维度组合、动态图表展示、方案保存、数据钻取',
    icon: DataLine,
    color: '#909399',
    path: '/admin/bi/analysis/multi-dimension'
  }
]

const handleNavigate = (path: string) => {
  router.push(path)
}

    return { __jsx: () => (
<div className={"vs-h7mlyv bi-analysis"}><h2 className={"page-title"}>数据分析中心</h2>
<ElRow className={"page-grid"} gutter={24}><ElCol span={24}><ElAlert title={"BI 分析中心"} description={"提供 5 个维度的数据分析页面，包含用户行为、店铺运营、商品销售、营销效果和多维度分析"} type={"info"} closable={false} show-icon={true} style={["margin-bottom: 24px;"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElCol>
<ElCol span={24}><ElCard shadow={"hover"} vSlotHeader={() => (<><div className={"card-header"}><span >分析页面导航</span>
<ElTag type={"info"}>共 5 个分析页面</ElTag></div></>)}><ElRow gutter={20}>{(analysisPages)?.map((page, index) => (<ElCol span={8} key={index}><ElCard className={"page-card"} shadow={"hover"} onClick={(e) => { handleNavigate(page.path) }} bodyStyle={{ padding: '20px' }}><div className={"page-card-content"}><div className={"page-icon"} style={[{ backgroundColor: page.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElIcon size={32}><DynamicComponent is={page.icon} /></ElIcon></div>
<h3 className={"page-title-inner"}>{page.title}</h3>
<p className={"page-description"}>{page.description}</p>
<ElButton className={"navigate-btn"} type={"primary"} link={true}> 进入分析 
<ElIcon ><DataLine  /></ElIcon></ElButton></div></ElCard></ElCol>))}</ElRow></ElCard></ElCol></ElRow></div>
    ) }
  })
  return __vm.__jsx()
}
