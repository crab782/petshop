// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-merchants/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import { getAllMerchants, updateMerchantStatus, deleteMerchant, auditMerchant, type Merchant } from '@/api/admin'
import { Search, RefreshCw, Check, X, Eye, Trash2, Home, Store, AlertCircle, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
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
  name: 'AdminMerchants'
})












const loading = ref(false)
const searchKeyword = ref('')
const statusFilter = ref('')
const merchants = ref<Merchant[]>([])
const dialogVisible = ref(false)
const rejectDialogVisible = ref(false)
const selectedMerchant = ref<Merchant | null>(null)
const rejectReason = ref('')
const selectedIds = ref<number[]>([])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const filteredMerchants = ref<Merchant[]>([])

const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  type: 'warning' as 'warning' | 'danger' | 'info' | 'success',
  onConfirm: () => {}
})

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { label: '待审核', variant: 'secondary' },
  approved: { label: '已通过', variant: 'default' },
  rejected: { label: '已拒绝', variant: 'destructive' }
}

const paginatedMerchants = computed(() => {
  const start = (pagination.value.current - 1) * pagination.value.pageSize
  const end = start + pagination.value.pageSize
  return filteredMerchants.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(pagination.value.total / pagination.value.pageSize)
})

const fetchMerchants = async () => {
  loading.value = true
  try {
    const response = await fetch('/api/admin/merchants')
    if (!response.ok) throw new Error('获取商家列表失败')
    const data = await response.json()
    merchants.value = data.map((merchant: any) => ({
      id: merchant.id,
      name: merchant.name,
      contactPerson: merchant.contactPerson,
      phone: merchant.phone,
      address: merchant.address,
      status: merchant.status,
      createTime: merchant.createdAt ? new Date(merchant.createdAt).toLocaleString('zh-CN') : ''
    }))
    handleSearch()
  } catch (error) {
    toast.error('获取商家列表失败')
    console.error('Error fetching merchants:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  let result = merchants.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(m =>
      m.name.toLowerCase().includes(keyword) ||
      (m.phone && m.phone.includes(searchKeyword.value)) ||
      (m.contactPerson && m.contactPerson.toLowerCase().includes(keyword))
    )
  }
  if (statusFilter.value) {
    result = result.filter(m => m.status === statusFilter.value)
  }
  filteredMerchants.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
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

const handleViewDetail = (row: Merchant) => {
  selectedMerchant.value = row
  dialogVisible.value = true
}

const handleApprove = async (row: Merchant) => {
  showConfirm(
    '审核确认',
    '确认通过该商家审核?',
    'success',
    async () => {
      try {
        const response = await fetch(`/api/admin/merchants/${row.id}/audit`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status: 'approved' })
        })
        if (!response.ok) throw new Error('操作失败')
        toast.success('商家审核已通过')
        fetchMerchants()
        dialogVisible.value = false
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error approving merchant:', err)
      }
    }
  )
}

const handleReject = (row: Merchant) => {
  selectedMerchant.value = row
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

const confirmReject = async () => {
  if (!rejectReason.value.trim()) {
    toast.warning('请填写拒绝原因')
    return
  }
  try {
    const response = await fetch(`/api/admin/merchants/${selectedMerchant.value!.id}/audit`, {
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
    fetchMerchants()
    rejectDialogVisible.value = false
  } catch (error) {
    toast.error('操作失败')
    console.error('Error rejecting merchant:', error)
  }
}

const handleDelete = async (row: Merchant) => {
  showConfirm(
    '删除确认',
    `确定要删除商家 "${row.name}" 吗？`,
    'danger',
    async () => {
      try {
        const response = await fetch(`/api/admin/merchants/${row.id}`, {
          method: 'DELETE'
        })
        if (!response.ok) throw new Error('操作失败')
        toast.success('删除成功')
        fetchMerchants()
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error deleting merchant:', err)
      }
    }
  )
}

const handleBatchAudit = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要审核的商家')
    return
  }
  const pendingSelected = merchants.value.filter(m => selectedIds.value.includes(m.id) && m.status === 'pending')
  if (pendingSelected.length === 0) {
    toast.warning('选中的商家中没有待审核的')
    return
  }
  showConfirm(
    '批量审核',
    `确认通过选中的 ${pendingSelected.length} 个商家审核?`,
    'success',
    async () => {
      try {
        for (const merchant of pendingSelected) {
          const response = await fetch(`/api/admin/merchants/${merchant.id}/audit`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'approved' })
          })
          if (!response.ok) throw new Error('操作失败')
        }
        toast.success('批量审核成功')
        selectedIds.value = []
        fetchMerchants()
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error batch auditing merchants:', err)
      }
    }
  )
}

const handleBatchEnable = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要启用的商家')
    return
  }
  showConfirm(
    '批量启用',
    `确认启用选中的 ${selectedIds.value.length} 个商家?`,
    'success',
    async () => {
      try {
        const response = await fetch('/api/admin/merchants/batch/status', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ ids: selectedIds.value, status: 'approved' })
        })
        if (!response.ok) throw new Error('操作失败')
        toast.success('批量启用成功')
        selectedIds.value = []
        fetchMerchants()
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error batch enabling merchants:', err)
      }
    }
  )
}

