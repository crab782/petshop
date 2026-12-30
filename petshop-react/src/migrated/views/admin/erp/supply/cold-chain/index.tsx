// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/supply/cold-chain/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Truck, CheckCircle, AlertTriangle, Gauge, Search, RefreshCw, Download } from '@/migration/compat/icons'
import { getColdChainMonitorList } from '@/api/erp/cold-chain'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const statistics = ref({
  inTransit: 0,
  normal: 0,
  abnormal: 0,
  avgTemp: 4.5
})

const searchForm = reactive({
  orderNo: '',
  logisticsProvider: '',
  tempStatus: '',
  dateRange: []
})

const tableData = ref([])
const loading = ref(false)

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const dialogVisible = ref(false)
const chartDialogVisible = ref(false)
const currentOrder = ref({
  orderNo: '',
  trackingNo: '',
  logisticsProvider: '',
  tempStatus: '',
  currentTemp: 0,
  targetTempRange: '',
  startTime: '',
  estimatedArrival: '',
  fromAddress: '',
  toAddress: '',
  tempRecords: []
})

const chartRef = ref(null)

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const res = await getColdChainMonitorList(params)
    if (res.code === 0) {
      tableData.value = res.data.records
      pagination.total = res.data.total
      statistics.value.inTransit = res.data.total
      statistics.value.normal = res.data.records.filter((item: any) => item.tempStatus === 'normal').length
      statistics.value.abnormal = res.data.records.filter((item: any) => item.tempStatus === 'abnormal').length
    }
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.orderNo = ''
  searchForm.logisticsProvider = ''
  searchForm.tempStatus = ''
  searchForm.dateRange = []
  handleSearch()
}

const handleViewDetail = (row: any) => {
  currentOrder.value = { ...row }
  dialogVisible.value = true
}

const handleViewTempChart = (row: any) => {
  currentOrder.value = { ...row }
  chartDialogVisible.value = true
}

const handleExport = () => {
  toast.info('导出报表功能待实现')
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-dtydjz p-5"}><Card vSlotHeader={() => (<><div className={"flex justify-between items-center"}><span className={"text-lg font-semibold"}>冷链监控</span>
<Button onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出报表 </Button></div></>)}><div className={"grid grid-cols-4 gap-5 mb-4"}><div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><Truck className={"w-4 h-4"} />
<span className={"text-sm"}>在途冷链订单</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.inTransit}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><CheckCircle className={"w-4 h-4"} />
<span className={"text-sm"}>温度正常订单</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.normal}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><AlertTriangle className={"w-4 h-4"} />
<span className={"text-sm"}>温度异常订单</span></div>
<div className={"text-2xl font-bold text-red-500"}>{statistics.value?.abnormal}</div></div>
<div className={"p-4 rounded-lg border bg-card"}><div className={"flex items-center gap-2 text-muted-foreground mb-2"}><Gauge className={"w-4 h-4"} />
<span className={"text-sm"}>平均温度</span></div>
<div className={"text-2xl font-bold"}>{statistics.value?.avgTemp.toFixed(1)}
°C</div></div></div>
<div className={"flex flex-wrap gap-4 mb-4 p-4 rounded-lg border bg-muted/30"}><div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>订单编号</label>
<Input className={"w-48"} value={searchForm.orderNo ?? ''} onChange={(e) => { searchForm.orderNo = e.target?.value ?? e }} placeholder={"请输入订单编号"} /></div>
<div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>物流商</label>
<Select value={searchForm.logisticsProvider} onValueChange={(v) => { searchForm.logisticsProvider = v }}><SelectTrigger className={"w-48"}><SelectValue placeholder={"请选择物流商"} /></SelectTrigger>
<SelectContent ><SelectItem value={"sf_cold"}>顺丰冷运</SelectItem>
<SelectItem value={"jd_cold"}>京东冷链</SelectItem>
<SelectItem value={"zt_cold"}>中通冷链</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><label className={"text-sm text-muted-foreground"}>温度状态</label>
<Select value={searchForm.tempStatus} onValueChange={(v) => { searchForm.tempStatus = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"normal"}>正常</SelectItem>
<SelectItem value={"abnormal"}>异常</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50"}><th className={"px-4 py-3 text-left text-sm font-medium border-b"}>订单编号</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>物流商</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>运单号</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>当前温度</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>目标温度范围</th>
<th className={"px-4 py-3 text-center text-sm font-medium border-b"}>温度状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>启运时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>预计到达</th>
<th className={"px-4 py-3 text-left text-sm font-medium border-b"}>操作</th></tr></thead>
<tbody >{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}><div className={"flex items-center justify-center"}><svg className={"animate-spin h-5 w-5 mr-2"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} fill={"none"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg>
 加载中... </div></td></tr>) : ((tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.orderNo}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.logisticsProvider}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.trackingNo}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}><span className={cn("", row.currentTemp >= 2 && row.currentTemp <= 8 ? 'text-green-500 font-bold' : 'text-red-500 font-bold')}>{row.currentTemp}
