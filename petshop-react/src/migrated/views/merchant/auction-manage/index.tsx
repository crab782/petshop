// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/auction-manage/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElAlert, ElButton, ElCard, ElCol, ElDatePicker, ElDialog, ElEmpty, ElForm, ElFormItem, ElIcon, ElImage, ElInput, ElInputNumber, ElOption, ElPagination, ElRow, ElSelect, ElTabPane, ElTable, ElTableColumn, ElTabs, ElTag } from '@/migration/compat/element'
import { ref, computed, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Plus, Edit, Trash2, Clock, Coins } from '@/migration/compat/icons'
import './index.migrated.css'
import { ElMessage, ElMessageBox } from '@/migration/compat/element'
import { Money, Delete } from '@/migration/compat/icons'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface AuctionItem {
  id: number
  name: string
  description: string
  image: string
  startingPrice: number
  minimumBid: number
  depositAmount: number
  startTime: string
  endTime: string
  status: 'pending' | 'active' | 'ended'
  bidCount: number
  currentPrice: number
  winnerId?: number
  winnerName?: string
  createdAt: string
}

interface BidRecord {
  id: number
  auctionId: number
  userId: number
  userName: string
  bidPrice: number
  bidTime: string
}

const router = useRouter()
const auctionList = ref<AuctionItem[]>([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const searchKeyword = ref('')
const statusFilter = ref<'all' | 'pending' | 'active' | 'ended'>('all')
const activeTab = ref('auctions')

const selectedAuction = ref<AuctionItem | null>(null)
const bidRecords = ref<BidRecord[]>([])
const bidsDialogVisible = ref(false)
const editDialogVisible = ref(false)
const createDialogVisible = ref(false)

const auctionForm = ref({
  name: '',
  description: '',
  startingPrice: 0,
  minimumBid: 0,
  depositAmount: 0,
  startTime: '',
  endTime: '',
  image: ''
})

const filteredList = computed(() => {
  let list = [...auctionList.value]

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item =>
      item.name.toLowerCase().includes(keyword) ||
      item.description.toLowerCase().includes(keyword)
    )
  }

  if (statusFilter.value !== 'all') {
    list = list.filter(item => item.status === statusFilter.value)
  }

  return list
})

const paginatedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  total.value = filteredList.value.length
  return filteredList.value.slice(start, end)
})

const fetchAuctions = async () => {
  loading.value = true
  try {
    const res = await fetch('/api/merchant/auctions')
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

const handleCreate = () => {
  auctionForm.value = {
    name: '',
    description: '',
    startingPrice: 0,
    minimumBid: 0,
    depositAmount: 0,
    startTime: '',
    endTime: '',
    image: ''
  }
  createDialogVisible.value = true
}

const handleEdit = (auction: AuctionItem) => {
  selectedAuction.value = auction
  auctionForm.value = {
    name: auction.name,
    description: auction.description,
    startingPrice: auction.startingPrice,
    minimumBid: auction.minimumBid,
    depositAmount: auction.depositAmount,
    startTime: auction.startTime,
    endTime: auction.endTime,
    image: auction.image
  }
  editDialogVisible.value = true
}

const handleDelete = async (auction: AuctionItem) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除拍卖商品"${auction.name}"吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await fetch(`/api/merchant/auctions/${auction.id}`, {
      method: 'DELETE'
    })
    ElMessage.success('删除成功')
    fetchAuctions()
  } catch {
    // 用户取消或删除失败
  }
}

const handleViewBids = async (auction: AuctionItem) => {
  selectedAuction.value = auction
  try {
    const res = await fetch(`/api/merchant/auctions/${auction.id}/bids`)
    const data = await res.json()
    bidRecords.value = data.data || data || []
    bidsDialogVisible.value = true
  } catch {
    ElMessage.error('获取出价记录失败')
  }
}

const handleConfirmAuction = async (auction: AuctionItem) => {
  try {
    await ElMessageBox.confirm(
      `确定要确认成交吗？赢家：${auction.winnerName || '未知'}`,
      '确认成交',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    )
    
    await fetch(`/api/merchant/auctions/${auction.id}/confirm`, {
      method: 'POST'
    })
    ElMessage.success('成交确认成功')
    fetchAuctions()
  } catch {
    // 用户取消或确认失败
  }
}

