// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/home/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCarousel, ElCarouselItem, ElCol, ElIcon, ElInput, ElLink, ElRow } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { getServices, getProducts, type Service, type Product } from '@/api/user'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import './index.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const { Scissor, HomeFilled, DocumentChecked, Food, Train, Van, Search, StarFilled, ShoppingCart, User, ArrowRight } = ElementPlusIcons

const router = useRouter()

const searchKeyword = ref('')

const quickServices = [
  { title: '美容', icon: Scissor, color: '#409eff', route: '/user/services', query: { category: 'beauty' } },
  { title: '寄养', icon: HomeFilled, color: '#67c23a', route: '/user/services', query: { category: 'boarding' } },
  { title: '体检', icon: DocumentChecked, color: '#e6a23c', route: '/user/services', query: { category: 'health' } },
  { title: '饮食', icon: Food, color: '#f56c6c', route: '/user/services', query: { category: 'food' } },
  { title: '训练', icon: Train, color: '#909399', route: '/user/services', query: { category: 'training' } },
  { title: '接送', icon: Van, color: '#66b1ff', route: '/user/services', query: { category: 'transport' } }
]

const bannerImages = [
  { src: 'https://picsum.photos/1200/400?random=1', title: '专业宠物美容' },
  { src: 'https://picsum.photos/1200/400?random=2', title: '温馨寄养服务' },
  { src: 'https://picsum.photos/1200/400?random=3', title: '全面健康体检' },
  { src: 'https://picsum.photos/1200/400?random=4', title: '优质宠物食品' },
  { src: 'https://picsum.photos/1200/400?random=5', title: '专业训练课程' }
]

const recommendedServices = ref<Service[]>([])
const recommendedProducts = ref<Product[]>([])
const loadingServices = ref(false)
const loadingProducts = ref(false)

const fetchServices = async () => {
  loadingServices.value = true
  try {
    const res = await getServices()
    // request.ts拦截器已解包，res直接是数据数组
    recommendedServices.value = (res || []).slice(0, 4)
  } catch (error) {
    console.error('获取服务失败:', error)
  } finally {
    loadingServices.value = false
  }
}

const fetchProducts = async () => {
  loadingProducts.value = true
  try {
    const res = await getProducts({ pageSize: 8 })
    // request.ts拦截器已解包，res直接是数据数组
    recommendedProducts.value = (res || []).slice(0, 4)
  } catch (error) {
    console.error('获取商品失败:', error)
  } finally {
    loadingProducts.value = false
  }
}

const goToQuickService = (service: typeof quickServices[0]) => {
  router.push({ path: service.route, query: service.query })
}

const goToServiceDetail = (service: Service) => {
  router.push(`/user/services?id=${service.id}`)
}

const goToProductDetail = (product: Product) => {
  router.push(`/user/shop?id=${product.id}`)
}

const goToSearch = () => {
  if (searchKeyword.value.trim()) {
    router.push({ path: '/user/services', query: { keyword: searchKeyword.value } })
  }
}

const goToLogin = () => {
  router.push('/login')
}

