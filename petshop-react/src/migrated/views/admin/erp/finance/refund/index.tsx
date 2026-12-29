// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/finance/refund/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Clock, Coins, FileText, CheckCircle, FileX } from '@/migration/compat/icons'
import { getRefundManagementList } from '@/api/erp/refund-management'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const statistics = ref({ pendingCount: 0, totalAmount: 0, monthCount: 0, successRate: 0 })
const searchForm = reactive({ orderNo: '', status: '', dateRange: [] })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentRefund = ref({ refundNo: '', orderNo: '', refundAmount: 0, reason: '', status: '', applyDate: '' })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getRefundManagementList({ page: pagination.page, size: pagination.size, ...searchForm })
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => { pagination.page = 1; fetchData() }
const handleReset = () => { searchForm.orderNo = ''; searchForm.status = ''; searchForm.dateRange = []; handleSearch() }
const handlePageChange = (page: number) => { pagination.page = page; fetchData() }
const handleViewDetail = (row: any) => { currentRefund.value = { ...row }; dialogVisible.value = true }
const handleApprove = (row: any) => { toast.info('通过功能待实现') }
const handleReject = (row: any) => { toast.info('拒绝功能待实现') }

onMounted(() => { fetchData() })

    return { __jsx: () => (
<div className={"vs-mkp6cc refund-container p-5"}><Card ><CardHeader className={"pb-6"}><CardTitle className={"text-xl font-bold"}>退款管理</CardTitle></CardHeader>
<CardContent ><div className={"grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6"}><Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>待审核退款</CardTitle>
<div className={"text-2xl font-bold text-yellow-600"}>{statistics.value?.pendingCount}
 
<Clock className={"inline ml-2 h-4 w-4 text-muted-foreground"} /></div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>退款总金额</CardTitle>
<div className={"text-2xl font-bold text-red-500"}> ¥
{statistics.value?.totalAmount.toFixed(2)}
 
<Coins className={"inline ml-2 h-4 w-4 text-muted-foreground"} /></div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>本月退款数</CardTitle>
<div className={"text-2xl font-bold"}>{statistics.value?.monthCount}
 
<FileText className={"inline ml-2 h-4 w-4 text-muted-foreground"} /></div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>退款成功率</CardTitle>
<div className={"text-2xl font-bold text-green-600"}>{statistics.value?.successRate}
% 
<CheckCircle className={"inline ml-2 h-4 w-4 text-muted-foreground"} /></div></CardHeader></Card></div>
<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
<span className={"ml-3 text-muted-foreground"}>加载中...</span></div>
null
null</CardContent></Card>
<Dialog onOpenChange={(e) => { dialogVisible.value = e }}><DialogContent className={"max-w-[700px]"}><DialogHeader ><DialogTitle >退款详情</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>退款单号</label>
<p className={"text-sm"}>{currentRefund.value?.refundNo}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>订单编号</label>
<p className={"text-sm"}>{currentRefund.value?.orderNo}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>退款金额</label>
<p className={"text-sm text-red-500"}>¥
{currentRefund.value?.refundAmount.toFixed(2)}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>状态</label>
<Badge variant={"warning"}>待审核</Badge>
null
null</div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm font-medium text-muted-foreground"}>退款原因</label>
<p className={"text-sm"}>{currentRefund.value?.reason}</p></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
