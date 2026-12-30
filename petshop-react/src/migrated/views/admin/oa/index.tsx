// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/oa/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCard, ElCol, ElIcon, ElRow, ElTag } from '@/migration/compat/element'
import { ref } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { ElementPlusIcons } from '@/migration/compat/vue-packages'
import './index.migrated.css'
import { DynamicComponent } from '@/migration/compat/jsx'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const { Document, Calendar, Timer, FolderOpened, Checked, OfficeBuilding, TrendCharts } = ElementPlusIcons

const router = useRouter()

const modules = ref([
  {
    title: '审批流程',
    description: '管理和配置各类审批流程',
    icon: Document,
    color: '#409EFF',
    path: '/admin/oa/approval-process',
    stats: { total: 12, active: 8 }
  },
  {
    title: '我的待办',
    description: '处理待我审批的事项',
    icon: Checked,
    color: '#67C23A',
    path: '/admin/oa/approval-todo',
    stats: { pending: 5, urgent: 2 }
  },
  {
    title: '已办审批',
    description: '查看我已处理的审批',
    icon: Checked,
    color: '#909399',
    path: '/admin/oa/approval-done',
    stats: { total: 156, thisMonth: 23 }
  },
  {
    title: '公文管理',
    description: '管理和发布公司公文',
    icon: Document,
    color: '#E6A23C',
    path: '/admin/oa/document',
    stats: { total: 89, pending: 3 }
  },
  {
    title: '会议室管理',
    description: '管理会议室资源',
    icon: OfficeBuilding,
    color: '#F56C6C',
    path: '/admin/oa/meeting-room',
    stats: { total: 6, available: 4 }
  },
  {
    title: '会议管理',
    description: '安排和管理会议',
    icon: Calendar,
    color: '#909399',
    path: '/admin/oa/meeting',
    stats: { today: 3, thisWeek: 12 }
  },
  {
    title: '任务管理',
    description: '分配和跟踪工作任务',
    icon: Timer,
    color: '#409EFF',
    path: '/admin/oa/task',
    stats: { total: 45, inProgress: 18 }
  },
  {
    title: '我的任务',
    description: '查看和处理我的任务',
    icon: Timer,
    color: '#67C23A',
    path: '/admin/oa/my-tasks',
    stats: { pending: 7, completed: 32 }
  },
  {
    title: '资料管理',
    description: '管理和共享文档资料',
    icon: FolderOpened,
    color: '#E6A23C',
    path: '/admin/oa/material',
    stats: { total: 234, categories: 8 }
  }
])

const handleModuleClick = (path: string) => {
  router.push(path)
}

    return { __jsx: () => (
<div className={"vs-6gizqt oa-home-container"}><ElCard className={"welcome-card"} vSlotHeader={() => (<><div className={"card-header"}><div ><ElIcon size={24} color={"#409EFF"}><OfficeBuilding  /></ElIcon>
<span className={"title"}>OA 办公系统</span></div>
<ElTag type={"primary"}>协同办公平台</ElTag></div></>)}><div className={"welcome-content"}><p >欢迎使用 OA 办公系统，提供审批流程、公文管理、会议管理、任务管理等一站式办公服务。</p></div></ElCard>
<ElRow className={"module-grid"} gutter={20}>{(modules.value)?.map((module) => (<ElCol key={module.path} xs={24} sm={12} md={8} lg={6}><ElCard className={"module-card"} shadow={"hover"} onClick={(e) => { handleModuleClick(module.path) }}><div className={"module-content"}><div className={"module-icon"} style={[{ backgroundColor: module.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElIcon size={32} color={"white"}><DynamicComponent is={module.icon} /></ElIcon></div>
<div className={"module-info"}><h3 className={"module-title"}>{module.title}</h3>
<p className={"module-description"}>{module.description}</p>
<div className={"module-stats"}>{(module.stats)?.map((value, key) => (<ElTag className={"stat-tag"} key={key} size={"small"} type={"info"}>{key}
: 
{value}</ElTag>))}</div></div></div></ElCard></ElCol>))}</ElRow>
<ElRow className={"quick-stats"} gutter={20}><ElCol span={6}><ElCard className={"stat-card"}><div className={"stat-content"}><ElIcon size={40} color={"#409EFF"}><Document  /></ElIcon>
<div className={"stat-info"}><div className={"stat-value"}>12</div>
<div className={"stat-label"}>待处理审批</div></div></div></ElCard></ElCol>
<ElCol span={6}><ElCard className={"stat-card"}><div className={"stat-content"}><ElIcon size={40} color={"#67C23A"}><Calendar  /></ElIcon>
<div className={"stat-info"}><div className={"stat-value"}>3</div>
<div className={"stat-label"}>今日会议</div></div></div></ElCard></ElCol>
<ElCol span={6}><ElCard className={"stat-card"}><div className={"stat-content"}><ElIcon size={40} color={"#E6A23C"}><Timer  /></ElIcon>
<div className={"stat-info"}><div className={"stat-value"}>7</div>
<div className={"stat-label"}>待办任务</div></div></div></ElCard></ElCol>
<ElCol span={6}><ElCard className={"stat-card"}><div className={"stat-content"}><ElIcon size={40} color={"#F56C6C"}><FolderOpened  /></ElIcon>
<div className={"stat-info"}><div className={"stat-value"}>234</div>
<div className={"stat-label"}>文档资料</div></div></div></ElCard></ElCol></ElRow></div>
    ) }
  })
  return __vm.__jsx()
}