onMounted(() => {
  fetchServices()
  fetchProducts()
})

    return { __jsx: () => (
<div className={"vs-e5ymwy home-page"}><header className={"header"}><div className={"header-content"}><div className={"logo-area"}><ElIcon size={32} color={"#409eff"}><User  /></ElIcon>
<span className={"logo-text"}>宠物服务平台</span></div>
<nav className={"nav-links"}><ElLink className={"nav-link"} href={"/"}>首页</ElLink>
<ElLink className={"nav-link"} href={"/user/services"}>服务</ElLink>
<ElLink className={"nav-link"} href={"/user/shop"}>宠物商店</ElLink>
<ElLink className={"nav-link"} href={"/about"}>关于我们</ElLink></nav>
<div className={"search-area"}><ElInput className={"search-input"} modelValue={searchKeyword.value} onUpdate={(v) => { searchKeyword.value = v }} placeholder={"搜索服务或商品"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (goToSearch)(e) }} vSlotAppend={() => (<><ElButton icon={Search} onClick={goToSearch} /></>)} /></div>
<div className={"user-area"}><ElButton type={"primary"} onClick={goToLogin}><ElIcon ><User  /></ElIcon>
 登录 </ElButton></div></div></header>
<section className={"banner-section"}><ElCarousel interval={4000} type={"card"} height={"320px"} indicator-position={"outside"}>{(bannerImages)?.map((banner, index) => (<ElCarouselItem key={index}><div className={"banner-item"}><img className={"banner-image"} src={banner.src} alt={banner.title} />
<div className={"banner-overlay"}><h3 className={"banner-title"}>{banner.title}</h3></div></div></ElCarouselItem>))}</ElCarousel></section>
<section className={"quick-services-section"}><h2 className={"section-title"}>快捷服务</h2>
<ElRow className={"quick-services"} gutter={24}>{(quickServices)?.map((service) => (<ElCol key={service.title} span={4}><div className={"service-item"} onClick={(e) => { goToQuickService(service) }}><div className={"service-icon"} style={[{ backgroundColor: service.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElIcon size={28}><DynamicComponent is={service.icon} /></ElIcon></div>
<span className={"service-title"}>{service.title}</span></div></ElCol>))}</ElRow></section>
<section className={"recommended-section"}><div className={"section-header"}><h2 className={"section-title"}>推荐服务</h2>
<ElLink className={"more-link"} href={"/user/services"}> 查看更多 
<ElIcon ><ArrowRight  /></ElIcon></ElLink></div>
<ElRow gutter={16} loading={loadingServices.value}>{(recommendedServices.value)?.map((service) => (<ElCol key={service.id} span={6}><ElCard className={"service-card"} shadow={"hover"} onClick={(e) => { goToServiceDetail(service) }}><div className={"card-header"}><ElIcon size={24} color={"#409eff"}><Scissor  /></ElIcon></div>
<h3 className={"service-name"}>{service.name}</h3>
<p className={"service-merchant"}>{service.merchantName}</p>
<div className={"service-footer"}><span className={"service-price"}>¥
{service.price}</span>
{service.duration ? (<span className={"service-duration"}>{service.duration}
分钟</span>) : null}</div></ElCard></ElCol>))}</ElRow></section>
<section className={"recommended-section"}><div className={"section-header"}><h2 className={"section-title"}>热门商品</h2>
<ElLink className={"more-link"} href={"/user/shop"}> 查看更多 
<ElIcon ><ArrowRight  /></ElIcon></ElLink></div>
<ElRow gutter={16} loading={loadingProducts.value}>{(recommendedProducts.value)?.map((product) => (<ElCol key={product.id} span={6}><ElCard className={"product-card"} shadow={"hover"} onClick={(e) => { goToProductDetail(product) }}><div className={"product-image"}>{product.image ? (<img src={product.image} alt={product.name} />) : (<ElIcon size={48} color={"#909399"}><ShoppingCart  /></ElIcon>)}
null</div>
<h3 className={"product-name"}>{product.name}</h3>
{product.description ? (<p className={"product-desc"}>{product.description}</p>) : null}
<div className={"product-footer"}><span className={"product-price"}>¥
{product.price}</span>
{product.stock > 0 ? (<span className={"product-stock"}>库存: 
{product.stock}</span>) : (<span className={"product-stock out-of-stock"}>缺货</span>)}
null</div></ElCard></ElCol>))}</ElRow></section>
<footer className={"footer"}><div className={"footer-content"}><div className={"footer-section"}><h4 className={"footer-title"}>关于我们</h4>
<p className={"footer-text"}>宠物服务平台致力于为您的爱宠提供专业、贴心的服务</p></div>
<div className={"footer-section"}><h4 className={"footer-title"}>联系方式</h4>
<p className={"footer-text"}>电话: 400-123-4567</p>
<p className={"footer-text"}>邮箱: info@petplatform.com</p></div>
<div className={"footer-section"}><h4 className={"footer-title"}>服务时间</h4>
<p className={"footer-text"}>周一至周日: 9:00 - 21:00</p></div>
<div className={"footer-section"}><h4 className={"footer-title"}>关注我们</h4>
<p className={"footer-text"}>微信公众号: 宠物服务平台</p></div></div>
<div className={"footer-bottom"}><p >© 2024 宠物服务平台 版权所有</p></div></footer></div>
    ) }
  })
  return __vm.__jsx()
}
