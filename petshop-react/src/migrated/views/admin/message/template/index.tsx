// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/message/template/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import templateApi, { type MessageTemplate, type CreateTemplateRequest } from '@/api/admin/message-template'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/migration/compat/composables'
import { Plus } from '@/migration/compat/icons'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const toast = useToast()

const loading = ref(false)
const saving = ref(false)
const templates = ref<MessageTemplate[]>([])
const editVisible = ref(false)
const previewVisible = ref(false)
const versionsVisible = ref(false)
const versionsLoading = ref(false)
const versions = ref<MessageTemplate[]>([])
const confirmDialogVisible = ref(false)
const deleteTarget = ref<MessageTemplate | null>(null)

const editForm = reactive<CreateTemplateRequest & { id?: number; channelList: string[] }>({
  name: '',
  code: '',
  type: '',
  channels: [],
  channelList: [],
  title: '',
  content: '',
  variables: '',
  description: ''
})

const previewForm = reactive({
  templateId: 0,
  variables: {} as Record<string, string>
})

const previewResult = reactive({
  title: '',
  content: ''
})

const loadTemplates = async () => {
  loading.value = true
  try {
    const { data } = await templateApi.getTemplates()
    templates.value = data
  } catch (error) {
    toast.error('加载模板列表失败')
  } finally {
    loading.value = false
  }
}

const handleCreate = () => {
  Object.assign(editForm, {
    id: undefined,
    name: '',
    code: '',
    type: '',
    channels: [],
    channelList: [],
    title: '',
    content: '',
    variables: '',
    description: ''
  })
  editVisible.value = true
}

const handleEdit = (row: MessageTemplate) => {
  Object.assign(editForm, {
    id: row.id,
    name: row.name,
    code: row.code,
    type: row.type,
    channels: row.channels,
    channelList: parseChannels(row.channels),
    title: row.title,
    content: row.content,
    variables: row.variables,
    description: row.description
  })
  editVisible.value = true
}

const handleSave = async () => {
  if (!editForm.name || !editForm.code || !editForm.type || !editForm.title || !editForm.content) {
    toast.warning('请填写必填项')
    return
  }
  
  saving.value = true
  try {
    const data: CreateTemplateRequest = {
      name: editForm.name,
      code: editForm.code,
      type: editForm.type,
      channels: editForm.channelList,
      title: editForm.title,
      content: editForm.content,
      variables: editForm.variables,
      description: editForm.description
    }

    if (editForm.id) {
      await templateApi.updateTemplate(editForm.id, data)
      toast.success('更新成功')
    } else {
      await templateApi.createTemplate(data, 1)
      toast.success('创建成功')
    }
    
    editVisible.value = false
    loadTemplates()
  } catch (error) {
    toast.error('保存失败')
  } finally {
    saving.value = false
  }
}

const handleDelete = (row: MessageTemplate) => {
  deleteTarget.value = row
  confirmDialogVisible.value = true
}

