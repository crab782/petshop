// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/insurance/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElAlert, ElButton, ElCard, ElCompat, ElDescriptions, ElDescriptionsItem, ElDialog, ElDivider, ElEmpty, ElIcon, ElStep, ElSteps, ElTabPane, ElTabs, ElTag } from '@/migration/compat/element'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { getUserInsurances, type Insurance } from '@/api/medical'
import { Stethoscope, FileText, Phone, CircleCheck, Coins, HelpCircle } from '@/migration/compat/icons'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { CheckCircle, Money } from '@/migration/compat/icons'
import { DynamicComponent } from '@/migration/compat/jsx'




export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface UserInsurance {
  id: number
  insuranceId: number
  insuranceName: string
  insuranceCompany: string
  policyNumber: string
  petName: string
  coverage: string[]
  startDate: string
  endDate: string
  premium: number
  status: 'active' | 'expired' | 'pending'
}

const loading = ref(false)
const insurances = ref<Insurance[]>([])
const activeTab = ref('available')

const userInsurances = ref<UserInsurance[]>([
  {
    id: 1,
    insuranceId: 1,
    insuranceName: '宠物综合保险基础版',
    insuranceCompany: '平安保险',
    policyNumber: 'P2025110001',
    petName: '小白',
    coverage: ['意外医疗', '疾病治疗', '第三者责任'],
    startDate: '2025-06-01',
    endDate: '2026-05-31',
    premium: 999,
    status: 'active'
  }
])

const purchaseDialogVisible = ref(false)
const selectedInsurance = ref<Insurance | null>(null)
const detailDialogVisible = ref(false)
const claimDialogVisible = ref(false)

const fetchInsurances = async () => {
  loading.value = true
  try {
    const res = await getUserInsurances()
    // request.ts拦截器已解包，res直接是数据数组
    insurances.value = res || []
  } catch {
    ElMessage.error('获取保险产品失败')
  } finally {
    loading.value = false
  }
}

const handlePurchase = (insurance: Insurance) => {
  selectedInsurance.value = insurance
  purchaseDialogVisible.value = true
}

const handleViewDetail = (insurance: Insurance) => {
  selectedInsurance.value = insurance
  detailDialogVisible.value = true
}

const handleClaim = () => {
  claimDialogVisible.value = true
}

