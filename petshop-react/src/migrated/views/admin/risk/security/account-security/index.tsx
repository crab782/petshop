// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/security/account-security/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Icon } from '@/components/Icon'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
// 统计信息
const stats = ref({
  abnormalLogin: 45,
  loginFailures: 128,
  differentLocation: 23,
  avgRiskScore: 75
})

// 筛选条件
const filter = reactive({
  abnormalType: '',
  riskLevel: ''
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 数据
const abnormalLogins = ref<any[]>([])
const loginLogs = ref<any[]>([])
const riskAssessments = ref<any[]>([])
const selectedAccounts = ref<any[]>([])
const selectAll = ref(false)

// 安全建议
const securitySuggestions = ref([
  {
    type: 'primary',
    icon: 'lock',
    title: '启用双重验证',
    description: '建议所有账号启用短信或邮箱双重验证'
  },
  {
    type: 'warning',
    icon: 'key',
    title: '强密码策略',
    description: '密码长度至少 8 位，包含大小写字母和数字'
  },
  {
    type: 'danger',
    icon: 'bell',
    title: '异常登录提醒',
    description: '开启异地登录和异常设备登录实时通知'
  },
  {
    type: 'info',
    icon: 'timer',
    title: '定期修改密码',
    description: '建议每 90 天更换一次密码'
  }
])

// Dialog 控制
const loginLogDialog = ref(false)
const riskAssessmentDialog = ref(false)
const riskDetailDialog = ref(false)
const currentRow = ref<any>(null)
const currentRiskItem = ref<any>(null)

// 获取异常类型标签
const getAbnormalTypeBadgeVariant = (type: string): 'default' | 'secondary' | 'destructive' | 'warning' => {
  const typeMap: Record<string, any> = {
    different_location: 'warning',
    frequent_failure: 'destructive',
    abnormal_device: 'destructive',
    abnormal_ip: 'warning'
  }
  return typeMap[type] || 'default'
}

// 获取异常类型文本
const getAbnormalTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    different_location: '异地登录',
    frequent_failure: '频繁登录失败',
    abnormal_device: '异常设备',
    abnormal_ip: '异常 IP'
  }
  return typeMap[type] || type
}

// 获取风险等级标签
const getRiskLevelBadgeVariant = (level: string): 'default' | 'secondary' | 'destructive' | 'warning' => {
  const levelMap: Record<string, any> = {
    low: 'default',
    medium: 'warning',
    high: 'destructive'
  }
  return levelMap[level] || 'default'
}

// 获取风险等级文本
const getRiskLevelText = (level: string) => {
  const levelMap: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高'
  }
  return levelMap[level] || level
}

// 获取风险评分标签
const getRiskScoreBadgeVariant = (score: number): 'default' | 'secondary' | 'destructive' | 'success' | 'warning' => {
  if (score < 40) return 'success'
  if (score < 70) return 'warning'
  return 'destructive'
}

// 获取建议图标样式
const getSuggestionIconClass = (type: string) => {
  const classMap: Record<string, string> = {
    primary: 'text-blue-500',
    warning: 'text-yellow-500',
    danger: 'text-red-500',
    info: 'text-gray-500'
  }
  return classMap[type] || 'text-gray-500'
}

// 加载异常登录
const loadAbnormalLogins = async () => {
  try {
    abnormalLogins.value = Array.from({ length: pagination.pageSize }, (_, i) => ({
      id: i + 1,
      username: `user${Math.floor(Math.random() * 1000)}`,
      abnormalType: ['different_location', 'frequent_failure', 'abnormal_device', 'abnormal_ip'][Math.floor(Math.random() * 4)],
      riskLevel: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
      ip: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      location: ['北京', '上海', '广州', '深圳', '未知地点'][Math.floor(Math.random() * 5)],
      device: ['Windows Chrome', 'Mac Safari', 'iPhone', 'Android'][Math.floor(Math.random() * 4)],
      browser: ['Chrome 120', 'Safari 17', 'Firefox 121'][Math.floor(Math.random() * 3)],
      loginTime: new Date().toLocaleString(),
      selected: false
    }))
    pagination.total = 45
  } catch (error) {
    toast.error('加载异常登录列表失败')
  }
}