const confirmDelete = async () => {
  if (!deleteTarget.value) return
  try {
    await templateApi.deleteTemplate(deleteTarget.value.id!)
    toast.success('删除成功')
    confirmDialogVisible.value = false
    loadTemplates()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleToggleStatus = async (row: MessageTemplate) => {
  const newStatus = row.status === 'active' ? 'inactive' : 'active'
  try {
    await templateApi.toggleStatus(row.id!, newStatus)
    toast.success('状态更新成功')
    loadTemplates()
  } catch (error) {
    toast.error('状态更新失败')
  }
}

const handlePreview = async (row: MessageTemplate) => {
  previewForm.templateId = row.id!
  
  const variables: Record<string, string> = {}
  const varMatches = [...row.content.matchAll(/\{(\w+)\}/g), ...row.title.matchAll(/\{(\w+)\}/g)]
  const uniqueVars = [...new Set(varMatches.map(m => m[1]))]
  uniqueVars.forEach(v => {
    variables[v] = ''
  })
  previewForm.variables = variables
  
  previewResult.title = row.title
  previewResult.content = row.content
  previewVisible.value = true
}

const doPreview = async () => {
  try {
    const { data } = await templateApi.previewTemplate(previewForm.templateId, previewForm.variables)
    previewResult.content = data
    
    const template = templates.value.find(t => t.id === previewForm.templateId)
    if (template) {
      previewResult.title = template.title
      Object.entries(previewForm.variables).forEach(([key, value]) => {
        previewResult.title = previewResult.title.replace(new RegExp(`\\{${key}\\}`, 'g'), value)
      })
    }
  } catch (error) {
    toast.error('预览失败')
  }
}

const handleVersions = async (row: MessageTemplate) => {
  versionsVisible.value = true
  versionsLoading.value = true
  try {
    const { data } = await templateApi.getTemplateVersions(row.code)
    versions.value = data
  } catch (error) {
    toast.error('加载版本历史失败')
  } finally {
    versionsLoading.value = false
  }
}

const handleViewVersion = (row: MessageTemplate) => {
  handleEdit(row)
  versionsVisible.value = false
}

const handleActivateVersion = async (row: MessageTemplate) => {
  try {
    await templateApi.toggleStatus(row.id!, 'active')
    toast.success('版本已启用')
    handleVersions(templates.value.find(t => t.code === row.code)!)
  } catch (error) {
    toast.error('启用失败')
  }
}

const parseChannels = (channels?: string) => {
  if (!channels) return []
  try {
    return JSON.parse(channels)
  } catch {
    return channels.split(',')
  }
}

const getTypeName = (type?: string) => {
  const typeMap: Record<string, string> = {
    system: '系统消息',
    order: '订单消息',
    payment: '支付消息',
    appointment: '预约消息',
    promotion: '促销消息',
    reminder: '提醒消息',
    marketing: '营销消息'
  }
  return typeMap[type || ''] || type
}

const getTypeBadgeVariant = (type?: string) => {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    system: 'secondary',
    order: 'default',
    payment: 'default',
    appointment: 'outline',
    promotion: 'destructive',
    reminder: 'outline'
  }
  return variantMap[type || ''] || 'secondary'
}

const getChannelName = (channel: string) => {
  const channelMap: Record<string, string> = {
    in_app: '站内信',
    email: '邮件',
    sms: '短信'
  }
  return channelMap[channel] || channel
}

const formatDate = (date?: string) => {
  if (!date) return ''
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  loadTemplates()
})

    return { __jsx: () => (
<div className={"vs-82eplx p-5"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >消息模板管理</CardTitle>
<Button onClick={handleCreate}><Plus className={"w-4 h-4 mr-1"} />
 新建模板 </Button></div></CardHeader>
<CardContent ><div className={"overflow-x-auto"}><table className={"min-w-full divide-y divide-gray-200"}><thead className={"bg-gray-50"}><tr ><th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>模板名称</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>模板编码</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>类型</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>标题模板</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>发送渠道</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>状态</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>版本</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>操作</th></tr></thead>
<tbody className={"bg-white divide-y divide-gray-200"}>{loading.value ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"8"}>加载中...</td></tr>) : ((templates.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"8"}>暂无数据</td></tr>) : null))}
{templates.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"8"}>暂无数据</td></tr>) : null}
{(templates.value)?.map((row) => (<tr className={"hover:bg-gray-50"} key={row.id}><td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.name}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.code}</td>
<td className={"px-6 py-4 whitespace-nowrap"}><Badge variant={getTypeBadgeVariant(row.type)}>{getTypeName(row.type)}</Badge></td>
<td className={"px-6 py-4 text-sm text-gray-500 max-w-xs truncate"}>{row.title}</td>
<td className={"px-6 py-4 whitespace-nowrap"}><div className={"flex gap-1 flex-wrap"}>{(parseChannels(row.channels))?.map((channel) => (<Badge key={channel} variant={"outline"}>{getChannelName(channel)}</Badge>))}</div></td>
<td className={"px-6 py-4 whitespace-nowrap"}><Badge variant={row.status === 'active' ? 'default' : 'secondary'}>{row.status === 'active' ? '启用' : '禁用'}</Badge></td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.version}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm space-x-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleEdit(row) }}>编辑</Button>
<Button className={"text-green-600"} variant={"link"} size={"sm"} onClick={(e) => { handlePreview(row) }}>预览</Button>
<Button className={"text-yellow-600"} variant={"link"} size={"sm"} onClick={(e) => { handleVersions(row) }}>版本</Button>
<Button variant={"link"} size={"sm"} onClick={(e) => { handleToggleStatus(row) }} className={cn("", row.status === 'active' ? 'text-red-600' : 'text-green-600')}>{row.status === 'active' ? '禁用' : '启用'}</Button>
<Button className={"text-red-600"} variant={"link"} size={"sm"} onClick={(e) => { handleDelete(row) }}>删除</Button></td></tr>))}</tbody></table></div></CardContent></Card>
<Dialog open={editVisible.value} onOpenChange={(e) => { editVisible.value = e }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >{editForm.id ? '编辑模板' : '新建模板'}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div ><Label >模板名称 
<span className={"text-red-500"}>*</span></Label>
<Input className={"mt-1"} value={editForm.name ?? ''} onChange={(e) => { editForm.name = e.target?.value ?? e }} placeholder={"请输入模板名称"} /></div>
<div ><Label >模板编码 
<span className={"text-red-500"}>*</span></Label>
<Input className={"mt-1"} value={editForm.code ?? ''} onChange={(e) => { editForm.code = e.target?.value ?? e }} placeholder={"请输入模板编码"} disabled={!!editForm.id} /></div></div>
<div className={"grid grid-cols-2 gap-4"}><div ><Label >模板类型 
<span className={"text-red-500"}>*</span></Label>
<Select value={editForm.type} onValueChange={(v) => { editForm.type = v }}><SelectTrigger className={"mt-1"}><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"system"}>系统消息</SelectItem>
<SelectItem value={"order"}>订单消息</SelectItem>
<SelectItem value={"payment"}>支付消息</SelectItem>
<SelectItem value={"appointment"}>预约消息</SelectItem>
<SelectItem value={"promotion"}>促销消息</SelectItem>
<SelectItem value={"reminder"}>提醒消息</SelectItem>
<SelectItem value={"marketing"}>营销消息</SelectItem></SelectContent></Select></div>
<div ><Label >发送渠道 
<span className={"text-red-500"}>*</span></Label>
<Select value={editForm.channelList} onValueChange={(v) => { editForm.channelList = v }} multiple={true}><SelectTrigger className={"mt-1"}><SelectValue placeholder={"请选择渠道"} /></SelectTrigger>
<SelectContent ><SelectItem value={"in_app"}>站内信</SelectItem>
<SelectItem value={"email"}>邮件</SelectItem>
<SelectItem value={"sms"}>短信</SelectItem></SelectContent></Select></div></div>
<div ><Label >标题模板 
<span className={"text-red-500"}>*</span></Label>
<Input className={"mt-1"} value={editForm.title ?? ''} onChange={(e) => { editForm.title = e.target?.value ?? e }} placeholder={"请输入标题模板，支持变量如 {userName}"} /></div>
<div ><Label >内容模板 
<span className={"text-red-500"}>*</span></Label>
<textarea className={"w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"} value={editForm.content ?? ''} onChange={(e) => { editForm.content = e.target.value }} rows={"5"} placeholder={"请输入内容模板，支持变量如 {orderNo}、{amount}"} /></div>
<div ><Label >变量说明</Label>
<Input className={"mt-1"} value={editForm.variables ?? ''} onChange={(e) => { editForm.variables = e.target?.value ?? e }} placeholder={"JSON格式，如 {\"userName\": \"用户名\"}"} /></div>
<div ><Label >描述</Label>
<textarea className={"w-full border rounded-lg p-2 mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"} value={editForm.description ?? ''} onChange={(e) => { editForm.description = e.target.value }} rows={"2"} placeholder={"模板描述"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { editVisible.value = false }}>取消</Button>
<Button disabled={saving.value} onClick={handleSave}>{saving.value ? '保存中...' : '保存'}</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={previewVisible.value} onOpenChange={(e) => { previewVisible.value = e }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >模板预览</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div ><Label >变量值</Label>
{(previewForm.variables)?.map((value, key) => (<div className={"mt-2"} key={key}><div className={"flex items-center"}><span className={"w-24 text-sm text-gray-500"}>{key}</span>
<Input className={"flex-1"} value={previewForm.variables[key] ?? ''} onChange={(e) => { previewForm.variables[key] = e.target?.value ?? e }} placeholder={`请输入 ${key}`} /></div></div>))}</div>
<Button onClick={doPreview}>预览</Button>
<div className={"border-t pt-4"}><h4 className={"font-medium mb-3"}>预览结果</h4>
<div className={"border rounded-lg p-4 space-y-2"}><div ><span className={"text-sm text-gray-500"}>标题：</span>
<span className={"font-medium"}>{previewResult.title}</span></div>
<div ><span className={"text-sm text-gray-500"}>内容：</span>
<div className={"whitespace-pre-wrap mt-1"}>{previewResult.content}</div></div></div></div></div></DialogContent></Dialog>
<Dialog open={versionsVisible.value} onOpenChange={(e) => { versionsVisible.value = e }}><DialogContent className={"max-w-3xl"}><DialogHeader ><DialogTitle >版本历史</DialogTitle></DialogHeader>
<div className={"overflow-x-auto"}><table className={"min-w-full divide-y divide-gray-200"}><thead className={"bg-gray-50"}><tr ><th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>版本号</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>模板名称</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>标题模板</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>状态</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>创建时间</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>操作</th></tr></thead>
<tbody className={"bg-white divide-y divide-gray-200"}>{versionsLoading.value ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"6"}>加载中...</td></tr>) : null}
{(versions.value)?.map((row) => (<tr className={"hover:bg-gray-50"} key={row.id}><td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{row.version}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{row.name}</td>
<td className={"px-6 py-4 text-sm text-gray-500 max-w-xs truncate"}>{row.title}</td>
<td className={"px-6 py-4 whitespace-nowrap"}><Badge variant={row.status === 'active' ? 'default' : 'secondary'}>{row.status === 'active' ? '启用' : '禁用'}</Badge></td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{formatDate(row.createdAt)}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm space-x-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewVersion(row) }}>查看</Button>
{row.status !== 'active' ? (<Button className={"text-green-600"} variant={"link"} size={"sm"} onClick={(e) => { handleActivateVersion(row) }}> 启用 </Button>) : null}</td></tr>))}</tbody></table></div></DialogContent></Dialog>
<Dialog open={confirmDialogVisible.value} onOpenChange={(e) => { confirmDialogVisible.value = e }}><DialogContent className={"max-w-md"}><DialogHeader ><DialogTitle >提示</DialogTitle></DialogHeader>
<p className={"text-gray-600"}>确定删除该模板吗？</p>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialogVisible.value = false }}>取消</Button>
<Button variant={"destructive"} onClick={confirmDelete}>删除</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
