// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/developer/DeveloperLayout.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElAside, ElAvatar, ElButton, ElContainer, ElDropdown, ElDropdownItem, ElDropdownMenu, ElHeader, ElIcon, ElMain, ElMenu, ElMenuItem } from '@/migration/compat/element'
import { ref, computed } from '@/migration/compat'
import { getRouter, getRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  Monitor,
  User,
  Box,
  Key,
  Bell,
  BarChart3,
  Download
} from '@/migration/compat/icons'
import './DeveloperLayout.migrated.css'
import { ElMessageBox, ElMessage } from '@/migration/compat/element'


export const DeveloperLayout = DeveloperLayoutPage
export default function DeveloperLayoutPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()
const route = getRoute()

const isCollapse = ref(false)

const activeMenu = computed(() => {
  return route.path
})

const currentUsername = computed(() => {
  return localStorage.getItem('username') || '开发者'
})

const handleCommand = async (command: string) => {
  if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      localStorage.removeItem('user_token')
      sessionStorage.removeItem('user_token')
      router.push('/user/home')
      ElMessage.success('已退出登录')
    } catch {
    }
  } else if (command === 'profile') {
    router.push('/user/profile')
  }
}

    return { __jsx: () => (
<div className={"vs-v93ev5 layout-wrapper"}><ElContainer ><ElHeader className={"layout-header"}><div className={"header-content"}><div className={"logo"} onClick={(e) => { router.push('/developer') }}><ElIcon size={24}><Monitor  /></ElIcon>
<span className={"logo-text"}>开发者中心</span></div>
<div className={"header-actions"}><ElButton link={true} onClick={(e) => { router.push('/user/home') }}>返回用户端</ElButton>
<ElDropdown onCommand={handleCommand} vSlotDropdown={() => (<><ElDropdownMenu ><ElDropdownItem command={"profile"}>个人中心</ElDropdownItem>
<ElDropdownItem command={"logout"} divided={true}>退出登录</ElDropdownItem></ElDropdownMenu></>)}><span className={"user-info"}><ElAvatar size={32} icon={User} />
<span className={"username"}>{currentUsername.value}</span></span></ElDropdown></div></div></ElHeader>
<ElContainer ><ElAside className={"layout-aside"} width={isCollapse.value ? '64px' : '220px'}><ElMenu className={"side-menu"} defaultActive={activeMenu.value} collapse={isCollapse.value} collapseTransition={false} router={true}><ElMenuItem index={"/developer/applications"} vSlotTitle={() => (<>我的应用</>)}><ElIcon ><Box  /></ElIcon></ElMenuItem>
<ElMenuItem index={"/developer/api-keys"} vSlotTitle={() => (<>密钥管理</>)}><ElIcon ><Key  /></ElIcon></ElMenuItem>
<ElMenuItem index={"/developer/webhook-subscriptions"} vSlotTitle={() => (<>Webhook 订阅</>)}><ElIcon ><Bell  /></ElIcon></ElMenuItem>
<ElMenuItem index={"/developer/api-stats"} vSlotTitle={() => (<>调用统计</>)}><ElIcon ><BarChart3  /></ElIcon></ElMenuItem>
<ElMenuItem index={"/developer/sdks"} vSlotTitle={() => (<>SDK 下载</>)}><ElIcon ><Download  /></ElIcon></ElMenuItem></ElMenu></ElAside>
<ElMain className={"layout-main"}><router-view  /></ElMain></ElContainer></ElContainer></div>
    ) }
  })
  return __vm.__jsx()
}
