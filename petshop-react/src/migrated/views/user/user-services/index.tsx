// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/user-services/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCol, ElEmpty, ElInput, ElOption, ElPagination, ElRow, ElSelect, ElTable, ElTableColumn, ElTag } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { Search, Calendar, Star } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { getUserPurchasedServices, type UserPurchasedService } from '@/api/user'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const searchKeyword = ref('')
const selectedStatus = ref('')
const myServices = ref<UserPurchasedService[]>([])

const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(8)
const total = ref(0)

const statusOptions = [
  { label: '全部', value: '' },
  { label: '待使用', value: 'active' },
  { label: '已使用', value: 'used' },
  { label: '已过期', value: 'expired' }
]

const filteredServices = ref<UserPurchasedService[]>([])

const loadServices = async () => {
  loading.value = true
  try {
    const response = await getUserPurchasedServices({
      keyword: searchKeyword.value,
      status: selectedStatus.value,
      page: currentPage.value - 1,
      pageSize: pageSize.value
    })

    if (response) {
      myServices.value = response.data || []
      total.value = response.total || 0
      filteredServices.value = response.data || []
    }
  } catch (error) {
    console.error('加载服务列表失败:', error)
    toast.error('加载服务列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadServices()
}

const handleStatusChange = () => {
  currentPage.value = 1
  loadServices()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  loadServices()
}

const handleDetail = (service: UserPurchasedService) => {
  // 跳转到服务详情页
  router.push(`/user/services/detail/${service.serviceId}`)
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    active: '待使用',
    used: '已使用',
    expired: '已过期'
  }
  return labels[status] || status
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    active: 'success',
    used: 'info',
    expired: 'danger'
  }
  return types[status] || 'default'
}

onMounted(() => {
  loadServices()
})

    return { __jsx: () => (
<div className={"vs-n5xhoh services-page"}><div className={"page-header"}><h1 className={"page-title"}>我的服务</h1>
<p className={"page-description"}>管理您已购买的宠物服务</p></div>
<div className={"search-section"}><div className={"container"}><ElRow className={"search-row"} gutter={20} align={"middle"}><ElCol span={8}><ElInput className={"search-input"} placeholder={"搜索服务名称"} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} vSlotAppend={({ scope }) => (<><ElButton icon={Search} onClick={handleSearch} /></>)} /></ElCol>
<ElCol span={6}><ElSelect className={"status-select"} placeholder={"服务状态"} clearable={true} onChange={handleStatusChange}>{(statusOptions)?.map((option) => (<ElOption key={option.value} label={option.label} value={option.value} />))}</ElSelect></ElCol></ElRow></div></div>
<div className={"services-content"} loading={loading.value}><ElEmpty description={"暂无已购买的服务"} />
<><div className={"container"}><ElTable className={"services-table"} data={filteredServices.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"name"} label={"服务名称"} min-width={"180"} />
<ElTableColumn prop={"merchant"} label={"商家"} min-width={"120"} />
<ElTableColumn prop={"price"} label={"价格"} width={"100"} vSlotDefault={({ scope }) => (<> ¥
{scope.row.price}</>)} />
<ElTableColumn prop={"purchaseDate"} label={"购买日期"} width={"150"} />
<ElTableColumn prop={"expiryDate"} label={"有效期至"} width={"150"} />
<ElTableColumn prop={"status"} label={"状态"} width={"100"} vSlotDefault={({ scope }) => (<><ElTag type={getStatusType(scope.row.status)}>{getStatusLabel(scope.row.status)}</ElTag></>)} />
<ElTableColumn label={"操作"} width={"120"} fixed={"right"} vSlotDefault={({ scope }) => (<><ElButton type={"primary"} size={"small"} onClick={(e) => { handleDetail(scope.row) }}> 查看详情 </ElButton></>)} /></ElTable>
<div className={"pagination-container"}><ElPagination pageSize={pageSize.value} total={total.value} layout={"prev, pager, next, total"} onCurrentChange={handlePageChange} /></div></div></></div></div>
    ) }
  })
  return __vm.__jsx()
}