const handleSubmitCreate = async () => {
  try {
    await fetch('/api/merchant/auctions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(auctionForm.value)
    })
    ElMessage.success('创建成功')
    createDialogVisible.value = false
    fetchAuctions()
  } catch {
    ElMessage.error('创建失败')
  }
}

const handleSubmitEdit = async () => {
  if (!selectedAuction.value) return
  
  try {
    await fetch(`/api/merchant/auctions/${selectedAuction.value.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(auctionForm.value)
    })
    ElMessage.success('更新成功')
    editDialogVisible.value = false
    fetchAuctions()
  } catch {
    ElMessage.error('更新失败')
  }
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    pending: 'info',
    active: 'success',
    ended: 'warning'
  }
  return types[status] || 'info'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    pending: '未开始',
    active: '拍卖中',
    ended: '已结束'
  }
  return labels[status] || status
}

const formatCurrency = (value: number) => {
  return `¥${value.toFixed(2)}`
}

const formatDateTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

const getMinStartTime = () => {
  const now = new Date()
  return now.toISOString().slice(0, 16)
}

onMounted(() => {
  fetchAuctions()
})

    return { __jsx: () => (
<div className={"vs-fpnkuv auction-manage-page"}><div className={"page-header"}><h1 className={"page-title"}>拍卖管理</h1>
<ElButton type={"primary"} icon={Plus} onClick={handleCreate}> 发布拍卖 </ElButton></div>
<ElCard className={"filter-card"}><ElTabs modelValue={activeTab.value} onUpdate={(v) => { activeTab.value = v }}><ElTabPane label={"拍卖管理"} name={"auctions"} /></ElTabs>
<div className={"filter-row"}><ElInput modelValue={searchKeyword.value} onUpdate={(v) => { searchKeyword.value = v }} placeholder={"搜索拍卖商品名称"} clearable={true} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} style={["width: 300px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} vSlotAppend={() => (<><ElButton icon={Search} onClick={handleSearch} /></>)} />
<ElSelect modelValue={statusFilter.value} onUpdate={(v) => { statusFilter.value = v }} placeholder={"拍卖状态"} style={["width: 150px; margin-left: 12px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"全部状态"} value={"all"} />
<ElOption label={"未开始"} value={"pending"} />
<ElOption label={"拍卖中"} value={"active"} />
<ElOption label={"已结束"} value={"ended"} /></ElSelect></div></ElCard>
<ElCard className={"table-card"}><ElTable loading={loading.value} data={paginatedList.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"id"} label={"ID"} width={"80"} />
<ElTableColumn label={"商品图片"} width={"100"} vSlotDefault={({ row }) => (<><ElImage src={row.image || 'https://placeholder.com/80x80'} fit={"cover"} style={["width: 60px; height: 60px; border-radius: 4px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></>)} />
<ElTableColumn prop={"name"} label={"商品名称"} min-width={"200"} />
<ElTableColumn label={"价格信息"} width={"200"} vSlotDefault={({ row }) => (<><div className={"price-info"}><div >起拍：
{formatCurrency(row.startingPrice)}</div>
{row.currentPrice > 0 ? (<div > 当前：
{formatCurrency(row.currentPrice)}</div>) : null}</div></>)} />
<ElTableColumn label={"保证金"} width={"100"} vSlotDefault={({ row }) => (<>{formatCurrency(row.depositAmount)}</>)} />
<ElTableColumn prop={"bidCount"} label={"出价次数"} width={"100"} />
<ElTableColumn label={"时间信息"} width={"200"} vSlotDefault={({ row }) => (<><div className={"time-info"}><div ><ElIcon ><Clock  /></ElIcon>
 开始：
{formatDateTime(row.startTime)}</div>
<div ><ElIcon ><Clock  /></ElIcon>
 结束：
{formatDateTime(row.endTime)}</div></div></>)} />
<ElTableColumn label={"状态"} width={"100"} vSlotDefault={({ row }) => (<><ElTag type={getStatusType(row.status)}>{getStatusLabel(row.status)}</ElTag></>)} />
<ElTableColumn label={"操作"} width={"300"} fixed={"right"} vSlotDefault={({ row }) => (<><ElButton type={"primary"} size={"small"} icon={Money} onClick={(e) => { handleViewBids(row) }}> 出价记录 </ElButton>
{row.status === 'pending' ? (<ElButton type={"success"} size={"small"} icon={Edit} onClick={(e) => { handleEdit(row) }}> 编辑 </ElButton>) : null}
{row.status === 'ended' && row.winnerId ? (<ElButton type={"success"} size={"small"} onClick={(e) => { handleConfirmAuction(row) }}> 确认成交 </ElButton>) : null}
{row.status === 'pending' ? (<ElButton type={"danger"} size={"small"} icon={Delete} onClick={(e) => { handleDelete(row) }}> 删除 </ElButton>) : null}</>)} /></ElTable>
<div className={"pagination-container"}><ElPagination currentPage={currentPage.value} onUpdateCurrentPage={(v) => { currentPage.value = v }} pageSize={pageSize.value} onUpdatePageSize={(v) => { pageSize.value = v }} pageSizes={[10, 20, 50, 100]} total={total.value} layout={"total, sizes, prev, pager, next, jumper"} onCurrentChange={handlePageChange} onSizeChange={(e) => { currentPage.value = 1 }} /></div></ElCard>
<ElDialog modelValue={bidsDialogVisible.value} onUpdate={(v) => { bidsDialogVisible.value = v }} title={"出价记录"} width={"700px"} vSlotFooter={() => (<><ElButton onClick={(e) => { bidsDialogVisible.value = false }}>关闭</ElButton></>)}>{selectedAuction.value ? (<div className={"auction-summary"}><h4 >{selectedAuction.value?.name}</h4>
<div className={"summary-info"}><span >当前价：
{formatCurrency(selectedAuction.value?.currentPrice)}</span>
<span >出价次数：
{selectedAuction.value?.bidCount}</span>
{selectedAuction.value?.winnerName ? (<span >赢家：
{selectedAuction.value?.winnerName}</span>) : null}</div></div>) : null}
{bidRecords.value?.length > 0 ? (<ElTable data={bidRecords.value} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElTableColumn prop={"userName"} label={"出价人"} width={"150"} />
<ElTableColumn label={"出价金额"} width={"150"} vSlotDefault={({ row }) => (<><span className={"bid-price"}>{formatCurrency(row.bidPrice)}</span></>)} />
<ElTableColumn prop={"bidTime"} label={"出价时间"} vSlotDefault={({ row }) => (<>{formatDateTime(row.bidTime)}</>)} /></ElTable>) : (<ElEmpty description={"暂无出价记录"} />)}
null</ElDialog>
<ElDialog modelValue={createDialogVisible.value} onUpdate={(v) => { createDialogVisible.value = v }} title={"发布拍卖"} width={"600px"} vSlotFooter={() => (<><ElButton onClick={(e) => { createDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={handleSubmitCreate}> 发布 </ElButton></>)}><ElForm model={auctionForm.value} label-width={"100px"} label-position={"top"}><ElFormItem label={"商品名称"} required={true}><ElInput modelValue={auctionForm.value?.name} onUpdate={(v) => { auctionForm.value.name = v }} placeholder={"请输入商品名称"} maxLength={"100"} show-word-limit={true} /></ElFormItem>
<ElFormItem label={"商品描述"} required={true}><ElInput modelValue={auctionForm.value?.description} onUpdate={(v) => { auctionForm.value.description = v }} type={"textarea"} rows={4} placeholder={"请输入商品描述"} maxLength={"1000"} show-word-limit={true} /></ElFormItem>
<ElFormItem label={"商品图片"} required={true}><ElInput modelValue={auctionForm.value?.image} onUpdate={(v) => { auctionForm.value.image = v }} placeholder={"请输入图片 URL 或上传"} /></ElFormItem>
<ElRow gutter={20}><ElCol span={12}><ElFormItem label={"起拍价格"} required={true}><ElInputNumber modelValue={auctionForm.value?.startingPrice} onUpdate={(v) => { auctionForm.value.startingPrice = v }} min={0} precision={2} step={1} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"加价幅度"} required={true}><ElInputNumber modelValue={auctionForm.value?.minimumBid} onUpdate={(v) => { auctionForm.value.minimumBid = v }} min={1} precision={2} step={1} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem></ElCol></ElRow>
<ElFormItem label={"保证金"} required={true}><ElInputNumber modelValue={auctionForm.value?.depositAmount} onUpdate={(v) => { auctionForm.value.depositAmount = v }} min={0} precision={2} step={10} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElRow gutter={20}><ElCol span={12}><ElFormItem label={"开始时间"} required={true}><ElDatePicker modelValue={auctionForm.value?.startTime} onUpdate={(v) => { auctionForm.value.startTime = v }} type={"datetime"} placeholder={"选择开始时间"} disabledDate={(time: Date) => time.getTime() < Date.now() - 86400000} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"结束时间"} required={true}><ElDatePicker modelValue={auctionForm.value?.endTime} onUpdate={(v) => { auctionForm.value.endTime = v }} type={"datetime"} placeholder={"选择结束时间"} disabledDate={(time: Date) => time.getTime() < Date.now()} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem></ElCol></ElRow>
<ElAlert title={"注意事项"} description={"请确保拍卖时间设置合理，拍卖开始后将无法修改。保证金用于防止恶意竞拍。"} type={"info"} closable={false} show-icon={true} /></ElForm></ElDialog>
<ElDialog modelValue={editDialogVisible.value} onUpdate={(v) => { editDialogVisible.value = v }} title={"编辑拍卖"} width={"600px"} vSlotFooter={() => (<><ElButton onClick={(e) => { editDialogVisible.value = false }}>取消</ElButton>
<ElButton type={"primary"} onClick={handleSubmitEdit}> 保存 </ElButton></>)}><ElForm model={auctionForm.value} label-width={"100px"} label-position={"top"}><ElFormItem label={"商品名称"} required={true}><ElInput modelValue={auctionForm.value?.name} onUpdate={(v) => { auctionForm.value.name = v }} placeholder={"请输入商品名称"} maxLength={"100"} show-word-limit={true} /></ElFormItem>
<ElFormItem label={"商品描述"} required={true}><ElInput modelValue={auctionForm.value?.description} onUpdate={(v) => { auctionForm.value.description = v }} type={"textarea"} rows={4} placeholder={"请输入商品描述"} maxLength={"1000"} show-word-limit={true} /></ElFormItem>
<ElFormItem label={"商品图片"} required={true}><ElInput modelValue={auctionForm.value?.image} onUpdate={(v) => { auctionForm.value.image = v }} placeholder={"请输入图片 URL 或上传"} /></ElFormItem>
<ElRow gutter={20}><ElCol span={12}><ElFormItem label={"起拍价格"} required={true}><ElInputNumber modelValue={auctionForm.value?.startingPrice} onUpdate={(v) => { auctionForm.value.startingPrice = v }} min={0} precision={2} step={1} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"加价幅度"} required={true}><ElInputNumber modelValue={auctionForm.value?.minimumBid} onUpdate={(v) => { auctionForm.value.minimumBid = v }} min={1} precision={2} step={1} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem></ElCol></ElRow>
<ElFormItem label={"保证金"} required={true}><ElInputNumber modelValue={auctionForm.value?.depositAmount} onUpdate={(v) => { auctionForm.value.depositAmount = v }} min={0} precision={2} step={10} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElRow gutter={20}><ElCol span={12}><ElFormItem label={"开始时间"} required={true}><ElDatePicker modelValue={auctionForm.value?.startTime} onUpdate={(v) => { auctionForm.value.startTime = v }} type={"datetime"} placeholder={"选择开始时间"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem></ElCol>
<ElCol span={12}><ElFormItem label={"结束时间"} required={true}><ElDatePicker modelValue={auctionForm.value?.endTime} onUpdate={(v) => { auctionForm.value.endTime = v }} type={"datetime"} placeholder={"选择结束时间"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem></ElCol></ElRow></ElForm></ElDialog></div>
    ) }
  })
  return __vm.__jsx()
}
