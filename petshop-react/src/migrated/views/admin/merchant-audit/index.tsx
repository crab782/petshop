// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/merchant-audit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { getPendingMerchants, auditMerchant, type Merchant } from '@/api/admin'
import { Check, X, Eye, Search } from '@/migration/compat/icons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RouterLinkCompat } from '@/migration/compat/jsx'
import { defineOptions } from '@/migration/compat'



export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'MerchantAudit'
})












const loading = ref(false)
const merchants = ref<Merchant[]>([])
const detailDialogVisible = ref(false)
const auditDialogVisible = ref(false)
const selectedMerchant = ref<Merchant | null>(null)
const rejectReason = ref('')
const auditLoading = ref(false)
const searchKeyword = ref('')
const selectedIds = ref<number[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  type: 'warning' as 'warning' | 'danger' | 'info' | 'success',
  onConfirm: () => {}
})

const filteredMerchants = ref<Merchant[]>([])

const paginatedMerchants = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredMerchants.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(total.value / pageSize.value)
})

const fetchPendingMerchants = async () => {
  loading.value = true
  try {
    const url = new URL('/api/admin/merchants/pending', window.location.origin)
    url.searchParams.append('page', currentPage.value.toString())
    url.searchParams.append('pageSize', pageSize.value.toString())
    if (searchKeyword.value) {
      url.searchParams.append('keyword', searchKeyword.value)
    }
    const response = await fetch(url)
    if (!response.ok) throw new Error('获取待审核商家列表失败')
    const data = await response.json()
    merchants.value = data.map((merchant: any) => ({
      id: merchant.id,
      name: merchant.name,
      contactPerson: merchant.contactPerson,
      phone: merchant.phone,
      address: merchant.address,
      createTime: merchant.createdAt ? new Date(merchant.createdAt).toLocaleString('zh-CN') : ''
    }))
    filteredMerchants.value = merchants.value
    total.value = merchants.value.length
  } catch (error) {
    toast.error('获取待审核商家列表失败')
    console.error('Error fetching pending merchants:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filteredMerchants.value = merchants.value.filter(m =>
      m.name.toLowerCase().includes(keyword) ||
      (m.contactPerson && m.contactPerson.toLowerCase().includes(keyword)) ||
      (m.phone && m.phone.includes(searchKeyword.value))
    )
  } else {
    filteredMerchants.value = merchants.value
  }
  total.value = filteredMerchants.value.length
  currentPage.value = 1
}

const handlePageChange = (page: number) => {
  currentPage.value = page
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const isMerchantSelected = (merchant: Merchant) => {
  return selectedIds.value.includes(merchant.id)
}

const toggleMerchantSelection = (merchant: Merchant) => {
  if (isMerchantSelected(merchant)) {
    selectedIds.value = selectedIds.value.filter(id => id !== merchant.id)
  } else {
    selectedIds.value.push(merchant.id)
  }
}

const toggleSelectAll = () => {
  if (selectedIds.value.length === paginatedMerchants.value.length) {
    selectedIds.value = []
  } else {
    selectedIds.value = paginatedMerchants.value.map(m => m.id)
  }
}

const showConfirm = (title: string, message: string, type: 'warning' | 'danger' | 'info' | 'success', onConfirm: () => void) => {
  confirmDialog.value = {
    visible: true,
    title,
    message,
    type,
    onConfirm
  }
}

const handleConfirm = () => {
  confirmDialog.value.onConfirm()
  confirmDialog.value.visible = false
}

const handleBatchApprove = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要操作的商家')
    return
  }
  showConfirm(
    '批量审核确认',
    `确认通过选中的 ${selectedIds.value.length} 家商家审核?`,
    'success',
    async () => {
      auditLoading.value = true
      try {
        for (const merchant of merchants.value.filter(m => selectedIds.value.includes(m.id))) {
          const response = await fetch(`/api/admin/merchants/${merchant.id}/audit`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'approved' })
          })
          if (!response.ok) throw new Error('操作失败')
        }
        toast.success('批量审核已通过')
        selectedIds.value = []
        fetchPendingMerchants()
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error batch approving merchants:', err)
      } finally {
        auditLoading.value = false
      }
    }
  )
}

const handleBatchReject = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要操作的商家')
    return
  }
  showConfirm(
    '批量审核确认',
    `确认拒绝选中的 ${selectedIds.value.length} 家商家?`,
    'warning',
    async () => {
      auditLoading.value = true
      try {
        for (const merchant of merchants.value.filter(m => selectedIds.value.includes(m.id))) {
          const response = await fetch(`/api/admin/merchants/${merchant.id}/audit`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'rejected' })
          })
          if (!response.ok) throw new Error('操作失败')
        }
        toast.success('批量已拒绝')
        selectedIds.value = []
        fetchPendingMerchants()
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error batch rejecting merchants:', err)
      } finally {
        auditLoading.value = false
      }
    }
  )
}

const handleViewDetail = (row: Merchant) => {
  selectedMerchant.value = row
  detailDialogVisible.value = true
}

