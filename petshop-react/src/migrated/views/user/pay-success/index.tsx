// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/pay-success/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElCompat, ElDialog, ElDivider, ElIcon, ElImage, ElRate, ElRow, ElTag } from '@/migration/compat/element'
import { ref, computed, onMounted } from '@/migration/compat'
import { getRoute, getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { CircleCheck, ShoppingBag, Home, Clock, ChevronRight, Star, Info } from '@/migration/compat/icons'
import { getOrderById, type OrderDetail, type Product, getProducts } from '@/api/user'
import { RecommendProductsDialog } from '@/components/business/RecommendProductsDialog'
import './index.migrated.css'
import { ElMessage } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const route = getRoute()
const router = getRouter()

const loading = ref(false)
const orderDetail = ref<OrderDetail | null>(null)
const recommendDialogVisible = ref(false)
const recommendProducts = ref<Product[]>([])
const packageDialogVisible = ref(false)
const selectedPackage = ref<'vaccine' | 'deworm' | null>(null)

const packages = ref({
  vaccine: [
    {
      id: 1,
      name: '基础疫苗套餐',
      description: '猫三联疫苗 + 狂犬疫苗',
      price: 299,
      originalPrice: 399,
      image: '💉',
      items: ['猫三联疫苗 x1', '狂犬疫苗 x1', '健康检查 x1']
    },
    {
      id: 2,
      name: '全面疫苗套餐',
      description: '猫三联疫苗 + 狂犬疫苗 + 体检',
      price: 499,
      originalPrice: 699,
      image: '🏥',
      items: ['猫三联疫苗 x3', '狂犬疫苗 x1', '全面体检 x1', '血常规检查 x1']
    },
    {
      id: 3,
      name: '幼猫疫苗套餐',
      description: '专为幼猫设计的疫苗方案',
      price: 399,
      originalPrice: 529,
      image: '🐱',
      items: ['猫三联疫苗 x3', '狂犬疫苗 x1', '驱虫服务 x1', '营养咨询 x1']
    }
  ],
  deworm: [
    {
      id: 4,
      name: '基础驱虫套餐',
      description: '体内驱虫 + 体外驱虫',
      price: 159,
      originalPrice: 199,
      image: '💊',
      items: ['体内驱虫药 x1', '体外驱虫滴剂 x1']
    },
    {
      id: 5,
      name: '季度驱虫套餐',
      description: '3 个月驱虫保护',
      price: 399,
      originalPrice: 597,
      image: '📅',
      items: ['体内驱虫药 x3', '体外驱虫滴剂 x3', '健康咨询 x1']
    },
    {
      id: 6,
      name: '年度驱虫套餐',
      description: '全年驱虫保护',
      price: 1299,
      originalPrice: 1988,
      image: '🛡️',
      items: ['体内驱虫药 x12', '体外驱虫滴剂 x12', '定期检查 x4', '健康档案 x1']
    }
  ]
})

const orderId = computed(() => Number(route.query.orderId) || Number(route.params.orderId))

const orderNo = computed(() => {
  return orderDetail.value?.orderNo || '-'
})

const paymentTime = computed(() => {
  if (!orderDetail.value?.payTime) return new Date().toLocaleString('zh-CN')
  return new Date(orderDetail.value.payTime).toLocaleString('zh-CN')
})

const paymentAmount = computed(() => {
  return orderDetail.value?.totalPrice || 0
})

const isLivePetOrder = computed(() => {
  return orderDetail.value?.orderType === 'live_pet'
})

const fetchOrderDetail = async () => {
  if (!orderId.value) {
    ElMessage.error('订单号不存在')
    return
  }
  
  loading.value = true
  try {
    const { getOrderById } = await import('@/api/user')
    const res = await getOrderById(orderId.value)
    // request.ts拦截器已解包，res直接是数据对象
    orderDetail.value = res
    
    if (isLivePetOrder.value) {
      setTimeout(() => {
        recommendDialogVisible.value = true
      }, 1000)
    }
  } catch (error) {
    console.error('获取订单详情失败:', error)
    ElMessage.error('获取订单详情失败')
  } finally {
    loading.value = false
  }
}

const loadRecommendProducts = async () => {
  try {
    const result = await getProducts({ page: 1, pageSize: 8 })
    if (result && Array.isArray(result)) {
      recommendProducts.value = result.slice(0, 8)
    }
  } catch (error) {
    console.error('加载推荐商品失败:', error)
  }
}

const handleViewOrder = () => {
  if (orderId.value) {
    router.push(`/user/orders/${orderId.value}`)
  }
}

const handleBackHome = () => {
  router.push('/user/home')
}

const handleBuyMore = () => {
  router.push('/user/services/list')
}

const handleViewPackages = (type: 'vaccine' | 'deworm') => {
  selectedPackage.value = type
  packageDialogVisible.value = true
}

const handleSelectPackage = (pkg: any) => {
  ElMessage.success(`已选择${pkg.name}，将为您跳转到预约页面`)
  packageDialogVisible.value = false
  setTimeout(() => {
    router.push({
      path: '/user/services',
      query: { packageId: pkg.id, packageType: selectedPackage.value }
    })
  }, 500)
}

const handleAddRecommendToCart = (productIds: number[]) => {
  console.log('已添加到购物车的商品:', productIds)
}

onMounted(() => {
  fetchOrderDetail()
  loadRecommendProducts()
})

    return { __jsx: () => (
<div className={"vs-5p59qb pay-success"}><ElCard loading={loading.value}><div className={"success-header"}><ElIcon size={80} color={"#67c23a"}><CircleCheck  /></ElIcon>
<h1 className={"success-title"}>支付成功！</h1>
<p className={"success-subtitle"}>感谢您的购买，我们将尽快为您安排</p></div>
<ElDivider  />
<div className={"order-info"}><div className={"info-row"}><span className={"label"}>订单编号：</span>
<span className={"value"}>{orderNo.value}</span></div>
<div className={"info-row"}><span className={"label"}>支付时间：</span>
<span className={"value"}>{paymentTime.value}</span></div>
<div className={"info-row"}><span className={"label"}>支付金额：</span>
<span className={"value amount"}>¥
{paymentAmount.value?.toFixed(2)}</span></div></div>
<div className={"action-buttons"}><ElButton onClick={handleBackHome}><ElIcon ><Home  /></ElIcon>
 返回首页 </ElButton>
<ElButton type={"primary"} onClick={handleViewOrder}><ElIcon ><ElCompat __tag="InfoFilled"></ElCompat></ElIcon>
 查看订单 </ElButton>
<ElButton type={"success"} onClick={handleBuyMore}><ElIcon ><ShoppingBag  /></ElIcon>
 继续购物 </ElButton></div>
<ElDivider  />
<div className={"recommend-section"}><h2 className={"section-title"}>🎉 恭喜您成为新晋铲屎官！</h2>
<p className={"section-subtitle"}>新手养猫必备好物，让爱宠健康成长</p>
<div className={"package-cards"}><ElCard className={"package-card"} shadow={"hover"} onClick={(e) => { handleViewPackages('vaccine') }}><div className={"package-card-content"}><div className={"package-icon"}>💉</div>
<h3 className={"package-title"}>疫苗套餐</h3>
<p className={"package-desc"}>为爱宠提供全面的疫苗保护</p>
<div className={"package-price"}><span className={"price"}>¥299 起</span>
<ElTag type={"danger"} size={"small"}>限时优惠</ElTag></div></div></ElCard>
<ElCard className={"package-card"} shadow={"hover"} onClick={(e) => { handleViewPackages('deworm') }}><div className={"package-card-content"}><div className={"package-icon"}>💊</div>
<h3 className={"package-title"}>驱虫套餐</h3>
<p className={"package-desc"}>定期驱虫，健康保障</p>
<div className={"package-price"}><span className={"price"}>¥159 起</span>
<ElTag type={"danger"} size={"small"}>超值推荐</ElTag></div></div></ElCard></div></div>
<ElDivider  />
<div className={"recommend-section"}><h2 className={"section-title"}>💝 为您推荐</h2>
<p className={"section-subtitle"}>根据您的购买记录，为您精选的好物</p>
<ElRow gutter={16} loading={loading.value}>{(recommendProducts.value?.slice(0, 4))?.map((product) => (<ElCol key={product.id} xs={24} sm={12} md={6}><ElCard className={"product-card"} shadow={"hover"}><div className={"product-card-content"}><ElImage className={"product-image"} src={product.image || 'https://via.placeholder.com/200x200'} fit={"cover"} vSlotError={() => (<><div className={"image-placeholder"}><ElIcon size={40}><ElCompat __tag="InfoFilled"></ElCompat></ElIcon></div></>)} />
<div className={"product-info"}><h4 className={"product-name"}>{product.name}</h4>
<div className={"product-meta"}><span className={"product-price"}>¥
{product.price.toFixed(2)}</span>
<ElRate modelValue={product.rating || 0} disabled={true} size={12} /></div></div></div></ElCard></ElCol>))}</ElRow>
<div className={"view-more-btn"}><ElButton type={"primary"} plain={true} onClick={(e) => { recommendDialogVisible.value = true }}> 查看更多推荐 
<ElIcon ><ElCompat __tag="Right"></ElCompat></ElIcon></ElButton></div></div>
<ElDivider  />
<div className={"tips-section"}><h3 className={"tips-title"}>温馨提示</h3>
<ul className={"tips-list"}><li >订单完成后，商家将尽快为您安排发货/服务</li>
<li >如有任何问题，请随时联系客服</li>
<li > 活体宠物订单：我们会确保宠物健康，并提供相关健康证明 </li>
<li >您可以在"我的订单"中查看订单状态和物流信息</li></ul></div></ElCard>
<RecommendProductsDialog triggerType={isLivePetOrder.value ? 'live_pet' : 'payment_success'} products={recommendProducts.value} orderId={orderId.value} onAddToCart={handleAddRecommendToCart} />
<ElDialog title={selectedPackage.value === 'vaccine' ? '💉 疫苗套餐' : '💊 驱虫套餐'} width={"900px"} vSlotFooter={() => (<><ElButton onClick={(e) => { packageDialogVisible.value = false }}>关闭</ElButton></>)}><div className={"package-list"}><ElRow gutter={16}>{(packages.value[selectedPackage.value === 'vaccine' ? 'vaccine' : 'deworm'])?.map((pkg) => (<ElCol key={pkg.id} xs={24} sm={12} md={8}><ElCard className={"package-item-card"} shadow={"hover"} onClick={(e) => { handleSelectPackage(pkg) }}><div className={"package-item-content"}><div className={"package-item-icon"}>{pkg.image}</div>
<div className={"package-item-info"}><h4 className={"package-item-name"}>{pkg.name}</h4>
<p className={"package-item-desc"}>{pkg.description}</p>
<ul className={"package-item-list"}>{(pkg.items)?.map((item, index) => (<li key={index}><ElIcon color={"#67c23a"}><CircleCheck  /></ElIcon>
 
{item}</li>))}</ul>
<div className={"package-item-price"}><span className={"current-price"}>¥
{pkg.price}</span>
<span className={"original-price"}>¥
{pkg.originalPrice}</span>
<ElTag type={"danger"} size={"small"}>省¥
{(pkg.originalPrice - pkg.price)}</ElTag></div></div></div></ElCard></ElCol>))}</ElRow></div></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
