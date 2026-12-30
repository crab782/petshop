// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/application/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElCollapse, ElCollapseItem, ElDivider, ElIcon, ElRow, ElTimeline, ElTimelineItem } from '@/migration/compat/element'
import { useRouter } from '@/migration/compat/router'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const { Shop, OfficeBuilding, Connection, Clock, DocumentChecked, Check, Promotion } = ElementPlusIcons

const router = useRouter()

const processSteps = [
  {
    timestamp: '步骤 1',
    title: '选择商户类型',
    description: '根据您的实际情况选择合适的商户类型',
    icon: Clock,
  },
  {
    timestamp: '步骤 2',
    title: '填写申请信息',
    description: '如实填写商户信息和联系方式',
    icon: DocumentChecked,
  },
  {
    timestamp: '步骤 3',
    title: '提交审核',
    description: '提交申请后等待平台审核',
    icon: Promotion,
  },
  {
    timestamp: '步骤 4',
    title: '审核通过',
    description: '审核通过后即可登录商家后台',
    icon: Check,
  },
]

const faqs = [
  {
    question: '审核需要多长时间？',
    answer: '通常情况下，我们会在 1-3 个工作日内完成审核。如遇节假日或申请高峰期，审核时间可能会有所延长。',
  },
  {
    question: '申请被拒绝了怎么办？',
    answer: '如果申请被拒绝，您会收到拒绝原因的说明。您可以根据拒绝原因修改信息后重新提交申请。',
  },
  {
    question: '可以修改已提交的申请吗？',
    answer: '在审核通过之前，您可以撤回申请并修改信息后重新提交。审核通过后，如需修改信息请联系客服。',
  },
  {
    question: '入驻需要缴费吗？',
    answer: '入驻申请本身是免费的。平台会根据您选择的服务类型收取相应的服务费用，具体费用标准请咨询客服。',
  },
  {
    question: '如何查询申请进度？',
    answer: '您可以在"申请进度查询"页面查看您的申请状态和审核进度。',
  },
]

const goToApplication = (type: string) => {
  router.push(`/merchant/application/${type}`)
}

const goToStatus = () => {
  router.push('/merchant/application/status')
}

const goToHome = () => {
  router.push('/merchant/home')
}

    return { __jsx: () => (
<div className={"vs-7mojtg merchant-application-home"}><div className={"header"}><h1 >商家入驻申请</h1>
<p className={"subtitle"}>选择适合您的商户类型，开启您的线上经营之旅</p></div>
<div className={"type-cards"}><ElRow gutter={24} justify={"center"}><ElCol xs={24} sm={24} md={8} lg={8}><ElCard className={"type-card"} shadow={"hover"} onClick={(e) => { goToApplication('individual') }}><div className={"card-icon"}><ElIcon size={48}><Shop  /></ElIcon></div>
<h3 className={"card-title"}>个体工商户</h3>
<p className={"card-description"}> 适合个人经营的小规模商家，如个人工作室、小店铺等 </p>
<ElDivider  />
<div className={"card-requirements"}><h4 >申请要求：</h4>
<ul ><li >年满 18 周岁的中国公民</li>
<li >具有完全民事行为能力</li>
<li >提供有效身份证明</li>
<li >有固定的经营场所</li></ul></div>
<div className={"card-footer"}><ElButton type={"primary"} round={true}>立即申请</ElButton></div></ElCard></ElCol>
<ElCol xs={24} sm={24} md={8} lg={8}><ElCard className={"type-card"} shadow={"hover"} onClick={(e) => { goToApplication('enterprise') }}><div className={"card-icon"}><ElIcon size={48}><OfficeBuilding  /></ElIcon></div>
<h3 className={"card-title"}>企业商户</h3>
<p className={"card-description"}> 适合公司制企业，具有完整的组织架构和规范的管理制度 </p>
<ElDivider  />
<div className={"card-requirements"}><h4 >申请要求：</h4>
<ul ><li >依法注册的企业法人</li>
<li >提供营业执照</li>
<li >提供法人身份证明</li>
<li >有固定的经营场所</li>
<li >具备相关经营许可证</li></ul></div>
<div className={"card-footer"}><ElButton type={"primary"} round={true}>立即申请</ElButton></div></ElCard></ElCol>
<ElCol xs={24} sm={24} md={8} lg={8}><ElCard className={"type-card"} shadow={"hover"} onClick={(e) => { goToApplication('chain') }}><div className={"card-icon"}><ElIcon size={48}><Connection  /></ElIcon></div>
<h3 className={"card-title"}>连锁品牌</h3>
<p className={"card-description"}> 适合拥有多个门店的连锁品牌，统一管理，规模经营 </p>
<ElDivider  />
<div className={"card-requirements"}><h4 >申请要求：</h4>
<ul ><li >拥有 2 家及以上直营门店</li>
<li >具有统一的品牌形象</li>
<li >提供品牌注册证明</li>
<li >有完善的管理体系</li>
<li >提供各门店经营资质</li></ul></div>
<div className={"card-footer"}><ElButton type={"primary"} round={true}>立即申请</ElButton></div></ElCard></ElCol></ElRow></div>
<div className={"process-section"}><h2 >入驻流程</h2>
<ElTimeline className={"process-timeline"}>{(processSteps)?.map((item, index) => (<ElTimelineItem key={index} timestamp={item.timestamp} placement={"top"} icon={item.icon} color={"#409EFF"}><ElCard ><h4 >{item.title}</h4>
<p >{item.description}</p></ElCard></ElTimelineItem>))}</ElTimeline></div>
<div className={"faq-section"}><h2 >常见问题</h2>
<ElCollapse >{(faqs)?.map((faq, index) => (<ElCollapseItem key={index} title={faq.question} name={index}><p >{faq.answer}</p></ElCollapseItem>))}</ElCollapse></div>
<div className={"action-bar"}><ElButton onClick={goToStatus}>查看申请进度</ElButton>
<ElButton type={"primary"} onClick={goToHome}>返回首页</ElButton></div></div>
    ) }
  })
  return __vm.__jsx()
}
