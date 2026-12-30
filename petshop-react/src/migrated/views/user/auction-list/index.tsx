// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/auction-list/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElEmpty, ElForm, ElFormItem, ElIcon, ElImage, ElInput, ElOption, ElPagination, ElRow, ElSelect, ElSlider, ElTag } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { Clock, Search, ArrowUpDown } from '@/migration/compat/icons'
import { toast } from 'sonner'
import './index.migrated.css'
import { ElMessage } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface AuctionItem {
  id: number
  name: string
  description: string
  image: string
  currentPrice: number
  startingPrice: number
  minimumBid: number
  bidCount: number
  endTime: string
  merchantId: number
  merchantName: string
  status: 'pending' | 'active' | 'ended'
  reservePrice: number
  depositAmount: number
}

const router = useRouter()
const auctionList = ref<AuctionItem[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(8)
const total = ref(0)

const searchKeyword = ref('')
const sortBy = ref('default')
const statusFilter = ref('all')
const priceRange = ref<[number, number]>([0, 10000])

const showFilterPanel = ref(false)

const filteredAndSortedList = computed(() => {
  let list = [...auctionList.value]

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item =>
      item.name.toLowerCase().includes(keyword) ||
      item.description.toLowerCase().includes(keyword) ||
      item.merchantName.toLowerCase().includes(keyword)
    )
  }

  if (statusFilter.value !== 'all') {
    list = list.filter(item => item.status === statusFilter.value)
  }

  list = list.filter(item => {
    const price = item.currentPrice || 0
    return price >= priceRange.value[0] && price <= priceRange.value[1]
  })

  switch (sortBy.value) {
    case 'price_asc':
      list.sort((a, b) => a.currentPrice - b.currentPrice)
      break
    case 'price_desc':
      list.sort((a, b) => b.currentPrice - a.currentPrice)
      break
    case 'ending_soon':
      list.sort((a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime())
      break
    case 'latest':
      list.sort((a, b) => new Date(b.endTime).getTime() - new Date(a.endTime).getTime())
      break
    case 'bid_count':
      list.sort((a, b) => b.bidCount - a.bidCount)
      break
    default:
      break
  }

  return list
})

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  total.value = filteredAndSortedList.value.length
  return filteredAndSortedList.value.slice(start, end)
})