°C </span></td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.targetTempRange}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.tempStatus === 'normal' ? (<Badge className={"bg-green-500"} variant={"default"}>正常</Badge>) : (<Badge variant={"destructive"}>异常</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.startTime}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.estimatedArrival}</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button className={"text-red-600 hover:text-red-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleViewTempChart(row) }}>温度曲线</Button></div></td></tr>)))))}
{tableData.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"9"}>暂无数据</td></tr>) : ((tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.orderNo}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.logisticsProvider}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.trackingNo}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}><span className={cn("", row.currentTemp >= 2 && row.currentTemp <= 8 ? 'text-green-500 font-bold' : 'text-red-500 font-bold')}>{row.currentTemp}
°C </span></td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.targetTempRange}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.tempStatus === 'normal' ? (<Badge className={"bg-green-500"} variant={"default"}>正常</Badge>) : (<Badge variant={"destructive"}>异常</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.startTime}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.estimatedArrival}</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button className={"text-red-600 hover:text-red-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleViewTempChart(row) }}>温度曲线</Button></div></td></tr>)))}
{(tableData.value)?.map((row) => (<tr className={"hover:bg-muted/30 transition-colors"} key={row.id}><td className={"px-4 py-3 text-sm border-b"}>{row.orderNo}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.logisticsProvider}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.trackingNo}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}><span className={cn("", row.currentTemp >= 2 && row.currentTemp <= 8 ? 'text-green-500 font-bold' : 'text-red-500 font-bold')}>{row.currentTemp}
°C </span></td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.targetTempRange}</td>
<td className={"px-4 py-3 text-sm text-center border-b"}>{row.tempStatus === 'normal' ? (<Badge className={"bg-green-500"} variant={"default"}>正常</Badge>) : (<Badge variant={"destructive"}>异常</Badge>)}
null</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.startTime}</td>
<td className={"px-4 py-3 text-sm border-b"}>{row.estimatedArrival}</td>
<td className={"px-4 py-3 text-sm border-b"}><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button className={"text-red-600 hover:text-red-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleViewTempChart(row) }}>温度曲线</Button></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><select className={"h-9 rounded-md border border-input bg-background px-3 text-sm"} value={pagination.size ?? ''} onChange={(e) => { pagination.size = e.target.value }} onChange={fetchData}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; fetchData() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.size >= pagination.total} onClick={(e) => { pagination.page++; fetchData() }}>下一页</Button></div></div></div></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-3xl"}><DialogHeader ><DialogTitle >冷链订单详情</DialogTitle></DialogHeader>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>订单编号</label>
<p className={"text-sm font-medium"}>{currentOrder.value?.orderNo}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>运单号</label>
<p className={"text-sm font-medium"}>{currentOrder.value?.trackingNo}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>物流商</label>
<p className={"text-sm font-medium"}>{currentOrder.value?.logisticsProvider}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>温度状态</label>
<p >{currentOrder.value?.tempStatus === 'normal' ? (<Badge className={"bg-green-500"} variant={"default"}>正常</Badge>) : (<Badge variant={"destructive"}>异常</Badge>)}
null</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>当前温度</label>
<p className={"text-sm font-medium"}>{currentOrder.value?.currentTemp}
°C</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>目标温度范围</label>
<p className={"text-sm font-medium"}>{currentOrder.value?.targetTempRange}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>启运时间</label>
<p className={"text-sm font-medium"}>{currentOrder.value?.startTime}</p></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>预计到达</label>
<p className={"text-sm font-medium"}>{currentOrder.value?.estimatedArrival}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>发货地址</label>
<p className={"text-sm font-medium"}>{currentOrder.value?.fromAddress}</p></div>
<div className={"space-y-1 col-span-2"}><label className={"text-sm text-muted-foreground"}>收货地址</label>
<p className={"text-sm font-medium"}>{currentOrder.value?.toAddress}</p></div></div>
{currentOrder.value?.tempRecords && currentOrder.value?.tempRecords.length > 0 ? (<div className={"mt-4 pt-4 border-t"}><h4 className={"text-sm font-medium mb-3"}>温度记录</h4>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50"}><th className={"px-3 py-2 text-left text-sm font-medium border-b"}>记录时间</th>
<th className={"px-3 py-2 text-center text-sm font-medium border-b"}>温度</th>
<th className={"px-3 py-2 text-left text-sm font-medium border-b"}>位置</th>
<th className={"px-3 py-2 text-center text-sm font-medium border-b"}>状态</th></tr></thead>
<tbody >{(currentOrder.value?.tempRecords)?.map((record) => (<tr className={"hover:bg-muted/30"} key={record.id}><td className={"px-3 py-2 text-sm border-b"}>{record.recordTime}</td>
<td className={"px-3 py-2 text-sm text-center border-b"}><span className={cn("", record.temperature >= 2 && record.temperature <= 8 ? 'text-green-500 font-bold' : 'text-red-500 font-bold')}>{record.temperature}
°C </span></td>
<td className={"px-3 py-2 text-sm border-b"}>{record.location}</td>
<td className={"px-3 py-2 text-sm text-center border-b"}>{record.status === 'normal' ? (<Badge className={"bg-green-500"} variant={"default"}>正常</Badge>) : (<Badge variant={"destructive"}>异常</Badge>)}
null</td></tr>))}</tbody></table></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={chartDialogVisible.value} onOpenChange={(v) => { chartDialogVisible.value = v }}><DialogContent className={"max-w-4xl"}><DialogHeader ><DialogTitle >温度变化曲线</DialogTitle></DialogHeader>
<div className={"h-96 w-full"} ref={__bindRef(chartRef)} />
<DialogFooter ><Button variant={"outline"} onClick={(e) => { chartDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
