// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/kyc/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElDivider, ElIcon, ElRow, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { ElMessage } from '@/migration/compat/element'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import { getKYCByMerchantId } from '@/api/merchant/merchant-kyc'
import { useMerchantStore } from '@/stores/merchant'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const { User, Avatar, FirstAidKit } = ElementPlusIcons

const router = useRouter()
const loading = ref(false)
const kycRecords = ref<any[]>([])

const merchantId = useMerchantStore.getState().merchantInfo?.id || 1

const getKycTypeName = (type: string) => {
  const map: Record<string, string> = {
    legal: '法人认证',
    operator: '运营管理员认证',
    vet: '兽医认证'
  }
  return map[type] || type
}

const getKycStatusType = (type: string) => {
  const status = getKycStatusByType(type)
  if (status === 'approved') return 'success'
  if (status === 'rejected') return 'danger'
  return 'warning'
}

const getKycStatusByType = (type: string) => {
  const record = kycRecords.value.find(r => r.kycType === type)
  return record ? record.status : 'pending'
}

const getKycStatusText = (type: string) => {
  const status = getKycStatusByType(type)
  const map: Record<string, string> = {
    pending: '未认证',
    approved: '已认证',
    rejected: '已拒绝'
  }
  return map[status] || '未认证'
}

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  }
  return map[status] || 'info'
}

const goToKYC = (type: string) => {
  const routeMap: Record<string, string> = {
    legal: '/merchant/kyc/legal',
    operator: '/merchant/kyc/operator',
    vet: '/merchant/kyc/vet'
  }
  router.push(routeMap[type] || '/merchant/kyc')
}

const viewDetail = (row: any) => {
  ElMessage.info(`查看认证详情：${row.id}`)
}

const loadKycRecords = async () => {
  loading.value = true
  try {
    const res: any = await getKYCByMerchantId(merchantId)
    const payload = res?.code === 200 ? res.data : res?.data ?? res
    kycRecords.value = Array.isArray(payload) ? payload : Array.isArray(payload?.list) ? payload.list : []
  } catch (error) {
    ElMessage.error('加载认证记录失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadKycRecords()
})

    return { __jsx: () => (
<div className={"vs-nbqm9b kyc-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >KYC 实名认证</span></div></>)}><ElRow className={"kyc-type-cards"} gutter={20}><ElCol span={8}><ElCard className={"kyc-type-card"} shadow={"hover"} onClick={(e) => { goToKYC('legal') }}><div className={"kyc-icon"}><ElIcon size={48}><User  /></ElIcon></div>
<h3 >法人认证</h3>
<p >完成企业法人实名认证，解锁全部经营权限</p>
<ElTag type={getKycStatusType('legal')}>{getKycStatusText('legal')}</ElTag></ElCard></ElCol>
<ElCol span={8}><ElCard className={"kyc-type-card"} shadow={"hover"} onClick={(e) => { goToKYC('operator') }}><div className={"kyc-icon"}><ElIcon size={48}><Avatar  /></ElIcon></div>
<h3 >运营管理员认证</h3>
<p >店铺运营管理人员实名认证</p>
<ElTag type={getKycStatusType('operator')}>{getKycStatusText('operator')}</ElTag></ElCard></ElCol>
<ElCol span={8}><ElCard className={"kyc-type-card"} shadow={"hover"} onClick={(e) => { goToKYC('vet') }}><div className={"kyc-icon"}><ElIcon size={48}><FirstAidKit  /></ElIcon></div>
<h3 >兽医认证</h3>
<p >执业兽医资格认证，提供专业医疗服务</p>
<ElTag type={getKycStatusType('vet')}>{getKycStatusText('vet')}</ElTag></ElCard></ElCol></ElRow>
<ElDivider  />
<div className={"kyc-records"}><h3 >认证记录</h3>
<ElTable data={kycRecords.value} loading={loading.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn prop={"kycType"} label={"认证类型"} width={"150"} vSlotDefault={({ row }) => (<>{getKycTypeName(row.kycType)}</>)} />
<ElTableColumn prop={"legalName"} label={"姓名"} width={"120"} />
<ElTableColumn prop={"idCardNumber"} label={"身份证号"} width={"200"} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={getStatusType(row.status)}>{row.statusText}</ElTag></>)} />
<ElTableColumn prop={"submissionTime"} label={"提交时间"} width={"180"} />
<ElTableColumn prop={"reviewTime"} label={"审核时间"} width={"180"} />
<ElTableColumn label={"操作"} width={"150"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} link={true} onClick={(e) => { viewDetail(row) }}>查看详情</ElButton></>)} /></ElTable></div></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
