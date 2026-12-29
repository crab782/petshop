// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/finance/deposit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Wallet, Clock, Coins, Store, Search, RefreshCw, FileX } from '@/migration/compat/icons'
import { getDepositManagementList } from '@/api/erp/deposit-management'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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
const statistics = ref({ totalAmount: 0, refundAmount: 0, deductAmount: 0, merchantCount: 0 })
const searchForm = reactive({ merchantName: '', status: '' })
const tableData = ref([])
const loading = ref(false)
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const currentDeposit = ref({ merchantName: '', depositAmount: 0, payDate: '', status: '', remark: '' })

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getDepositManagementList({ page: pagination.page, size: pagination.size, ...searchForm })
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
const handleReset = () => { searchForm.merchantName = ''; searchForm.status = ''; handleSearch() }
const handlePageChange = (page: number) => { pagination.page = page; fetchData() }
const handleViewDetail = (row: any) => { currentDeposit.value = { ...row }; dialogVisible.value = true }
const handleDeduct = (row: any) => { toast.info('扣除功能待实现') }
const handleRefund = (row: any) => { toast.info('退还功能待实现') }

onMounted(() => { fetchData() })

    return { __jsx: () => (
<div className={"vs-6rtr4g deposit-container p-5"}><Card ><CardHeader className={"pb-6"}><CardTitle className={"text-xl font-bold"}>保证金管理</CardTitle></CardHeader>
<CardContent ><div className={"grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6"}><Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>保证金总额</CardTitle>
<div className={"text-2xl font-bold text-red-500"}> ¥
{statistics.value?.totalAmount.toFixed(2)}
 
<Wallet className={"inline ml-2 h-4 w-4 text-muted-foreground"} /></div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>待退还金额</CardTitle>
<div className={"text-2xl font-bold text-yellow-600"}> ¥
{statistics.value?.refundAmount.toFixed(2)}
 
<Clock className={"inline ml-2 h-4 w-4 text-muted-foreground"} /></div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>已扣除金额</CardTitle>
<div className={"text-2xl font-bold text-red-600"}> ¥
{statistics.value?.deductAmount.toFixed(2)}
 
<Coins className={"inline ml-2 h-4 w-4 text-muted-foreground"} /></div></CardHeader></Card>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-sm font-medium text-muted-foreground"}>缴纳商家数</CardTitle>
<div className={"text-2xl font-bold"}>{statistics.value?.merchantCount}
 
<Store className={"inline ml-2 h-4 w-4 text-muted-foreground"} /></div></CardHeader></Card></div>
<div className={"flex flex-wrap items-end gap-4 mb-6"}><div className={"flex flex-col gap-1"}><label className={"text-sm font-medium"}>商家名称</label>
<Input className={"w-[200px]"} placeholder={"请输入商家名称"} /></div>
<div className={"flex flex-col gap-1"}><label className={"text-sm font-medium"}>状态</label>
<Select className={"w-[150px]"} placeholder={"请选择状态"}><SelectTrigger ><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"normal"}>正常</SelectItem>
<SelectItem value={"pending_refund"}>待退还</SelectItem>
<SelectItem value={"refunded"}>已退还</SelectItem>
<SelectItem value={"deducted"}>已扣除</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button variant={"default"} onClick={handleSearch}><Search className={"mr-2 h-4 w-4"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"mr-2 h-4 w-4"} />
 重置 </Button></div></div>
<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
<span className={"ml-3 text-muted-foreground"}>加载中...</span></div>
null
null</CardContent></Card>
<Dialog onOpenChange={(e) => { dialogVisible.value = e }}><DialogContent className={"max-w-[700px]"}><DialogHeader ><DialogTitle >保证金详情</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>商家名称</label>
<p className={"text-sm"}>{currentDeposit.value?.merchantName}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>保证金金额</label>
<p className={"text-sm text-red-500"}>¥
{currentDeposit.value?.depositAmount.toFixed(2)}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>缴纳日期</label>
<p className={"text-sm"}>{currentDeposit.value?.payDate}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>状态</label>
<Badge variant={"success"}>正常</Badge>
null
null</div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm font-medium text-muted-foreground"}>备注</label>
<p className={"text-sm"}>{currentDeposit.value?.remark || '-'}</p></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