const handleAudit = (row: Merchant) => {
  selectedMerchant.value = row
  rejectReason.value = ''
  auditDialogVisible.value = true
}

const handleApprove = async () => {
  if (!selectedMerchant.value) return
  showConfirm(
    '审核确认',
    '确认通过该商家审核?',
    'success',
    async () => {
      auditLoading.value = true
      try {
        const response = await fetch(`/api/admin/merchants/${selectedMerchant.value.id}/audit`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status: 'approved' })
        })
        if (!response.ok) throw new Error('操作失败')
        toast.success('商家审核已通过')
        fetchPendingMerchants()
        auditDialogVisible.value = false
        detailDialogVisible.value = false
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error approving merchant:', err)
      } finally {
        auditLoading.value = false
      }
    }
  )
}

const handleReject = async () => {
  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒绝原因')
    return
  }
  if (!selectedMerchant.value) return
  try {
    auditLoading.value = true
    const response = await fetch(`/api/admin/merchants/${selectedMerchant.value.id}/audit`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        status: 'rejected',
        reason: rejectReason.value 
      })
    })
    if (!response.ok) throw new Error('操作失败')
    toast.success('已拒绝该商家')
    fetchPendingMerchants()
    auditDialogVisible.value = false
    detailDialogVisible.value = false
  } catch (error) {
    toast.error('操作失败')
    console.error('Error rejecting merchant:', error)
  } finally {
    auditLoading.value = false
  }
}