// 加载登录日志
const loadLoginLogs = async () => {
  loginLogs.value = [
    { id: 1, username: 'user123', loginTime: '2024-01-15 10:30:00', ip: '192.168.1.100', location: '北京', device: 'Windows Chrome', browser: 'Chrome 120', status: 'success' },
    { id: 2, username: 'user456', loginTime: '2024-01-15 10:25:00', ip: '192.168.1.101', location: '上海', device: 'Mac Safari', browser: 'Safari 17', status: 'success' },
    { id: 3, username: 'user789', loginTime: '2024-01-15 10:20:00', ip: '192.168.1.102', location: '广州', device: 'iPhone', browser: 'Safari 17', status: 'failed' },
    { id: 4, username: 'user123', loginTime: '2024-01-15 10:15:00', ip: '192.168.1.100', location: '北京', device: 'Windows Chrome', browser: 'Chrome 120', status: 'failed' }
  ]
}

// 加载风险评估
const loadRiskAssessments = async () => {
  riskAssessments.value = [
    {
      id: 1,
      username: 'user123',
      riskScore: 85,
      riskFactors: ['异地登录', '频繁更换设备', '密码强度低'],
      suggestion: '建议启用双重验证并修改强密码'
    },
    {
      id: 2,
      username: 'user456',
      riskScore: 45,
      riskFactors: ['密码超过 90 天未更换'],
      suggestion: '建议定期更换密码'
    },
    {
      id: 3,
      username: 'user789',
      riskScore: 92,
      riskFactors: ['多次登录失败', '异常 IP 访问', '可疑设备'],
      suggestion: '建议立即强制下线并联系用户核实'
    }
  ]
}

// 处理全选
const toggleSelectAll = () => {
  abnormalLogins.value.forEach(item => {
    item.selected = selectAll.value
  })
  selectedAccounts.value = selectAll.value ? [...abnormalLogins.value] : []
}

// 批量强制下线
const batchForceOffline = () => {
  const selected = abnormalLogins.value.filter(item => item.selected)
  if (selected.length === 0) {
    toast.warning('请选择要下线的账号')
    return
  }
  
  if (confirm(`确定要强制下线选中的 ${selected.length} 个账号吗？`)) {
    toast.success('批量强制下线成功')
  }
}

// 查看登录日志
const viewLoginLog = (row: any) => {
  currentRow.value = row
  loginLogDialog.value = true
}

// 查看风险评估
const viewRiskAssessment = (row: any) => {
  currentRow.value = row
  riskAssessmentDialog.value = true
}

// 强制下线
const forceOffline = (row: any) => {
  if (confirm(`确定要强制下线用户 "${row.username}" 吗？`)) {
    toast.success('强制下线成功')
  }
}

// 查看风险详情
const viewRiskDetail = (row: any) => {
  currentRiskItem.value = row
  riskDetailDialog.value = true
}

// 发送建议
const sendSuggestion = (row: any) => {
  if (confirm(`向用户 "${row.username}" 发送安全建议？`)) {
    toast.success('建议已发送')
  }
}

// 分页
const prevPage = () => {
  if (pagination.currentPage > 1) {
    pagination.currentPage--
    loadAbnormalLogins()
  }
}

const nextPage = () => {
  if (pagination.currentPage * pagination.pageSize < pagination.total) {
    pagination.currentPage++
    loadAbnormalLogins()
  }
}

