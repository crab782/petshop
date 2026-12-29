// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/erp/inventory/warning.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { AlertTriangle, Settings } from '@/migration/compat/icons'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'

export const Warning = WarningPage
export default function WarningPage() {
  const __vm = useCompatSetup(() => {
interface WarningItem {
  id: number
  name: string
  warningType: 'low_stock' | 'near_expiry'
  currentStock: number
  warningThreshold: number
  warehouse: string
  expiryDate?: string
}

const warnings = ref<WarningItem[]>([])
const ruleDialogVisible = ref(false)
const warningType = ref<'all' | 'low_stock' | 'near_expiry'>('all')

const ruleForm = ref({
  lowStockThreshold: 10,
  nearExpiryDays: 30,
  enableEmailNotify: true,
  enableSmsNotify: false
})

const loading = ref(false)

const fetchWarnings = async () => {
  warnings.value = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    name: `商品名称${i + 1}`,
    warningType: i % 2 === 0 ? 'low_stock' : 'near_expiry',
    currentStock: Math.floor(Math.random() * 10),
    warningThreshold: Math.floor(Math.random() * 10) + 5,
    warehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
    expiryDate: i % 2 === 1 ? new Date(Date.now() + Math.floor(Math.random() * 30) * 86400000).toISOString().split('T')[0] : undefined
  }))
}

const handleProcess = (row: WarningItem, action: string) => {
  toast.success(`${action}处理成功`)
  fetchWarnings()
}

const handleSaveRules = () => {
  toast.success('预警规则保存成功')
  ruleDialogVisible.value = false
}

const getWarningTypeLabel = (type: string) => {
  return type === 'low_stock' ? '低库存预警' : '近效期预警'
}

const getWarningTypeVariant = (type: string): 'warning' | 'destructive' => {
  return type === 'low_stock' ? 'warning' : 'destructive'
}

const filteredWarnings = ref(warnings.value)

const applyFilter = () => {
  if (warningType.value === 'all') {
    filteredWarnings.value = warnings.value
  } else {
    filteredWarnings.value = warnings.value.filter(w => w.warningType === warningType.value)
  }
}

onMounted(() => {
  fetchWarnings()
  applyFilter()
})

    return { __jsx: () => (
<div className={"vs-g8vuae p-6"}><Card ><CardHeader ><div className={"flex items-center justify-between flex-wrap gap-3"}><CardTitle >库存预警</CardTitle>
<div className={"flex items-center gap-3"}><div className={"flex items-center gap-2"}><Button variant={warningType.value === 'all' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { warningType.value = 'all'; applyFilter() }}> 全部 </Button>
<Button variant={warningType.value === 'low_stock' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { warningType.value = 'low_stock'; applyFilter() }}> 低库存 </Button>
<Button variant={warningType.value === 'near_expiry' ? 'default' : 'outline'} size={"sm"} onClick={(e) => { warningType.value = 'near_expiry'; applyFilter() }}> 近效期 </Button></div>
<Button variant={"outline"} onClick={(e) => { ruleDialogVisible.value = true }}><Settings className={"w-4 h-4 mr-2"} />
 预警规则设置 </Button></div></div></CardHeader>
<CardContent ><Table ><TableHeader ><TableRow ><TableHead className={"min-w-[200px]"}>商品名称</TableHead>
<TableHead className={"w-[120px]"}>预警类型</TableHead>
<TableHead className={"w-[120px]"}>当前库存</TableHead>
<TableHead className={"w-[120px]"}>预警阈值</TableHead>
<TableHead className={"w-[120px]"}>仓库</TableHead>
<TableHead className={"w-[280px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(filteredWarnings.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.name}</TableCell>
<TableCell ><Badge variant={getWarningTypeVariant(row.warningType)}>{getWarningTypeLabel(row.warningType)}</Badge></TableCell>
<TableCell ><span className={"text-red-500 font-semibold text-base"}>{row.currentStock}</span></TableCell>
<TableCell >{row.warningThreshold}</TableCell>
<TableCell >{row.warehouse}</TableCell>
<TableCell ><div className={"flex items-center gap-2"}><Button variant={"success"} size={"sm"} onClick={(e) => { handleProcess(row, '补货') }}> 补货 </Button>
<Button variant={"warning"} size={"sm"} onClick={(e) => { handleProcess(row, '调整阈值') }}> 调整阈值 </Button>
<Button variant={"outline"} size={"sm"} onClick={(e) => { handleProcess(row, '忽略') }}> 忽略 </Button></div></TableCell></TableRow>))}</TableBody></Table></CardContent></Card>
<Dialog ><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >预警规则设置</DialogTitle></DialogHeader>
<div className={"grid gap-4 py-4"}><div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>低库存预警阈值</Label>
<div className={"col-span-3 flex items-center gap-2"}><Input className={"w-[200px]"} type={"number"} min={1} max={1000} />
<span className={"text-xs text-muted-foreground"}>当库存低于此值时触发预警</span></div></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>近效期预警天数</Label>
<div className={"col-span-3 flex items-center gap-2"}><Input className={"w-[200px]"} type={"number"} min={1} max={365} />
<span className={"text-xs text-muted-foreground"}>距离过期天数少于此值时触发预警</span></div></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>邮件通知</Label>
<div className={"col-span-3"}><Switch  /></div></div>
<div className={"grid grid-cols-4 items-center gap-4"}><Label className={"text-right"}>短信通知</Label>
<div className={"col-span-3"}><Switch  /></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { ruleDialogVisible.value = false }}>取消</Button>
<Button onClick={handleSaveRules}>保存</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