const fetchAuctions = async () => {
  loading.value = true
  try {
    const res = await fetch('/api/auctions/active')
    const data = await res.json()
    auctionList.value = data.data || data || []
  } catch {
    ElMessage.error('获取拍卖列表失败')
    auctionList.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const resetFilters = () => {
  searchKeyword.value = ''
  sortBy.value = 'default'
  statusFilter.value = 'all'
  priceRange.value = [0, 10000]
  currentPage.value = 1
}

const formatTimeLeft = (endTime: string) => {
  const end = new Date(endTime).getTime()
  const now = new Date().getTime()
  const diff = end - now

  if (diff <= 0) {
    return '已结束'
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)

  if (days > 0) {
    return `${days}天${hours}时${minutes}分`
  } else if (hours > 0) {
    return `${hours}时${minutes}分${seconds}秒`
  } else if (minutes > 0) {
    return `${minutes}分${seconds}秒`
  } else {
    return `${seconds}秒`
  }
}

const isEndingSoon = (endTime: string) => {
  const end = new Date(endTime).getTime()
  const now = new Date().getTime()
  const diff = end - now
  return diff > 0 && diff < 1000 * 60 * 60 * 24
}

const handleViewDetail = (id: number) => {
  router.push(`/user/auction/${id}`)
}

const handleViewMerchant = (merchantId: number) => {
  router.push(`/user/merchant/${merchantId}`)
}

const sortOptions = ref<Array<{ label: string; value: string }>>([
  { label: '默认排序', value: 'default' },
  { label: '价格从低到高', value: 'price_asc' },
  { label: '价格从高到低', value: 'price_desc' },
  { label: '即将结束', value: 'ending_soon' },
  { label: '最新拍卖', value: 'latest' },
  { label: '出价最多', value: 'bid_count' }
])

const statusOptions = ref<Array<{ label: string; value: string }>>([
  { label: '全部状态', value: 'all' },
  { label: '拍卖中', value: 'active' },
  { label: '即将开始', value: 'pending' },
  { label: '已结束', value: 'ended' }
])

onMounted(() => {
  fetchAuctions()
})

    return { __jsx: () => (
<div className={"vs-sw2z5r auction-list-page"}><div className={"page-header"}><h1 className={"page-title"}>拍卖专场</h1>
<div className={"header-actions"}><ElButton type={showFilterPanel.value ? 'primary' : 'default'} icon={Search} onClick={(e) => { showFilterPanel.value = !showFilterPanel.value }}>{showFilterPanel.value ? '收起筛选' : '高级筛选'}</ElButton></div></div>
{showFilterPanel.value ? (<ElCard className={"filter-card"}><ElForm className={"filter-form"} label-width={"80px"}><ElRow gutter={20}><ElCol xs={24} sm={12} md={8}><ElFormItem label={"关键词"}><ElInput modelValue={searchKeyword.value} onUpdate={(v) => { searchKeyword.value = v }} placeholder={"搜索拍卖商品"} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} vSlotAppend={() => (<><ElButton icon={Search} onClick={handleSearch} /></>)} /></ElFormItem></ElCol>
<ElCol xs={24} sm={12} md={8}><ElFormItem label={"价格区间"}><ElSlider modelValue={priceRange.value} onUpdate={(v) => { priceRange.value = v }} range={true} min={0} max={10000} step={100} formatTooltip={(val: number) => `¥${val}`} /></ElFormItem></ElCol>
<ElCol xs={24} sm={12} md={8}><ElFormItem label={"拍卖状态"}><ElSelect modelValue={statusFilter.value} onUpdate={(v) => { statusFilter.value = v }} placeholder={"请选择状态"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(statusOptions.value)?.map((opt) => (<ElOption key={opt.value} label={opt.label} value={opt.value} />))}</ElSelect></ElFormItem></ElCol>
<ElCol xs={24} sm={12} md={8}><ElFormItem label={"排序方式"}><ElSelect modelValue={sortBy.value} onUpdate={(v) => { sortBy.value = v }} placeholder={"请选择排序方式"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(sortOptions.value)?.map((opt) => (<ElOption key={opt.value} label={opt.label} value={opt.value} />))}</ElSelect></ElFormItem></ElCol>
<ElCol xs={24} sm={12} md={8}><ElFormItem label={" "}><ElButton onClick={resetFilters}>重置筛选</ElButton></ElFormItem></ElCol></ElRow></ElForm></ElCard>) : null}
<div className={"result-info"}><span >共找到 
<strong >{total.value}</strong>
 个拍卖商品</span>
<ElSelect modelValue={sortBy.value} onUpdate={(v) => { sortBy.value = v }} placeholder={"排序"} size={"small"} style={["width: 150px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(sortOptions.value)?.map((opt) => (<ElOption key={opt.value} label={opt.label} value={opt.value} />))}</ElSelect></div>
<div className={"auctions-content"} loading={loading.value}>{paginatedList.value?.length === 0 && !loading.value ? (<ElEmpty description={"暂无拍卖商品"} />) : (<><ElRow gutter={20}>{(paginatedList.value)?.map((item) => (<ElCol key={item.id} xs={24} sm={12} md={8} lg={6}><ElCard className={"auction-card"} shadow={"hover"}><div className={"auction-image-wrapper"}><ElImage className={"card-image"} src={item.image || 'https://placeholder.com/300x200'} fit={"cover"} />
{isEndingSoon(item.endTime) && item.status === 'active' ? (<ElTag className={"ending-soon-tag"} type={"danger"} size={"small"}><ElIcon ><Clock  /></ElIcon>
 即将结束 </ElTag>) : ((item.status === 'pending' ? (<ElTag className={"pending-tag"} type={"info"} size={"small"}> 即将开始 </ElTag>) : ((item.status === 'ended' ? (<ElTag className={"ended-tag"} type={"info"} size={"small"}> 已结束 </ElTag>) : null))))}
{item.status === 'pending' ? (<ElTag className={"pending-tag"} type={"info"} size={"small"}> 即将开始 </ElTag>) : ((item.status === 'ended' ? (<ElTag className={"ended-tag"} type={"info"} size={"small"}> 已结束 </ElTag>) : null))}
{item.status === 'ended' ? (<ElTag className={"ended-tag"} type={"info"} size={"small"}> 已结束 </ElTag>) : null}</div>
<div className={"auction-info"}><h3 className={"auction-name"}>{item.name}</h3>
<p className={"merchant-name"} onClick={(e) => { e.stopPropagation(); handleViewMerchant(item.merchantId) }}>{item.merchantName}</p>
<div className={"auction-meta"}><div className={"price-row"}><span className={"price-label"}>当前价</span>
<span className={"current-price"}>¥
{item.currentPrice}</span></div>
<div className={"price-row"}><span className={"price-label"}>起拍价</span>
<span className={"starting-price"}>¥
{item.startingPrice}</span></div></div>
<div className={"auction-stats"}><div className={"stat-item"}><span className={"stat-label"}>出价次数</span>
<span className={"stat-value"}>{item.bidCount}</span></div>
<div className={"stat-item"}><span className={"stat-label"}>保证金</span>
<span className={"stat-value"}>¥
{item.depositAmount}</span></div></div>
<div className={"countdown-row"}><ElIcon className={"countdown-icon"}><Clock  /></ElIcon>
<span className={"countdown-label"}>剩余时间：</span>
<span className={cn("countdown-time", { 'urgent': isEndingSoon(item.endTime) })}>{formatTimeLeft(item.endTime)}</span></div>
<ElButton className={"bid-button"} type={"primary"} disabled={item.status !== 'active'} onClick={(e) => { handleViewDetail(item.id) }}>{item.status === 'active' ? '立即出价' : '查看详情'}</ElButton></div></ElCard></ElCol>))}</ElRow>
<div className={"pagination-container"}><ElPagination currentPage={currentPage.value} onUpdateCurrentPage={(v) => { currentPage.value = v }} pageSize={pageSize.value} onUpdatePageSize={(v) => { pageSize.value = v }} pageSizes={[8, 16, 24, 32]} total={total.value} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={(e) => { currentPage.value = 1 }} /></div></>)}
<><ElRow gutter={20}>{(paginatedList.value)?.map((item) => (<ElCol key={item.id} xs={24} sm={12} md={8} lg={6}><ElCard className={"auction-card"} shadow={"hover"}><div className={"auction-image-wrapper"}><ElImage className={"card-image"} src={item.image || 'https://placeholder.com/300x200'} fit={"cover"} />
{isEndingSoon(item.endTime) && item.status === 'active' ? (<ElTag className={"ending-soon-tag"} type={"danger"} size={"small"}><ElIcon ><Clock  /></ElIcon>
 即将结束 </ElTag>) : ((item.status === 'pending' ? (<ElTag className={"pending-tag"} type={"info"} size={"small"}> 即将开始 </ElTag>) : ((item.status === 'ended' ? (<ElTag className={"ended-tag"} type={"info"} size={"small"}> 已结束 </ElTag>) : null))))}
{item.status === 'pending' ? (<ElTag className={"pending-tag"} type={"info"} size={"small"}> 即将开始 </ElTag>) : ((item.status === 'ended' ? (<ElTag className={"ended-tag"} type={"info"} size={"small"}> 已结束 </ElTag>) : null))}
{item.status === 'ended' ? (<ElTag className={"ended-tag"} type={"info"} size={"small"}> 已结束 </ElTag>) : null}</div>
<div className={"auction-info"}><h3 className={"auction-name"}>{item.name}</h3>
<p className={"merchant-name"} onClick={(e) => { e.stopPropagation(); handleViewMerchant(item.merchantId) }}>{item.merchantName}</p>
<div className={"auction-meta"}><div className={"price-row"}><span className={"price-label"}>当前价</span>
<span className={"current-price"}>¥
{item.currentPrice}</span></div>
<div className={"price-row"}><span className={"price-label"}>起拍价</span>
<span className={"starting-price"}>¥
{item.startingPrice}</span></div></div>
<div className={"auction-stats"}><div className={"stat-item"}><span className={"stat-label"}>出价次数</span>
<span className={"stat-value"}>{item.bidCount}</span></div>
<div className={"stat-item"}><span className={"stat-label"}>保证金</span>
<span className={"stat-value"}>¥
{item.depositAmount}</span></div></div>
<div className={"countdown-row"}><ElIcon className={"countdown-icon"}><Clock  /></ElIcon>
<span className={"countdown-label"}>剩余时间：</span>
<span className={cn("countdown-time", { 'urgent': isEndingSoon(item.endTime) })}>{formatTimeLeft(item.endTime)}</span></div>
<ElButton className={"bid-button"} type={"primary"} disabled={item.status !== 'active'} onClick={(e) => { handleViewDetail(item.id) }}>{item.status === 'active' ? '立即出价' : '查看详情'}</ElButton></div></ElCard></ElCol>))}</ElRow>
<div className={"pagination-container"}><ElPagination currentPage={currentPage.value} onUpdateCurrentPage={(v) => { currentPage.value = v }} pageSize={pageSize.value} onUpdatePageSize={(v) => { pageSize.value = v }} pageSizes={[8, 16, 24, 32]} total={total.value} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={(e) => { currentPage.value = 1 }} /></div></></div></div>
    ) }
  })
  return __vm.__jsx()
}