onMounted(() => {
  fetchPendingMerchants()
})

    return { __jsx: () => (
<div className={"vs-efa8u1 audit-page space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"flex items-center hover:text-foreground transition-colors"} to={"/admin"}> 首页 </RouterLinkCompat>
<span >/</span>
<span className={"text-foreground font-medium"}> 商家审核 </span></nav>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap items-center gap-4"}><div className={"flex-1 min-w-[250px]"}><div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-10"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索商家名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<div className={"flex gap-2 ml-auto"}><Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} disabled={selectedIds.value?.length === 0} loading={auditLoading.value} onClick={handleBatchApprove}><Check className={"h-4 w-4 mr-2"} />
 批量通过 </Button>
<Button variant={"destructive"} disabled={selectedIds.value?.length === 0} loading={auditLoading.value} onClick={handleBatchReject}><X className={"h-4 w-4 mr-2"} />
 批量拒绝 </Button></div></div></CardContent></Card>
<Card ><CardHeader className={"pb-4"}><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>待审核商家列表</CardTitle>
<Button onClick={fetchPendingMerchants} loading={loading.value}><Search className={"h-4 w-4 mr-2"} />
 刷新列表 </Button></div></CardHeader>
<CardContent ><div className={"rounded-md border"}><div className={"relative"}>{loading.value ? (<div className={"absolute inset-0 bg-background/50 flex items-center justify-center z-10"}><div className={"flex items-center gap-2"}><div className={"h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></div>) : null}
<table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium w-[55px]"}><Checkbox modelValue={selectedIds.value?.length === paginatedMerchants.value?.length && paginatedMerchants.value?.length > 0} onUpdate={(v) => { toggleSelectAll }} /></th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>商家ID</th>
<th className={"h-12 px-4 text-left align-middle font-medium min-w-[150px]"}>商家名称</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[120px]"}>联系人</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[130px]"}>电话</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[180px]"}>申请时间</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[300px]"}>操作</th></tr></thead>
<tbody >{(paginatedMerchants.value)?.map((merchant) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={merchant.id}><td className={"p-4"}><Checkbox modelValue={isMerchantSelected(merchant)} onUpdate={(v) => { toggleMerchantSelection(merchant) }} /></td>
<td className={"p-4"}>{merchant.id}</td>
<td className={"p-4 font-medium"}>{merchant.name}</td>
<td className={"p-4 text-muted-foreground"}>{merchant.contactPerson || '-'}</td>
<td className={"p-4 text-muted-foreground"}>{merchant.phone || '-'}</td>
<td className={"p-4 text-muted-foreground"}>{merchant.createTime}</td>
<td className={"p-4"}><div className={"flex items-center gap-2 flex-wrap"}><Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} size={"sm"} onClick={(e) => { handleAudit(merchant) }}><Check className={"h-4 w-4 mr-1"} />
 审核通过 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleAudit(merchant) }}><X className={"h-4 w-4 mr-1"} />
 审核拒绝 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(merchant) }}><Eye className={"h-4 w-4 mr-1"} />
 查看详情 </Button></div></td></tr>))}
{paginatedMerchants.value?.length === 0 && !loading.value ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"7"}> 暂无待审核商家 </td></tr>) : null}</tbody></table></div></div>
{total.value > 0 ? (<div className={"flex items-center justify-between mt-4"}><div className={"flex items-center gap-2 text-sm text-muted-foreground"}><span >共 
{total.value}
 条</span>
<span >每页</span>
<select className={"h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"} value={pageSize.value ?? ''} onChange={(e) => { pageSize.value = e.target.value }} onChange={(e) => { handleSizeChange(pageSize.value) }}><option value={10}>10</option>
<option value={20}>20</option>
<option value={50}>50</option>
<option value={100}>100</option></select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={currentPage.value === 1} onClick={(e) => { handlePageChange(1) }}><ElCompat __tag="ChevronsLeft"></ElCompat></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={currentPage.value === 1} onClick={(e) => { handlePageChange(currentPage.value - 1) }}><ElCompat __tag="ChevronLeft"></ElCompat></Button>
<div className={"flex items-center gap-1 mx-2"}><span className={"text-sm"}>{currentPage.value}</span>
<span className={"text-sm text-muted-foreground"}>/</span>
<span className={"text-sm text-muted-foreground"}>{totalPages.value || 1}</span></div>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={currentPage.value >= totalPages.value} onClick={(e) => { handlePageChange(currentPage.value + 1) }}><ElCompat __tag="ChevronRight"></ElCompat></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={currentPage.value >= totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ElCompat __tag="ChevronsRight"></ElCompat></Button></div></div>) : null}</CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"sm:max-w-[600px]"}><DialogHeader ><DialogTitle >商家详情</DialogTitle></DialogHeader>
{selectedMerchant.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>商家ID</label>
<p className={"text-sm"}>{selectedMerchant.value?.id}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>商家名称</label>
<p className={"text-sm"}>{selectedMerchant.value?.name}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>联系人</label>
<p className={"text-sm"}>{selectedMerchant.value?.contactPerson || '-'}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>电话</label>
<p className={"text-sm"}>{selectedMerchant.value?.phone || '-'}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm font-medium text-muted-foreground"}>地址</label>
<p className={"text-sm"}>{selectedMerchant.value?.address || '-'}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm font-medium text-muted-foreground"}>描述</label>
<p className={"text-sm"}>{(selectedMerchant.value as any).description || '-'}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm font-medium text-muted-foreground"}>申请时间</label>
<p className={"text-sm"}>{selectedMerchant.value?.createTime}</p></div></div>
{(selectedMerchant.value as any).licenseImage ? (<div className={"space-y-2"}><h4 className={"text-sm font-medium text-muted-foreground"}>营业执照</h4>
<img className={"max-w-full max-h-[300px] rounded-md border"} src={(selectedMerchant.value as any).licenseImage} alt={"License"} /></div>) : null}</div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button>
<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} loading={auditLoading.value} onClick={handleApprove}> 审核通过 </Button>
<Button variant={"destructive"} loading={auditLoading.value} onClick={(e) => { handleAudit(selectedMerchant.value!) }}> 审核拒绝 </Button></DialogFooter></DialogContent></Dialog>
<Dialog open={auditDialogVisible.value} onOpenChange={(v) => { auditDialogVisible.value = v }}><DialogContent className={"sm:max-w-[600px]"}><DialogHeader ><DialogTitle >商家审核</DialogTitle></DialogHeader>
{selectedMerchant.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>商家ID</label>
<p className={"text-sm"}>{selectedMerchant.value?.id}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>商家名称</label>
<p className={"text-sm"}>{selectedMerchant.value?.name}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>联系人</label>
<p className={"text-sm"}>{selectedMerchant.value?.contactPerson || '-'}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>电话</label>
<p className={"text-sm"}>{selectedMerchant.value?.phone || '-'}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm font-medium text-muted-foreground"}>地址</label>
<p className={"text-sm"}>{selectedMerchant.value?.address || '-'}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm font-medium text-muted-foreground"}>描述</label>
<p className={"text-sm"}>{(selectedMerchant.value as any).description || '-'}</p></div></div>
{(selectedMerchant.value as any).licenseImage ? (<div className={"space-y-2"}><h4 className={"text-sm font-medium text-muted-foreground"}>营业执照</h4>
<img className={"max-w-full max-h-[300px] rounded-md border"} src={(selectedMerchant.value as any).licenseImage} alt={"License"} /></div>) : null}
<div className={"space-y-2"}><label className={"text-sm font-medium"}>拒绝原因</label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={rejectReason.value ?? ''} onChange={(e) => { rejectReason.value = e.target.value }} placeholder={"请输入拒绝原因（审核拒绝时必填）"} rows={3} /></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { auditDialogVisible.value = false }}>取消</Button>
<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} loading={auditLoading.value} onClick={handleApprove}> 通过 </Button>
<Button variant={"destructive"} loading={auditLoading.value} onClick={handleReject}> 拒绝 </Button></DialogFooter></DialogContent></Dialog>
<Dialog open={confirmDialog.value?.visible} onOpenChange={(v) => { confirmDialog.value.visible = v }}><DialogContent className={"sm:max-w-[425px]"}><DialogHeader ><DialogTitle >{confirmDialog.value?.title}</DialogTitle>
<DialogDescription >{confirmDialog.value?.message}</DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialog.value.visible = false }}> 取消 </Button>
<Button variant={confirmDialog.value?.type === 'danger' ? 'destructive' : 'default'} onClick={handleConfirm} className={cn("", { 'bg-green-600 hover:bg-green-700': confirmDialog.value?.type === 'success' })}> 确定 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
