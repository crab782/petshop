// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/health-package/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCompat, ElDescriptions, ElDescriptionsItem, ElDialog, ElDivider, ElEmpty, ElIcon, ElProgress, ElTabPane, ElTabs, ElTag } from '@/migration/compat/element'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { getUserHealthPackages, type HealthPackage } from '@/api/medical'
import { ShoppingCart, Check, Clock, Coins, FileText } from '@/migration/compat/icons'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface PurchasedPackage {
  id: number
  packageId: number
  packageName: string
  purchaseDate: string
  expiryDate: string
  status: 'active' | 'used' | 'expired'
  usedTimes: number
  totalTimes: number
}

const loading = ref(false)
const healthPackages = ref<HealthPackage[]>([])
const activeTab = ref('available')

const purchasedPackages = ref<PurchasedPackage[]>([
  {
    id: 1,
    packageId: 1,
    packageName: '基础体检套餐',
    purchaseDate: '2025-11-15',
    expiryDate: '2026-11-14',
    status: 'active',
    usedTimes: 1,
    totalTimes: 5
  },
  {
    id: 2,
    packageId: 2,
    packageName: '疫苗接种套餐',
    purchaseDate: '2025-10-01',
    expiryDate: '2026-09-30',
    status: 'active',
    usedTimes: 2,
    totalTimes: 3
  }
])

const purchaseDialogVisible = ref(false)
const selectedPackage = ref<HealthPackage | null>(null)
const packageDetailVisible = ref(false)

const fetchHealthPackages = async () => {
  loading.value = true
  try {
    const res = await getUserHealthPackages()
    // request.ts拦截器已解包，res直接是数据数组
    healthPackages.value = res || []
  } catch {
    ElMessage.error('获取健康套餐失败')
  } finally {
    loading.value = false
  }
}

const handlePurchase = (pkg: HealthPackage) => {
  selectedPackage.value = pkg
  purchaseDialogVisible.value = true
}

const handleViewDetail = (pkg: HealthPackage) => {
  selectedPackage.value = pkg
  packageDetailVisible.value = true
}