onMounted(() => {
  loadAbnormalLogins()
  loadLoginLogs()
  loadRiskAssessments()
})

    return { __jsx: () => (
<div className={"vs-hwuuia account-security-container p-5"}><div className={"stats-cards grid grid-cols-4 gap-5 mb-5"}><div className={"stat-card bg-white rounded-lg shadow hover:shadow-md transition-shadow p-4"}><div className={"flex items-center"}><div className={"stat-icon w-[60px] h-[60px] rounded-lg bg-red-500 flex items-center justify-center mr-4"}><Icon className={"text-white text-[30px]"} name={"alert-triangle"} /></div>
<div className={"stat-content flex-1"}><div className={"stat-value text-3xl font-bold text-gray-800"}>{stats.value?.abnormalLogin}</div>
<div className={"stat-label text-sm text-gray-500 mt-1"}>异常登录</div></div></div></div>
<div className={"stat-card bg-white rounded-lg shadow hover:shadow-md transition-shadow p-4"}><div className={"flex items-center"}><div className={"stat-icon w-[60px] h-[60px] rounded-lg bg-yellow-500 flex items-center justify-center mr-4"}><Icon className={"text-white text-[30px]"} name={"video-off"} /></div>
<div className={"stat-content flex-1"}><div className={"stat-value text-3xl font-bold text-gray-800"}>{stats.value?.loginFailures}</div>
<div className={"stat-label text-sm text-gray-500 mt-1"}>登录失败</div></div></div></div>
<div className={"stat-card bg-white rounded-lg shadow hover:shadow-md transition-shadow p-4"}><div className={"flex items-center"}><div className={"stat-icon w-[60px] h-[60px] rounded-lg bg-blue-500 flex items-center justify-center mr-4"}><Icon className={"text-white text-[30px]"} name={"map-pin"} /></div>
<div className={"stat-content flex-1"}><div className={"stat-value text-3xl font-bold text-gray-800"}>{stats.value?.differentLocation}</div>
<div className={"stat-label text-sm text-gray-500 mt-1"}>异地登录</div></div></div></div>
<div className={"stat-card bg-white rounded-lg shadow hover:shadow-md transition-shadow p-4"}><div className={"flex items-center"}><div className={"stat-icon w-[60px] h-[60px] rounded-lg bg-green-500 flex items-center justify-center mr-4"}><Icon className={"text-white text-[30px]"} name={"check-circle"} /></div>
<div className={"stat-content flex-1"}><div className={"stat-value text-3xl font-bold text-gray-800"}>{stats.value?.avgRiskScore}</div>
<div className={"stat-label text-sm text-gray-500 mt-1"}>平均风险评分</div></div></div></div></div>
<Card className={"abnormal-login-card mb-5"}><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >异常登录监控</CardTitle>
<div className={"flex items-center gap-2"}><Select className={"w-[150px]"} value={filter.abnormalType} onValueChange={(v) => { filter.abnormalType = v }} placeholder={"异常类型"}><SelectContent ><SelectItem value={"different_location"}>异地登录</SelectItem>
<SelectItem value={"frequent_failure"}>频繁登录失败</SelectItem>
<SelectItem value={"abnormal_device"}>异常设备</SelectItem>
<SelectItem value={"abnormal_ip"}>异常 IP</SelectItem></SelectContent></Select>
<Select className={"w-[120px]"} value={filter.riskLevel} onValueChange={(v) => { filter.riskLevel = v }} placeholder={"风险等级"}><SelectContent ><SelectItem value={"low"}>低</SelectItem>
<SelectItem value={"medium"}>中</SelectItem>
<SelectItem value={"high"}>高</SelectItem></SelectContent></Select>
<Button onClick={loadAbnormalLogins}><Icon className={"mr-1 h-4 w-4"} name={"search"} />
 搜索 </Button>
<Button variant={"destructive"} onClick={batchForceOffline}><Icon className={"mr-1 h-4 w-4"} name={"log-out"} />
 批量强制下线 </Button></div></div></CardHeader>
<CardContent ><div className={"overflow-x-auto"}>{abnormalLogins.value?.length > 0 ? (<Table ><TableHeader ><TableRow ><TableHead className={"w-[55px]"}><Checkbox modelValue={selectAll.value} onUpdate={(v) => { selectAll.value = v }} /></TableHead>
<TableHead className={"w-[120px]"}>用户名</TableHead>
<TableHead className={"w-[140px]"}>异常类型</TableHead>
<TableHead className={"w-[100px]"}>风险等级</TableHead>
<TableHead className={"w-[140px]"}>IP 地址</TableHead>
<TableHead className={"w-[120px]"}>登录地点</TableHead>
<TableHead className={"min-w-[180px]"}>设备信息</TableHead>
<TableHead className={"w-[150px]"}>浏览器</TableHead>
<TableHead className={"w-[180px]"}>登录时间</TableHead>
<TableHead className={"w-[220px] text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(abnormalLogins.value)?.map((item) => (<TableRow key={item.id}><TableCell ><Checkbox modelValue={item.selected} onUpdate={(v) => { item.selected = v }} /></TableCell>
<TableCell className={"font-medium"}>{item.username}</TableCell>
<TableCell ><Badge variant={getAbnormalTypeBadgeVariant(item.abnormalType)}>{getAbnormalTypeText(item.abnormalType)}</Badge></TableCell>
<TableCell ><Badge variant={getRiskLevelBadgeVariant(item.riskLevel)}>{getRiskLevelText(item.riskLevel)}</Badge></TableCell>
<TableCell >{item.ip}</TableCell>
<TableCell >{item.location}</TableCell>
<TableCell >{item.device}</TableCell>
<TableCell >{item.browser}</TableCell>
<TableCell >{item.loginTime}</TableCell>
<TableCell className={"text-right"}><Button variant={"link"} size={"sm"} onClick={(e) => { viewLoginLog(item) }}>登录日志</Button>
<Button variant={"link"} size={"sm"} onClick={(e) => { viewRiskAssessment(item) }}>风险评估</Button>
<Button variant={"destructive"} size={"sm"} onClick={(e) => { forceOffline(item) }}>强制下线</Button></TableCell></TableRow>))}</TableBody></Table>) : (<div className={"text-center py-8 text-gray-500"}>暂无数据</div>)}
null</div>
<div className={"pagination-container flex justify-end mt-5"}><div className={"flex items-center gap-2"}><span className={"text-sm text-gray-600"}>共 
{pagination.total}
 条</span>