const handleBatchDisable = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要禁用的商家')
    return
  }
  showConfirm(
    '批量禁用',
    `确认禁用选中的 ${selectedIds.value.length} 个商家?`,
    'warning',
    async () => {
      try {
        const response = await fetch('/api/admin/merchants/batch/status', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ ids: selectedIds.value, status: 'disabled' })
        })
        if (!response.ok) throw new Error('操作失败')
        toast.success('批量禁用成功')
        selectedIds.value = []
        fetchMerchants()
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error batch disabling merchants:', err)
      }
    }
  )
}

const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    toast.warning('请先选择要删除的商家')
    return
  }
  showConfirm(
    '批量删除',
    `确定要删除选中的 ${selectedIds.value.length} 个商家吗?此操作不可恢复。`,
    'danger',
    async () => {
      try {
        const response = await fetch('/api/admin/merchants/batch', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ ids: selectedIds.value })
        })
        if (!response.ok) throw new Error('操作失败')
        toast.success('批量删除成功')
        selectedIds.value = []
        fetchMerchants()
      } catch (err: unknown) {
        toast.error('操作失败')
        console.error('Error batch deleting merchants:', err)
      }
    }
  )
}

onMounted(() => {
  fetchMerchants()
})

    return { __jsx: () => (
<div className={"vs-ibz5a8 merchants-page space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"flex items-center hover:text-foreground transition-colors"} to={"/admin/dashboard"}><Home className={"h-4 w-4"} /></RouterLinkCompat>
<span >/</span>
<span className={"flex items-center text-foreground font-medium"}><Store className={"h-4 w-4 mr-1"} />
 商家管理 </span></nav>
<Card ><CardHeader className={"pb-4"}><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4"}><div className={"flex-1 min-w-[250px]"}><label className={"text-sm font-medium mb-2 block"}>关键词搜索</label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-10"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"请输入商家名称/联系人/手机号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"w-[180px]"}><label className={"text-sm font-medium mb-2 block"}>状态筛选</label>
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger ><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部</SelectItem>
<SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"approved"}>已通过</SelectItem>
<SelectItem value={"rejected"}>已拒绝</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4 mb-4 pb-4 border-b"}><Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} size={"sm"} disabled={selectedIds.value?.length === 0} onClick={handleBatchAudit}><Check className={"h-4 w-4 mr-2"} />
 批量审核 </Button>
<Button variant={"default"} size={"sm"} disabled={selectedIds.value?.length === 0} onClick={handleBatchEnable}><Check className={"h-4 w-4 mr-2"} />
 批量启用 </Button>
<Button className={"bg-yellow-600 hover:bg-yellow-700"} variant={"default"} size={"sm"} disabled={selectedIds.value?.length === 0} onClick={handleBatchDisable}><X className={"h-4 w-4 mr-2"} />
 批量禁用 </Button>
<Button variant={"destructive"} size={"sm"} disabled={selectedIds.value?.length === 0} onClick={handleBatchDelete}><Trash2 className={"h-4 w-4 mr-2"} />
 批量删除 </Button></div>
<div className={"rounded-md border"}><div className={"relative"}>{loading.value ? (<div className={"absolute inset-0 bg-background/50 flex items-center justify-center z-10"}><div className={"flex items-center gap-2"}><div className={"h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></div>) : null}
<table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium w-[55px]"}><Checkbox modelValue={selectedIds.value?.length === paginatedMerchants.value?.length && paginatedMerchants.value?.length > 0} onUpdate={(v) => { toggleSelectAll }} /></th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>商家ID</th>
<th className={"h-12 px-4 text-left align-middle font-medium min-w-[150px]"}>商家名称</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[120px]"}>联系人</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[130px]"}>手机号</th>
<th className={"h-12 px-4 text-left align-middle font-medium min-w-[180px]"}>地址</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>状态</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[180px]"}>创建时间</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[280px]"}>操作</th></tr></thead>
<tbody >{(paginatedMerchants.value)?.map((merchant) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={merchant.id}><td className={"p-4"}><Checkbox modelValue={isMerchantSelected(merchant)} onUpdate={(v) => { toggleMerchantSelection(merchant) }} /></td>
<td className={"p-4"}>{merchant.id}</td>
<td className={"p-4 font-medium"}>{merchant.name}</td>
<td className={"p-4 text-muted-foreground"}>{merchant.contactPerson || '-'}</td>
<td className={"p-4 text-muted-foreground"}>{merchant.phone || '-'}</td>
<td className={"p-4 text-muted-foreground"}>{merchant.address || '-'}</td>
<td className={"p-4"}><Badge variant={statusMap[merchant.status]?.variant || 'outline'} className={cn("", {
                        'bg-yellow-100 text-yellow-800 hover:bg-yellow-100': merchant.status === 'pending',
                        'bg-green-100 text-green-800 hover:bg-green-100': merchant.status === 'approved',
                        'bg-red-100 text-red-800 hover:bg-red-100': merchant.status === 'rejected'
                      })}>{statusMap[merchant.status]?.label || merchant.status}</Badge></td>
<td className={"p-4 text-muted-foreground"}>{merchant.createTime}</td>
<td className={"p-4"}><div className={"flex items-center gap-2 flex-wrap"}>{merchant.status === 'pending' ? (<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} size={"sm"} onClick={(e) => { handleApprove(merchant) }}><Check className={"h-4 w-4 mr-1"} />
 通过 </Button>) : null}
{merchant.status === 'pending' ? (<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleReject(merchant) }}><X className={"h-4 w-4 mr-1"} />
 拒绝 </Button>) : null}
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(merchant) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(merchant) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button></div></td></tr>))}
{paginatedMerchants.value?.length === 0 && !loading.value ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"9"}> 暂无数据 </td></tr>) : null}</tbody></table></div></div>
<div className={"flex items-center justify-between mt-4"}><div className={"flex items-center gap-2 text-sm text-muted-foreground"}><span >共 
{pagination.value?.total}
 条</span>