const confirmPurchase = async () => {
  if (!selectedPackage.value) return
  
  try {
    await ElMessageBox.confirm(
      `确认购买${selectedPackage.value.name}？价格：¥${selectedPackage.value.price}`,
      '购买确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    ElMessage.success('购买成功，请在"我的套餐"中查看')
    purchaseDialogVisible.value = false
    selectedPackage.value = null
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
    case 'used':
      return 'info'
    case 'expired':
      return 'danger'
    default:
      return 'info'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'active':
      return '使用中'
    case 'used':
      return '已用完'
    case 'expired':
      return '已过期'
    default:
      return status
  }
}

const getUsageProgress = (pkg: PurchasedPackage) => {
  return (pkg.usedTimes / pkg.totalTimes) * 100
}

const parsePackageContent = (content: string) => {
  if (!content) return []
  return content.split('\n').filter(item => item.trim())
}

const discountRate = computed(() => {
  return (pkg: HealthPackage) => {
    if (!pkg.originalPrice || pkg.originalPrice <= 0) return 0
    return Math.round((1 - pkg.price / pkg.originalPrice) * 10)
  }
})

onMounted(() => {
  fetchHealthPackages()
})

    return { __jsx: () => (
<div className={"vs-ms6ms4 health-package-page"}><div className={"page-header"}><h1 className={"page-title"}>健康套餐</h1>
<p className={"page-description"}>为宠物选择适合的健康检查套餐</p></div>
<div className={"container"}><ElTabs className={"package-tabs"} modelValue={activeTab.value} onUpdate={(v) => { activeTab.value = v }}><ElTabPane label={"可选套餐"} name={"available"} />
<ElTabPane label={"我的套餐"} name={"purchased"} /></ElTabs>
<div className={"tab-content"} loading={loading.value}><><div className={"packages-grid"}>{(healthPackages.value)?.map((pkg) => (<ElCard className={"package-card"} key={pkg.id} shadow={"hover"}><div className={"package-header"}><h3 className={"package-name"}>{pkg.name}</h3>
{pkg.originalPrice && pkg.originalPrice > pkg.price ? (<ElTag type={"danger"} size={"small"}> 省
{Math.round((1 - pkg.price / pkg.originalPrice) * 100)}
% </ElTag>) : null}</div>
<div className={"package-description"}>{pkg.description || '暂无描述'}</div>
<div className={"package-info"}><div className={"info-item"}><ElIcon ><Clock  /></ElIcon>
<span >有效期：
{pkg.validDays}
天</span></div>
<div className={"info-item"}><ElIcon ><ElCompat __tag="Document"></ElCompat></ElIcon>
<span >包含：
{parsePackageContent(pkg.content).length}
 项服务</span></div></div>
<ElDivider  />
<div className={"package-content"}><div className={"content-title"}>套餐内容</div>
<ul className={"content-list"}>{(parsePackageContent(pkg.content).slice(0, 3))?.map((item, index) => (<li key={index}><ElIcon color={"#4CAF50"}><Check  /></ElIcon>
 
{item}</li>))}</ul>
{parsePackageContent(pkg.content).length > 3 ? (<ElButton type={"text"} onClick={(e) => { handleViewDetail(pkg) }}> 查看更多 </ElButton>) : null}</div>
<div className={"package-footer"}><div className={"package-price"}><span className={"price-symbol"}>¥</span>
<span className={"price-value"}>{pkg.price}</span>
{pkg.originalPrice && pkg.originalPrice > pkg.price ? (<span className={"original-price"}> ¥
{pkg.originalPrice}</span>) : null}</div>
<ElButton type={"primary"} round={true} icon={ShoppingCart} onClick={(e) => { handlePurchase(pkg) }}> 立即购买 </ElButton></div></ElCard>))}
{healthPackages.value?.length === 0 && !loading.value ? (<ElEmpty description={"暂无可选套餐"} />) : null}</div></>
<><div className={"purchased-packages"}>{(purchasedPackages.value)?.map((pkg) => (<ElCard className={"purchased-card"} key={pkg.id}><div className={"purchased-header"}><div className={"purchased-info"}><h3 className={"package-name"}>{pkg.packageName}</h3>
<ElTag type={getStatusTagType(pkg.status)}>{getStatusText(pkg.status)}</ElTag></div>
<div className={"purchased-dates"}><div className={"date-item"}><span className={"date-label"}>购买日期</span>
<span className={"date-value"}>{pkg.purchaseDate}</span></div>
<div className={"date-item"}><span className={"date-label"}>有效期至</span>
<span className={"date-value"}>{pkg.expiryDate}</span></div></div></div>
<div className={"purchased-body"}><div className={"usage-progress"}><div className={"usage-info"}><span >使用进度</span>
<span >{pkg.usedTimes}
 / 
{pkg.totalTimes}
 次</span></div>
<ElProgress percentage={getUsageProgress(pkg)} status={pkg.status === 'used' ? 'success' : undefined} /></div>
<div className={"purchased-actions"}><ElButton type={"primary"} size={"small"} round={true}> 预约使用 </ElButton>
<ElButton size={"small"} round={true}> 查看详情 </ElButton>
{pkg.status === 'active' ? (<ElButton type={"danger"} size={"small"} round={true}> 转赠他人 </ElButton>) : null}</div></div></ElCard>))}
{purchasedPackages.value?.length === 0 ? (<ElEmpty description={"暂无购买的套餐"} />) : null}</div></></div></div>
<ElDialog modelValue={purchaseDialogVisible.value} onUpdate={(v) => { purchaseDialogVisible.value = v }} title={"购买套餐"} width={"500px"} vSlotFooter={() => (<><ElButton onClick={(e) => { purchaseDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={confirmPurchase}>确定购买</ElButton></>)}>{selectedPackage.value ? (<div className={"purchase-dialog"}><div className={"purchase-info"}><h3 >{selectedPackage.value?.name}</h3>
<p className={"purchase-description"}>{selectedPackage.value?.description}</p>
<ElDivider  />
<div className={"purchase-details"}><div className={"detail-item"}><span className={"detail-label"}>套餐价格</span>
<span className={"detail-value price"}>¥
{selectedPackage.value?.price}</span></div>
<div className={"detail-item"}><span className={"detail-label"}>原价</span>
{selectedPackage.value?.originalPrice ? (<span className={"detail-value original"}> ¥
{selectedPackage.value?.originalPrice}</span>) : null}</div>
<div className={"detail-item"}><span className={"detail-label"}>有效期</span>
<span className={"detail-value"}>{selectedPackage.value?.validDays}
天</span></div></div>
<ElDivider  />
<div className={"purchase-content"}><div className={"content-title"}>套餐内容</div>
<ul className={"content-list"}>{(parsePackageContent(selectedPackage.value?.content))?.map((item, index) => (<li key={index}><ElIcon color={"#4CAF50"}><Check  /></ElIcon>
 
{item}</li>))}</ul></div></div></div>) : null}</ElDialog>
<ElDialog modelValue={packageDetailVisible.value} onUpdate={(v) => { packageDetailVisible.value = v }} title={selectedPackage.value?.name} width={"600px"} vSlotFooter={() => (<><ElButton onClick={(e) => { packageDetailVisible.value = false }}>关闭</ElButton>
<ElButton type={"primary"} onClick={(e) => { handlePurchase(selectedPackage.value!) }}>立即购买</ElButton></>)}>{selectedPackage.value ? (<div className={"detail-dialog"}><div className={"detail-header"}><div className={"detail-price"}><span className={"price-symbol"}>¥</span>
<span className={"price-value"}>{selectedPackage.value?.price}</span>
{selectedPackage.value?.originalPrice && selectedPackage.value?.originalPrice > selectedPackage.value?.price ? (<span className={"original-price"}> ¥
{selectedPackage.value?.originalPrice}</span>) : null}</div>
{selectedPackage.value?.originalPrice && selectedPackage.value?.originalPrice > selectedPackage.value?.price ? (<ElTag type={"danger"}> 省
{Math.round((1 - selectedPackage.value?.price / selectedPackage.value?.originalPrice) * 100)}
% </ElTag>) : null}</div>
<ElDescriptions column={1} border={true}><ElDescriptionsItem label={"套餐名称"}>{selectedPackage.value?.name}</ElDescriptionsItem>
<ElDescriptionsItem label={"有效期"}>{selectedPackage.value?.validDays}
天</ElDescriptionsItem>
<ElDescriptionsItem label={"套餐描述"}>{selectedPackage.value?.description || '无'}</ElDescriptionsItem></ElDescriptions>
<div className={"detail-content"}><h4 >套餐内容</h4>
<ul className={"content-list"}>{(parsePackageContent(selectedPackage.value?.content))?.map((item, index) => (<li key={index}><ElIcon color={"#4CAF50"}><Check  /></ElIcon>
 
{item}</li>))}</ul></div></div>) : null}</ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