const confirmPurchase = async () => {
  if (!selectedInsurance.value) return
  
  try {
    await ElMessageBox.confirm(
      `确认购买${selectedInsurance.value.name}？保费：¥${selectedInsurance.value.premium}/年`,
      '购买确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('购买成功，保单将在 1-3 个工作日内生效')
    purchaseDialogVisible.value = false
    selectedInsurance.value = null
  } catch (err: any) {
    if (err !== 'cancel') {
      ElMessage.error('购买失败')
    }
  }
}

const getStatusTagType = (status: string) => {
  switch (status) {
    case 'active':
      return 'success'
    case 'expired':
      return 'info'
    case 'pending':
      return 'warning'
    default:
      return 'info'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'active':
      return '保障中'
    case 'expired':
      return '已过期'
    case 'pending':
      return '待生效'
    default:
      return status
  }
}

const getDaysUntilExpiry = (endDate: string) => {
  const end = new Date(endDate)
  const now = new Date()
  const diff = end.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

const claimSupportInfo = [
  { icon: Phone, title: '客服电话', content: '400-888-8888', description: '工作日 9:00-18:00' },
  { icon: Document, title: '在线理赔', content: '提交材料', description: '24 小时在线申请' },
  { icon: CheckCircle, title: '理赔进度', content: '实时查询', description: '透明化理赔流程' },
  { icon: Money, title: '赔付时效', content: '3-5 工作日', description: '快速赔付到账' }
]

onMounted(() => {
  fetchInsurances()
})

    return { __jsx: () => (
<div className={"vs-708vbb insurance-page"}><div className={"page-header"}><h1 className={"page-title"}>保险管理</h1>
<p className={"page-description"}>为宠物提供全面的医疗保障</p></div>
<div className={"container"}><ElTabs className={"insurance-tabs"}><ElTabPane label={"可选保险"} name={"available"} />
<ElTabPane label={"我的保单"} name={"my-insurance"} />
<ElTabPane label={"理赔支持"} name={"claim-support"} /></ElTabs>
<div className={"tab-content"} loading={loading.value}><><div className={"insurances-grid"}>{(insurances.value)?.map((insurance) => (<ElCard className={"insurance-card"} key={insurance.id} shadow={"hover"}><div className={"insurance-header"}><div className={"insurance-logo"}><ElIcon size={40} color={"#4CAF50"}><ElCompat __tag="Shield"></ElCompat></ElIcon></div>
<div className={"insurance-info"}><h3 className={"insurance-name"}>{insurance.name}</h3>
<p className={"insurance-company"}>{insurance.description || '保险公司'}</p></div></div>
<div className={"insurance-coverage"}><div className={"coverage-title"}>保障范围</div>
<div className={"coverage-tags"}>{(insurance.coverage.slice(0, 4))?.map((item, index) => (<ElTag key={index} size={"small"} effect={"plain"}>{item}</ElTag>))}</div></div>
<ElDivider  />
<div className={"insurance-details"}><div className={"detail-item"}><span className={"detail-label"}>保费</span>
<span className={"detail-value price"}>¥
{insurance.premium}
/年</span></div>
<div className={"detail-item"}><span className={"detail-label"}>最高赔付</span>
<span className={"detail-value"}>¥
{insurance.maxCoverage}</span></div>
<div className={"detail-item"}><span className={"detail-label"}>免赔额</span>
<span className={"detail-value"}>¥
{insurance.deductible}</span></div>
<div className={"detail-item"}><span className={"detail-label"}>有效期</span>
<span className={"detail-value"}>{insurance.validDays}
天</span></div></div>
<div className={"insurance-age-limit"}><ElIcon ><ElCompat __tag="Question"></ElCompat></ElIcon>
<span >适用年龄：
{insurance.ageLimitMin}
-
{insurance.ageLimitMax}
岁</span></div>
<div className={"insurance-footer"}><ElButton type={"primary"} round={true} block={true} onClick={(e) => { handlePurchase(insurance) }}> 立即投保 </ElButton>
<ElButton round={true} block={true} onClick={(e) => { handleViewDetail(insurance) }}> 查看详情 </ElButton></div></ElCard>))}
<ElEmpty description={"暂无保险产品"} /></div></>
<><div className={"my-insurance"}>{(userInsurances.value)?.map((policy) => (<ElCard className={"policy-card"} key={policy.id}><div className={"policy-header"}><div className={"policy-status"}><ElTag type={getStatusTagType(policy.status)} size={"large"}>{getStatusText(policy.status)}</ElTag>
<div className={"policy-number"}> 保单号：
{policy.policyNumber}</div></div>
<div className={"policy-company"}><ElIcon size={32} color={"#4CAF50"}><ElCompat __tag="Shield"></ElCompat></ElIcon>
<span >{policy.insuranceCompany}</span></div></div>
<div className={"policy-body"}><div className={"policy-info"}><h3 className={"policy-name"}>{policy.insuranceName}</h3>
<div className={"policy-pet"}><span >被保宠物：
{policy.petName}</span></div></div>
<div className={"policy-dates"}><div className={"date-item"}><span className={"date-label"}>生效日期</span>
<span className={"date-value"}>{policy.startDate}</span></div>
<div className={"date-item"}><span className={"date-label"}>到期日期</span>
<span className={"date-value"}>{policy.endDate}</span></div>
<div className={"date-item"}><span className={"date-label"}>剩余天数</span>
<span className={"date-value highlight"}>{getDaysUntilExpiry(policy.endDate)}
天</span></div></div></div>
<ElDivider  />
<div className={"policy-coverage"}><div className={"coverage-title"}>保障范围</div>
<div className={"coverage-tags"}>{(policy.coverage)?.map((item, index) => (<ElTag key={index} size={"small"} effect={"plain"}>{item}</ElTag>))}</div></div>
<div className={"policy-premium"}><span className={"premium-label"}>保费</span>
<span className={"premium-value"}>¥
{policy.premium}</span></div>
<div className={"policy-actions"}><ElButton type={"primary"} round={true} onClick={handleClaim}> 申请理赔 </ElButton>
<ElButton round={true}> 下载保单 </ElButton>
<ElButton round={true}> 续保 </ElButton></div></ElCard>))}
<ElEmpty description={"暂无有效保单"} /></div></>
<><div className={"claim-support"}><ElCard className={"support-intro-card"} vSlotHeader={() => (<><h3 className={"card-title"}>理赔支持</h3></>)}><div className={"support-grid"}>{(claimSupportInfo)?.map((item, index) => (<div className={"support-item"} key={index}><div className={"support-icon"}><ElIcon size={40}><DynamicComponent is={item.icon} /></ElIcon></div>
<div className={"support-info"}><div className={"support-title"}>{item.title}</div>
<div className={"support-content"}>{item.content}</div>
<div className={"support-description"}>{item.description}</div></div></div>))}</div></ElCard>
<ElCard className={"claim-guide-card"} vSlotHeader={() => (<><h3 className={"card-title"}>理赔流程</h3></>)}><ElSteps direction={"vertical"} space={200}><ElStep title={"提交申请"} description={"在线提交理赔申请，上传所需材料"} />
<ElStep title={"材料审核"} description={"保险公司审核提交的材料"} />
<ElStep title={"审核通过"} description={"审核通过后，确认赔付金额"} />
<ElStep title={"赔付到账"} description={"赔付金额 3-5 个工作日内到账"} /></ElSteps></ElCard>
<ElCard className={"claim-materials-card"} vSlotHeader={() => (<><h3 className={"card-title"}>理赔所需材料</h3></>)}><ul className={"materials-list"}><li ><ElIcon color={"#4CAF50"}><ElCompat __tag="CheckCircle"></ElCompat></ElIcon>
<div ><strong >理赔申请书</strong>
<p >填写完整的理赔申请表</p></div></li>
<li ><ElIcon color={"#4CAF50"}><ElCompat __tag="CheckCircle"></ElCompat></ElIcon>
<div ><strong >保单原件</strong>
<p >有效的保险单证明文件</p></div></li>
<li ><ElIcon color={"#4CAF50"}><ElCompat __tag="CheckCircle"></ElCompat></ElIcon>
<div ><strong >身份证明</strong>
<p >被保险人身份证明文件</p></div></li>
<li ><ElIcon color={"#4CAF50"}><ElCompat __tag="CheckCircle"></ElCompat></ElIcon>
<div ><strong >医疗证明</strong>
<p >医院出具的诊断证明、病历、费用清单等</p></div></li>
<li ><ElIcon color={"#4CAF50"}><ElCompat __tag="CheckCircle"></ElCompat></ElIcon>
<div ><strong >费用发票</strong>
<p >医疗费用原始发票</p></div></li></ul></ElCard></div></></div></div>
<ElDialog title={"投保确认"} width={"600px"} vSlotFooter={() => (<><ElButton onClick={(e) => { purchaseDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={confirmPurchase}>确认投保</ElButton></>)}><div className={"purchase-dialog"}><div className={"purchase-header"}><ElIcon size={48} color={"#4CAF50"}><ElCompat __tag="Shield"></ElCompat></ElIcon>
<h3 >{selectedInsurance.value?.name}</h3></div>
<ElDescriptions column={1} border={true}><ElDescriptionsItem label={"保险公司"}>{selectedInsurance.value?.description}</ElDescriptionsItem>
<ElDescriptionsItem label={"保费"}>¥
{selectedInsurance.value?.premium}
/年</ElDescriptionsItem>
<ElDescriptionsItem label={"最高赔付"}>¥
{selectedInsurance.value?.maxCoverage}</ElDescriptionsItem>
<ElDescriptionsItem label={"免赔额"}>¥
{selectedInsurance.value?.deductible}</ElDescriptionsItem>
<ElDescriptionsItem label={"有效期"}>{selectedInsurance.value?.validDays}
天</ElDescriptionsItem></ElDescriptions>
<div className={"purchase-coverage"}><h4 >保障范围</h4>
<div className={"coverage-tags"}>{(selectedInsurance.value?.coverage)?.map((item, index) => (<ElTag key={index} effect={"plain"}>{item}</ElTag>))}</div></div>
<ElAlert title={"投保须知"} type={"info"} closable={false} show-icon={true}><ul ><li >请确保宠物年龄在
{selectedInsurance.value?.ageLimitMin}
-
{selectedInsurance.value?.ageLimitMax}
岁之间</li>
<li >保单将在支付成功后 1-3 个工作日内生效</li>
<li >请仔细阅读保险条款，了解免责条款</li></ul></ElAlert></div></ElDialog>
<ElDialog title={selectedInsurance.value?.name} width={"700px"} vSlotFooter={() => (<><ElButton onClick={(e) => { detailDialogVisible.value = false }}>关闭</ElButton>
<ElButton type={"primary"} onClick={(e) => { handlePurchase(selectedInsurance.value!) }}>立即投保</ElButton></>)}><div className={"detail-dialog"}><ElDescriptions column={2} border={true}><ElDescriptionsItem label={"保险名称"}>{selectedInsurance.value?.name}</ElDescriptionsItem>
<ElDescriptionsItem label={"保险公司"}>{selectedInsurance.value?.description}</ElDescriptionsItem>
<ElDescriptionsItem label={"保费"}>¥
{selectedInsurance.value?.premium}
/年</ElDescriptionsItem>
<ElDescriptionsItem label={"最高赔付"}>¥
{selectedInsurance.value?.maxCoverage}</ElDescriptionsItem>
<ElDescriptionsItem label={"免赔额"}>¥
{selectedInsurance.value?.deductible}</ElDescriptionsItem>
<ElDescriptionsItem label={"有效期"}>{selectedInsurance.value?.validDays}
天</ElDescriptionsItem>
<ElDescriptionsItem label={"适用年龄"}>{selectedInsurance.value?.ageLimitMin}
-
{selectedInsurance.value?.ageLimitMax}
岁</ElDescriptionsItem>
<ElDescriptionsItem label={"适用宠物类型"}>{selectedInsurance.value?.petType || '全品种'}</ElDescriptionsItem></ElDescriptions>
<div className={"detail-coverage"}><h4 >保障范围</h4>
<ul className={"coverage-list"}>{(selectedInsurance.value?.coverage)?.map((item, index) => (<li key={index}><ElIcon color={"#4CAF50"}><ElCompat __tag="CheckCircle"></ElCompat></ElIcon>
 
{item}</li>))}</ul></div></div></ElDialog>
<ElDialog title={"理赔申请"} width={"600px"} vSlotFooter={() => (<><ElButton onClick={(e) => { claimDialogVisible.value = false }}>关闭</ElButton>
<ElButton type={"primary"}>开始申请</ElButton></>)}><div className={"claim-dialog"}><ElAlert className={"mb-4"} title={"理赔提示"} type={"warning"} closable={false} show-icon={true}> 请确保您已准备好所有理赔材料，包括医疗证明、费用发票等。理赔申请提交后，我们将在 3-5 个工作日内完成审核。 </ElAlert>
<ElSteps direction={"vertical"} space={180}><ElStep title={"准备材料"} description={"收集所有理赔所需材料"} />
<ElStep title={"在线提交"} description={"上传材料并提交申请"} />
<ElStep title={"等待审核"} description={"保险公司审核材料"} />
<ElStep title={"赔付到账"} description={"审核通过后赔付"} /></ElSteps>
<div className={"claim-contact"}><h4 >需要帮助？</h4>
<p >如有任何疑问，请联系客服：</p>
<div className={"contact-info"}><ElIcon ><Phone  /></ElIcon>
<span >400-888-8888</span></div></div></div></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