<span >每页</span>
<select className={"h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"} value={pagination.value?.pageSize ?? ''} onChange={(e) => { pagination.value.pageSize = e.target.value }} onChange={(e) => { handlePageSizeChange(pagination.value?.pageSize) }}><option value={10}>10</option>
<option value={20}>20</option>
<option value={50}>50</option>
<option value={100}>100</option></select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<div className={"flex items-center gap-1 mx-2"}><span className={"text-sm"}>{pagination.value?.current}</span>
<span className={"text-sm text-muted-foreground"}>/</span>
<span className={"text-sm text-muted-foreground"}>{totalPages.value || 1}</span></div>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages.value} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >商家详情</DialogTitle></DialogHeader>
{selectedMerchant.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>商家ID</label>
<p className={"text-sm"}>{selectedMerchant.value?.id}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>商家名称</label>
<p className={"text-sm"}>{selectedMerchant.value?.name}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>联系人</label>
<p className={"text-sm"}>{selectedMerchant.value?.contactPerson || '-'}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>手机号</label>
<p className={"text-sm"}>{selectedMerchant.value?.phone || '-'}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm font-medium text-muted-foreground"}>地址</label>
<p className={"text-sm"}>{selectedMerchant.value?.address || '-'}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm font-medium text-muted-foreground"}>描述</label>
<p className={"text-sm"}>{(selectedMerchant.value as any).description || '-'}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>状态</label>
<div ><Badge variant={statusMap[selectedMerchant.value?.status]?.variant || 'outline'} className={cn("", {
                    'bg-yellow-100 text-yellow-800 hover:bg-yellow-100': selectedMerchant.value?.status === 'pending',
                    'bg-green-100 text-green-800 hover:bg-green-100': selectedMerchant.value?.status === 'approved',
                    'bg-red-100 text-red-800 hover:bg-red-100': selectedMerchant.value?.status === 'rejected'
                  })}>{statusMap[selectedMerchant.value?.status]?.label || selectedMerchant.value?.status}</Badge></div></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>评分</label>
<p className={"text-sm"}>{(selectedMerchant.value as any).rating || '-'}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm font-medium text-muted-foreground"}>创建时间</label>
<p className={"text-sm"}>{selectedMerchant.value?.createTime}</p></div></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button>
{selectedMerchant.value?.status === 'pending' ? (<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} onClick={(e) => { handleApprove(selectedMerchant.value!) }}> 审核通过 </Button>) : null}
{selectedMerchant.value?.status === 'pending' ? (<Button variant={"destructive"} onClick={(e) => { handleReject(selectedMerchant.value!) }}> 审核拒绝 </Button>) : null}</DialogFooter></DialogContent></Dialog>
<Dialog open={rejectDialogVisible.value} onOpenChange={(v) => { rejectDialogVisible.value = v }}><DialogContent className={"sm:max-w-[400px]"}><DialogHeader ><DialogTitle >拒绝原因</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>请填写拒绝原因</label>
<textarea className={"flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={rejectReason.value ?? ''} onChange={(e) => { rejectReason.value = e.target.value }} placeholder={"请输入拒绝原因"} rows={4} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { rejectDialogVisible.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={confirmReject}>确认拒绝</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={confirmDialog.value?.visible} onOpenChange={(v) => { confirmDialog.value.visible = v }}><DialogContent className={"sm:max-w-[425px]"}><DialogHeader ><DialogTitle >{confirmDialog.value?.title}</DialogTitle>
<DialogDescription >{confirmDialog.value?.message}</DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialog.value.visible = false }}> 取消 </Button>
<Button variant={confirmDialog.value?.type === 'danger' ? 'destructive' : 'default'} onClick={handleConfirm} className={cn("", { 'bg-green-600 hover:bg-green-700': confirmDialog.value?.type === 'success' })}> 确定 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