<Select className={"w-[100px]"} value={pagination.pageSize} onValueChange={(v) => { pagination.pageSize = v }}><SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<Button variant={"outline"} size={"sm"} disabled={pagination.currentPage === 1} onClick={prevPage}> 上一页 </Button>
<span className={"text-sm"}>第 
{pagination.currentPage}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.currentPage * pagination.pageSize >= pagination.total} onClick={nextPage}> 下一页 </Button></div></div></CardContent></Card>
<div className={"info-row grid grid-cols-3 gap-5 mb-5"}><div className={"col-span-2"}><Card ><CardHeader ><CardTitle >最近登录日志</CardTitle></CardHeader>
<CardContent ><Table ><TableHeader ><TableRow ><TableHead className={"w-[120px]"}>用户名</TableHead>
<TableHead className={"w-[180px]"}>登录时间</TableHead>
<TableHead className={"w-[140px]"}>IP 地址</TableHead>
<TableHead className={"w-[120px]"}>地点</TableHead>
<TableHead className={"min-w-[180px]"}>设备</TableHead>
<TableHead className={"w-[150px]"}>浏览器</TableHead>
<TableHead className={"w-[80px]"}>状态</TableHead></TableRow></TableHeader>
<TableBody >{(loginLogs.value)?.map((log) => (<TableRow key={log.id}><TableCell >{log.username}</TableCell>
<TableCell >{log.loginTime}</TableCell>
<TableCell >{log.ip}</TableCell>
<TableCell >{log.location}</TableCell>
<TableCell >{log.device}</TableCell>
<TableCell >{log.browser}</TableCell>
<TableCell ><Badge variant={log.status === 'success' ? 'success' : 'destructive'}>{log.status === 'success' ? '成功' : '失败'}</Badge></TableCell></TableRow>))}</TableBody></Table></CardContent></Card></div>
<div ><Card ><CardHeader ><CardTitle >账号保护建议</CardTitle></CardHeader>
<CardContent ><div className={"space-y-4"}>{(securitySuggestions.value)?.map((suggestion, index) => (<div className={"flex gap-3"} key={index}><div className={"flex-shrink-0 mt-1"}><Icon name={suggestion.icon} className={cn("h-5 w-5", getSuggestionIconClass(suggestion.type))} /></div>
<div ><h4 className={"font-medium text-sm text-gray-800"}>{suggestion.title}</h4>
<p className={"text-xs text-gray-500 mt-1"}>{suggestion.description}</p></div></div>))}</div></CardContent></Card></div></div>
<Card className={"risk-assessment-card"}><CardHeader ><CardTitle >账号风险评估</CardTitle></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[120px]"}>用户名</TableHead>
<TableHead className={"w-[100px]"}>风险评分</TableHead>
<TableHead className={"min-w-[300px]"}>风险因素</TableHead>
<TableHead className={"min-w-[250px]"}>保护建议</TableHead>
<TableHead className={"w-[150px] text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(riskAssessments.value)?.map((item) => (<TableRow key={item.id}><TableCell >{item.username}</TableCell>
<TableCell ><Badge variant={getRiskScoreBadgeVariant(item.riskScore)}>{item.riskScore}</Badge></TableCell>
<TableCell ><div className={"flex flex-wrap gap-1"}>{(item.riskFactors)?.map((factor, idx) => (<Badge key={idx} variant={"destructive"} size={"sm"}>{factor}</Badge>))}</div></TableCell>
<TableCell className={"text-sm"}>{item.suggestion}</TableCell>
<TableCell className={"text-right"}><Button variant={"link"} size={"sm"} onClick={(e) => { viewRiskDetail(item) }}>详情</Button>
<Button variant={"link"} size={"sm"} onClick={(e) => { sendSuggestion(item) }}>发送建议</Button></TableCell></TableRow>))}</TableBody></Table></div></CardContent></Card>
<Dialog open={loginLogDialog.value} onOpenChange={(v) => { loginLogDialog.value = v }}><DialogContent ><DialogHeader ><DialogTitle >登录日志详情</DialogTitle>
{currentRow.value ? (<DialogDescription ><div className={"space-y-2 text-sm"}><p ><strong >用户名：</strong>
{currentRow.value?.username}</p>
<p ><strong >最近登录时间：</strong>
{currentRow.value?.loginTime}</p>
<p ><strong >登录 IP：</strong>
{currentRow.value?.ip}</p>
<p ><strong >登录地点：</strong>
{currentRow.value?.location}</p>
<p ><strong >设备信息：</strong>
{currentRow.value?.device}</p>
<p ><strong >浏览器：</strong>
{currentRow.value?.browser}</p>
<p ><strong >异常类型：</strong>
{getAbnormalTypeText(currentRow.value?.abnormalType)}</p></div></DialogDescription>) : null}</DialogHeader>
<DialogFooter ><Button onClick={(e) => { loginLogDialog.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={riskAssessmentDialog.value} onOpenChange={(v) => { riskAssessmentDialog.value = v }}><DialogContent ><DialogHeader ><DialogTitle >账号风险评估</DialogTitle>
{currentRow.value ? (<DialogDescription ><div className={"space-y-2 text-sm"}><p ><strong >用户名：</strong>
{currentRow.value?.username}</p>
<p ><strong >风险等级：</strong>
{getRiskLevelText(currentRow.value?.riskLevel)}</p>
<p ><strong >风险因素：</strong>
异地登录、频繁更换设备、密码强度低</p>
<p ><strong >建议措施：</strong>
启用双重验证、修改强密码、定期更换密码</p></div></DialogDescription>) : null}</DialogHeader>
<DialogFooter ><Button onClick={(e) => { riskAssessmentDialog.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={riskDetailDialog.value} onOpenChange={(v) => { riskDetailDialog.value = v }}><DialogContent ><DialogHeader ><DialogTitle >风险详情</DialogTitle>
{currentRiskItem.value ? (<DialogDescription ><div className={"space-y-2 text-sm"}><p ><strong >用户名：</strong>
{currentRiskItem.value?.username}</p>
<p ><strong >风险评分：</strong>
{currentRiskItem.value?.riskScore}</p>
<p ><strong >风险因素：</strong></p>
<ul className={"list-disc list-inside"}>{(currentRiskItem.value?.riskFactors)?.map((factor, idx) => (<li key={idx}>{factor}</li>))}</ul>
<p ><strong >保护建议：</strong>
{currentRiskItem.value?.suggestion}</p></div></DialogDescription>) : null}</DialogHeader>
<DialogFooter ><Button onClick={(e) => { riskDetailDialog.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
