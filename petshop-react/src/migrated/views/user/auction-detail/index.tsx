// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/auction-detail/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElAlert, ElBreadcrumb, ElBreadcrumbItem, ElButton, ElCard, ElCol, ElCompat, ElDialog, ElEmpty, ElForm, ElFormItem, ElIcon, ElImage, ElInputNumber, ElRow, ElTabPane, ElTable, ElTableColumn, ElTabs, ElTag } from '@/migration/compat/element'
import { ref, computed, onMounted, onUnmounted } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Clock, Star, Upload, User, Phone, MapPin, Coins } from '@/migration/compat/icons'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface AuctionItem {
  id: number
  name: string
  description: string
  image: string
  images?: string[]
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
  winnerId?: number
  winnerName?: string
}

interface BidRecord {
  id: number
  auctionId: number
  userId: number
  userName: string
  userAvatar?: string
  bidPrice: number
  bidTime: string
}

interface Merchant {
  id: number
  name: string
  phone?: string
  address?: string
  rating?: number
}

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const auction = ref<AuctionItem | null>(null)
const merchant = ref<Merchant | null>(null)
const bidRecords = ref<BidRecord[]>([])
const bidAmount = ref<number>(0)
const bidLoading = ref(false)
const depositPaid = ref(false)
const depositLoading = ref(false)
const timeLeft = ref('')
const countdownTimer = ref<number | null>(null)
const activeTab = ref('details')

const bidDialogVisible = ref(false)
const depositDialogVisible = ref(false)

const minimumBidAmount = computed(() => {
  if (!auction.value) return 0
  return auction.value.currentPrice + auction.value.minimumBid
})

const canBid = computed(() => {
  if (!auction.value || auction.value.status !== 'active') return false
  return depositPaid.value && bidAmount.value >= minimumBidAmount.value
})

const isWinner = computed(() => {
  if (!auction.value || auction.value.status !== 'ended') return false
  return auction.value.winnerId === 1
})

const fetchAuction = async () => {
  const id = Number(route.params.id)
  if (isNaN(id)) {
    ElMessage.error('无效拍卖 ID')
    return
  }

  loading.value = true
  try {
    const res = await fetch(`/api/auctions/${id}`)
    const data = await res.json()
    auction.value = data.data || data
    
    if (auction.value.merchantId) {
      fetchMerchant(auction.value.merchantId)
    }
    
    fetchBidRecords(id)
    startCountdown()
  } catch {
    ElMessage.error('获取拍卖详情失败')
  } finally {
    loading.value = false
  }
}

const fetchMerchant = async (merchantId: number) => {
  try {
    const res = await fetch(`/api/merchants/${merchantId}`)
    const data = await res.json()
    merchant.value = data.data || data
  } catch {
    merchant.value = null
  }
}

const fetchBidRecords = async (auctionId: number) => {
  try {
    const res = await fetch(`/api/auctions/${auctionId}/bids`)
    const data = await res.json()
    bidRecords.value = data.data || data || []
    if (auction.value && bidRecords.value.length > 0) {
      bidAmount.value = bidRecords.value[0].bidPrice + auction.value.minimumBid
    }
  } catch {
    bidRecords.value = []
  }
}

const startCountdown = () => {
  if (!auction.value) return
  
  const updateCountdown = () => {
    if (!auction.value) return
    
    const end = new Date(auction.value.endTime).getTime()
    const now = new Date().getTime()
    const diff = end - now
    
    if (diff <= 0) {
      timeLeft.value = '已结束'
      if (countdownTimer.value) {
        clearInterval(countdownTimer.value)
        countdownTimer.value = null
      }
      if (auction.value.status === 'active') {
        auction.value.status = 'ended'
        ElMessage.info('拍卖已结束')
      }
      return
    }
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)
    
    if (days > 0) {
      timeLeft.value = `${days}天${hours}时${minutes}分${seconds}秒`
    } else if (hours > 0) {
      timeLeft.value = `${hours}时${minutes}分${seconds}秒`
    } else if (minutes > 0) {
      timeLeft.value = `${minutes}分${seconds}秒`
    } else {
      timeLeft.value = `${seconds}秒`
    }
    
    if (diff < 1000 * 60 * 60) {
      timeLeft.value = `<span class="urgent">${timeLeft.value}</span>`
    }
  }
  
  updateCountdown()
  countdownTimer.value = window.setInterval(updateCountdown, 1000)
}

