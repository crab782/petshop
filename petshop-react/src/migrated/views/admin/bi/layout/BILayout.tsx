// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/layout/BILayout.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElAside, ElBreadcrumb, ElBreadcrumbItem, ElButton, ElContainer, ElDropdown, ElDropdownItem, ElDropdownMenu, ElHeader, ElIcon, ElMain, ElMenu, ElMenuItem } from '@/migration/compat/element'
import { ref, computed, onMounted, onUnmounted, watch } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import { getAdminStore } from '@/migration/compat/stores'
import './BILayout.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'



export const BILayout = BILayoutPage
export default function BILayoutPage() {
  const __vm = useCompatSetup(() => {
const { DataBoard, Collection, DataAnalysis, Files, Notebook, Bell, Setting, List, SwitchButton, Fold, Expand, TrendCharts: TrendChartsIcon } = ElementPlusIcons

const router = useRouter()
const route = useRoute()
const adminStore = getAdminStore()

const isCollapse = ref(false)
const routePath = ref(route.path)

const menuItems = [
  { key: '/admin/bi/dashboard', icon: DataBoard, label: 'BI 首页' },
  { key: '/admin/bi/collection', icon: Collection, label: '数据采集' },
  { key: '/admin/bi/analysis', icon: DataAnalysis, label: '数据分析' },
  { key: '/admin/bi/reports', icon: Files, label: '报表中心' },
  { key: '/admin/bi/recommendations', icon: Notebook, label: '决策支持' },
  { key: '/admin/bi/predictions', icon: TrendChartsIcon, label: '预测分析' },
  { key: '/admin/bi/alerts', icon: Bell, label: '预警中心' }
]

watch(() => route.path, (newPath) => {
  routePath.value = newPath
}, { deep: false })

const handleMenuSelect = (path: string) => {
  router.push(path)
}

const handleLogout = () => {
  adminStore.logout()
  router.push('/admin/login')
}

onUnmounted(() => {
  // 清理逻辑
})

    return { __jsx: () => (
<ElContainer className={"vs-301my6 bi-layout"}><ElAside className={"aside"} width={isCollapse.value ? '64px' : '200px'}><div className={"logo-area"}><i className={"fa fa-bar-chart text-primary text-2xl mr-2"} />
{!isCollapse.value ? (<span className={"logo-text"}>商业智能</span>) : null}</div>
<ElMenu className={"menu"} defaultActive={routePath.value} collapse={isCollapse.value} collapseTransition={false} router={true}>{(menuItems)?.map((item) => (<><ElMenuItem index={item.key} vSlotTitle={() => (<>{item.label}</>)}><ElIcon ><DynamicComponent is={item.icon} /></ElIcon></ElMenuItem></>))}</ElMenu></ElAside>
<ElContainer ><ElHeader className={"header"}><div className={"header-left"}><ElButton className={"menu-toggle"} text={true} onClick={(e) => { isCollapse.value = !isCollapse.value }}><ElIcon size={20}><DynamicComponent is={isCollapse.value ? Expand : Fold} /></ElIcon></ElButton>
<ElBreadcrumb className={"breadcrumb"} separator={"/"}><ElBreadcrumbItem to={{ path: '/admin/dashboard' }}>后台首页</ElBreadcrumbItem>
<ElBreadcrumbItem >商业智能</ElBreadcrumbItem>
{route.meta.title ? (<ElBreadcrumbItem >{route.meta.title}</ElBreadcrumbItem>) : null}</ElBreadcrumb></div>
<div className={"header-right"}><div className={"relative mr-4"}><ElButton className={"notification-btn"} text={true}><ElIcon ><Bell  /></ElIcon>
<span className={"notification-badge"}>3</span></ElButton></div>
<ElDropdown trigger={"click"} vSlotDropdown={() => (<><ElDropdownMenu ><ElDropdownItem onClick={(e) => { router.push('/admin/system') }}><ElIcon ><Setting  /></ElIcon>
 系统设置 </ElDropdownItem>
<ElDropdownItem onClick={handleLogout}><ElIcon ><List  /></ElIcon>
 退出登录 </ElDropdownItem></ElDropdownMenu></>)}><span className={"user-info"}><img className={"user-avatar"} src={adminStore.adminInfo?.avatar || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20admin%20avatar%2C%20business%20professional&image_size=square'} alt={"管理员头像"} />
<span >{adminStore.adminInfo?.username || '管理员'}</span>
<i className={"fa fa-caret-down text-white ml-1"} /></span></ElDropdown></div></ElHeader>
<ElMain className={"main"}><router-view  /></ElMain></ElContainer></ElContainer>
    ) }
  })
  return __vm.__jsx()
}
