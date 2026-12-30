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
<Input className={"w-[200px]"} value={searchForm.merchantName ?? ''} onChange={(e) => { searchForm.merchantName = e.target?.value ?? e }} placeholder={"请输入商家名称"} /></div>
<div className={"flex flex-col gap-1"}><label className={"text-sm font-medium"}>状态</label>
<Select className={"w-[150px]"} value={searchForm.status} onValueChange={(v) => { searchForm.status = v }} placeholder={"请选择状态"}><SelectTrigger ><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"normal"}>正常</SelectItem>
<SelectItem value={"pending_refund"}>待退还</SelectItem>
<SelectItem value={"refunded"}>已退还</SelectItem>
<SelectItem value={"deducted"}>已扣除</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button variant={"default"} onClick={handleSearch}><Search className={"mr-2 h-4 w-4"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"mr-2 h-4 w-4"} />
 重置 </Button></div></div>
{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
<span className={"ml-3 text-muted-foreground"}>加载中...</span></div>) : ((tableData.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-12 text-muted-foreground"}><FileX className={"h-12 w-12 mb-3"} />
<p >暂无数据</p></div>) : (<div className={"space-y-4"}><div className={"relative overflow-x-auto rounded-md border"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-3 text-left font-medium"}>商家名称</th>
<th className={"px-4 py-3 text-right font-medium"}>保证金金额</th>
<th className={"px-4 py-3 text-left font-medium"}>缴纳日期</th>
<th className={"px-4 py-3 text-center font-medium"}>状态</th>
<th className={"px-4 py-3 text-left font-medium"}>备注</th>
<th className={"px-4 py-3 text-right font-medium"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.id}><td className={"px-4 py-3"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-right text-red-500"}>¥
{row.depositAmount.toFixed(2)}</td>
<td className={"px-4 py-3"}>{row.payDate}</td>
<td className={"px-4 py-3 text-center"}>{row.status === 'normal' ? (<Badge variant={"success"}>正常</Badge>) : ((row.status === 'pending_refund' ? (<Badge variant={"warning"}>待退还</Badge>) : ((row.status === 'refunded' ? (<Badge variant={"outline"}>已退还</Badge>) : (<Badge variant={"destructive"}>已扣除</Badge>)))))}
{row.status === 'pending_refund' ? (<Badge variant={"warning"}>待退还</Badge>) : ((row.status === 'refunded' ? (<Badge variant={"outline"}>已退还</Badge>) : (<Badge variant={"destructive"}>已扣除</Badge>)))}
{row.status === 'refunded' ? (<Badge variant={"outline"}>已退还</Badge>) : (<Badge variant={"destructive"}>已扣除</Badge>)}
null</td>
<td className={"px-4 py-3"}>{row.remark || '-'}</td>
<td className={"px-4 py-3 text-right"}><div className={"flex justify-end gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'normal' ? (<Button variant={"outline"} size={"sm"} onClick={(e) => { handleDeduct(row) }}>扣除</Button>) : null}
{row.status === 'pending_refund' || row.status === 'normal' ? (<Button variant={"default"} size={"sm"} onClick={(e) => { handleRefund(row) }}>退还</Button>) : null}</div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条 </div>
<div className={"flex gap-2"}><Select className={"w-[100px]"} value={pagination.size} onValueChange={(v) => { pagination.size = v }}><SelectTrigger ><SelectValue >{pagination.size}
 条/页</SelectValue></SelectTrigger>
<SelectContent ><SelectItem value={10}>10 条/页</SelectItem>
<SelectItem value={20}>20 条/页</SelectItem>
<SelectItem value={50}>50 条/页</SelectItem>
<SelectItem value={100}>100 条/页</SelectItem></SelectContent></Select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page >= Math.ceil(pagination.total / pagination.size)} onClick={(e) => { handlePageChange(pagination.page + 1) }}> 下一页 </Button></div></div></div></div>)))}
{tableData.value?.length === 0 ? (<div className={"flex flex-col items-center justify-center py-12 text-muted-foreground"}><FileX className={"h-12 w-12 mb-3"} />
<p >暂无数据</p></div>) : (<div className={"space-y-4"}><div className={"relative overflow-x-auto rounded-md border"}><table className={"w-full text-sm"}><thead className={"bg-muted"}><tr ><th className={"px-4 py-3 text-left font-medium"}>商家名称</th>
<th className={"px-4 py-3 text-right font-medium"}>保证金金额</th>
<th className={"px-4 py-3 text-left font-medium"}>缴纳日期</th>
<th className={"px-4 py-3 text-center font-medium"}>状态</th>
<th className={"px-4 py-3 text-left font-medium"}>备注</th>
<th className={"px-4 py-3 text-right font-medium"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-t hover:bg-muted/50"} key={row.id}><td className={"px-4 py-3"}>{row.merchantName}</td>
<td className={"px-4 py-3 text-right text-red-500"}>¥
{row.depositAmount.toFixed(2)}</td>
<td className={"px-4 py-3"}>{row.payDate}</td>
<td className={"px-4 py-3 text-center"}>{row.status === 'normal' ? (<Badge variant={"success"}>正常</Badge>) : ((row.status === 'pending_refund' ? (<Badge variant={"warning"}>待退还</Badge>) : ((row.status === 'refunded' ? (<Badge variant={"outline"}>已退还</Badge>) : (<Badge variant={"destructive"}>已扣除</Badge>)))))}
{row.status === 'pending_refund' ? (<Badge variant={"warning"}>待退还</Badge>) : ((row.status === 'refunded' ? (<Badge variant={"outline"}>已退还</Badge>) : (<Badge variant={"destructive"}>已扣除</Badge>)))}
{row.status === 'refunded' ? (<Badge variant={"outline"}>已退还</Badge>) : (<Badge variant={"destructive"}>已扣除</Badge>)}
null</td>
<td className={"px-4 py-3"}>{row.remark || '-'}</td>
<td className={"px-4 py-3 text-right"}><div className={"flex justify-end gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'normal' ? (<Button variant={"outline"} size={"sm"} onClick={(e) => { handleDeduct(row) }}>扣除</Button>) : null}
{row.status === 'pending_refund' || row.status === 'normal' ? (<Button variant={"default"} size={"sm"} onClick={(e) => { handleRefund(row) }}>退还</Button>) : null}</div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条 </div>
<div className={"flex gap-2"}><Select className={"w-[100px]"} value={pagination.size} onValueChange={(v) => { pagination.size = v }}><SelectTrigger ><SelectValue >{pagination.size}
 条/页</SelectValue></SelectTrigger>
<SelectContent ><SelectItem value={10}>10 条/页</SelectItem>
<SelectItem value={20}>20 条/页</SelectItem>
<SelectItem value={50}>50 条/页</SelectItem>
<SelectItem value={100}>100 条/页</SelectItem></SelectContent></Select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { handlePageChange(pagination.page - 1) }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page >= Math.ceil(pagination.total / pagination.size)} onClick={(e) => { handlePageChange(pagination.page + 1) }}> 下一页 </Button></div></div></div></div>)}
null</CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }} onOpenChange={(e) => { dialogVisible.value = e }}><DialogContent className={"max-w-[700px]"}><DialogHeader ><DialogTitle >保证金详情</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>商家名称</label>
<p className={"text-sm"}>{currentDeposit.value?.merchantName}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>保证金金额</label>
<p className={"text-sm text-red-500"}>¥
{currentDeposit.value?.depositAmount.toFixed(2)}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>缴纳日期</label>
<p className={"text-sm"}>{currentDeposit.value?.payDate}</p></div>
<div className={"space-y-1"}><label className={"text-sm font-medium text-muted-foreground"}>状态</label>
{currentDeposit.value?.status === 'normal' ? (<Badge variant={"success"}>正常</Badge>) : ((currentDeposit.value?.status === 'refunded' ? (<Badge variant={"outline"}>已退还</Badge>) : (<Badge variant={"destructive"}>已扣除</Badge>)))}
{currentDeposit.value?.status === 'refunded' ? (<Badge variant={"outline"}>已退还</Badge>) : (<Badge variant={"destructive"}>已扣除</Badge>)}
null</div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm font-medium text-muted-foreground"}>备注</label>
<p className={"text-sm"}>{currentDeposit.value?.remark || '-'}</p></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