const handlePayDeposit = async () => {
  if (!auction.value) return
  
  depositLoading.value = true
  try {
    await fetch(`/api/auctions/${auction.value.id}/deposit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    })
    depositPaid.value = true
    ElMessage.success('保证金支付成功')
    depositDialogVisible.value = false
  } catch {
    ElMessage.error('保证金支付失败')
  } finally {
    depositLoading.value = false
  }
}

const handlePlaceBid = async () => {
  if (!auction.value || !canBid.value) return
  
  bidLoading.value = true
  try {
    await fetch(`/api/auctions/${auction.value.id}/bids`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ price: bidAmount.value })
    })
    ElMessage.success('出价成功')
    bidDialogVisible.value = false
    fetchAuction()
    fetchBidRecords(auction.value.id)
  } catch {
    ElMessage.error('出价失败')
  } finally {
    bidLoading.value = false
  }
}

const openBidDialog = () => {
  if (!auction.value) return
  if (!depositPaid.value) {
    ElMessageBox.confirm(
      '参与拍卖需要先支付保证金，是否立即支付？',
      '支付保证金',
      {
        confirmButtonText: '立即支付',
        cancelButtonText: '取消',
        type: 'warning'
      }
    ).then(() => {
      depositDialogVisible.value = true
    })
    return
  }
  bidDialogVisible.value = true
}

const formatCurrency = (value: number) => {
  return `¥${value.toFixed(2)}`
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchAuction()
})

onUnmounted(() => {
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value)
    countdownTimer.value = null
  }
})

    return { __jsx: () => (
<div className={"vs-h834su auction-detail-page"}><ElBreadcrumb separator={"/"}><ElBreadcrumbItem to={{ path: '/user/auctions' }}>拍卖专场</ElBreadcrumbItem>
<ElBreadcrumbItem >拍卖详情</ElBreadcrumbItem></ElBreadcrumb>
<ElCard className={"auction-card"} loading={loading.value}>{auction.value ? (<div className={"auction-content"}><ElRow gutter={40}><ElCol xs={24} sm={24} md={12}><ElImage className={"auction-image"} src={auction.value?.image || 'https://placeholder.com/400x400'} fit={"cover"} previewSrcList={[auction.value?.image || 'https://placeholder.com/400x400']} /></ElCol>
<ElCol xs={24} sm={24} md={12}><div className={"auction-info"}><h2 className={"auction-name"}>{auction.value?.name}</h2>
<div className={"auction-status"}><ElTag type={auction.value?.status === 'active' ? 'success' : auction.value?.status === 'pending' ? 'info' : 'danger'} size={"large"}>{auction.value?.status === 'active' ? '拍卖中' : auction.value?.status === 'pending' ? '即将开始' : '已结束'}</ElTag></div>
<div className={"price-section"}><div className={"current-price-row"}><span className={"price-label"}>当前价格</span>
<span className={"current-price"}>{formatCurrency(auction.value?.currentPrice)}</span></div>
<div className={"price-details"}><div className={"price-item"}><span className={"price-item-label"}>起拍价</span>
<span className={"price-item-value"}>{formatCurrency(auction.value?.startingPrice)}</span></div>
<div className={"price-item"}><span className={"price-item-label"}>加价幅度</span>
<span className={"price-item-value"}>{formatCurrency(auction.value?.minimumBid)}</span></div>
<div className={"price-item"}><span className={"price-item-label"}>保证金</span>
<span className={"price-item-value"}>{formatCurrency(auction.value?.depositAmount)}</span></div></div></div>
<div className={"countdown-section"}><div className={"countdown-label"}><ElIcon ><Clock  /></ElIcon>
<span >剩余时间</span></div>
<div className={"countdown-time"} /></div>
<div className={"bid-stats"}><div className={"stat-item"}><span className={"stat-label"}>出价次数</span>
<span className={"stat-value"}>{auction.value?.bidCount}</span></div>
<div className={"stat-item"}><span className={"stat-label"}>围观人数</span>
<span className={"stat-value"}>{Math.floor(Math.random() * 1000) + 100}</span></div></div>
<div className={"action-buttons"}>{auction.value?.status === 'active' ? (<ElButton type={"primary"} size={"large"} disabled={!canBid.value && !depositPaid.value} onClick={openBidDialog}>{depositPaid.value ? '立即出价' : '支付保证金'}</ElButton>) : ((auction.value?.status === 'pending' ? (<ElButton type={"info"} size={"large"} disabled={true}> 拍卖未开始 </ElButton>) : (<ElButton type={"success"} size={"large"} disabled={true}> 拍卖已结束 </ElButton>)))}
{auction.value?.status === 'pending' ? (<ElButton type={"info"} size={"large"} disabled={true}> 拍卖未开始 </ElButton>) : (<ElButton type={"success"} size={"large"} disabled={true}> 拍卖已结束 </ElButton>)}
null</div>
{isWinner.value ? (<div className={"winner-notice"}><ElAlert title={"恭喜您赢得拍卖"} description={"请尽快完成支付，联系商家安排发货"} type={"success"} closable={false} show-icon={true} /></div>) : null}</div></ElCol></ElRow></div>) : (<ElEmpty description={"拍卖不存在"} />)}
null</ElCard>
<ElCard className={"detail-tabs"}><ElTabs modelValue={activeTab.value} onUpdate={(v) => { activeTab.value = v }}><ElTabPane label={"拍卖详情"} name={"details"}><div className={"detail-section"}><h3 >拍品介绍</h3>
<p >{auction.value?.description || '暂无介绍'}</p></div>
{merchant.value ? (<div className={"merchant-section"}><h3 >商家信息</h3>
<div className={"merchant-info"}><div className={"merchant-item"}><ElIcon ><User  /></ElIcon>
<span >{merchant.value?.name}</span></div>
{merchant.value?.phone ? (<div className={"merchant-item"}><ElIcon ><Phone  /></ElIcon>
<span >{merchant.value?.phone}</span></div>) : null}
{merchant.value?.address ? (<div className={"merchant-item"}><ElIcon ><ElCompat __tag="Location"></ElCompat></ElIcon>
<span >{merchant.value?.address}</span></div>) : null}</div></div>) : null}</ElTabPane>
<ElTabPane label={"出价记录"} name={"bids"}>{bidRecords.value?.length > 0 ? (<div className={"bid-records"}><ElTable data={bidRecords.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"userName"} label={"出价人"} width={"150"} />
<ElTableColumn label={"出价金额"} width={"150"} vSlotDefault={({ row }) => (<><span className={"bid-price"}>{formatCurrency(row.bidPrice)}</span></>)} />
<ElTableColumn prop={"bidTime"} label={"出价时间"} /></ElTable></div>) : (<ElEmpty description={"暂无出价记录"} />)}
null</ElTabPane></ElTabs></ElCard>
<ElDialog modelValue={depositDialogVisible.value} onUpdate={(v) => { depositDialogVisible.value = v }} title={"支付保证金"} width={"500px"} vSlotFooter={() => (<><ElButton onClick={(e) => { depositDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} loading={depositLoading.value} onClick={handlePayDeposit}> 立即支付 </ElButton></>)}><div className={"deposit-info"}><ElAlert title={"保证金说明"} description={"参与拍卖需要支付保证金，拍卖结束后保证金将原路退回。如成功竞拍后违约，保证金将不予退还。"} type={"info"} closable={false} show-icon={true} />
<div className={"deposit-amount"}><span >保证金金额：</span>
<span className={"amount"}>{formatCurrency(auction.value?.depositAmount || 0)}</span></div></div></ElDialog>
<ElDialog modelValue={bidDialogVisible.value} onUpdate={(v) => { bidDialogVisible.value = v }} title={"确认出价"} width={"500px"} vSlotFooter={() => (<><ElButton onClick={(e) => { bidDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} loading={bidLoading.value} disabled={!canBid.value} onClick={handlePlaceBid}> 确认出价 </ElButton></>)}><ElForm label-width={"100px"}><ElFormItem label={"当前价格"}><span className={"current-price"}>{formatCurrency(auction.value?.currentPrice || 0)}</span></ElFormItem>
<ElFormItem label={"最小加价"}><span >{formatCurrency(auction.value?.minimumBid || 0)}</span></ElFormItem>
<ElFormItem label={"您的出价"} required={true}><ElInputNumber modelValue={bidAmount.value} onUpdate={(v) => { bidAmount.value = v }} min={minimumBidAmount.value} step={auction.value?.minimumBid || 1} precision={2} style={["width: 200px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem label={"保证金"}><span >已支付</span></ElFormItem></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
