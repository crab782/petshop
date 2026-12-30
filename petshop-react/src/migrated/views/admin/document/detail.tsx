// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/document/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getDocumentDetail,
  getReadStats,
  getReadRecords,
  readDocument,
  type Document,
  type DocumentReadRecord
} from '@/api/admin/oa'
import { useRoute, useRouter } from '@/migration/compat/router'
import { ArrowLeft, Download, Users, BookOpen, FileText } from '@/migration/compat/icons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()

const loading = ref(false)
const document = ref<Document | null>(null)
const readStats = ref<any>(null)
const readRecords = ref<DocumentReadRecord[]>([])
const activeTab = ref('info')

const typeMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  notice: { label: '通知', variant: 'default' },
  announcement: { label: '公告', variant: 'default' },
  policy: { label: '制度', variant: 'outline' },
  report: { label: '报告', variant: 'secondary' },
  circular: { label: '通报', variant: 'secondary' },
  decision: { label: '决定', variant: 'destructive' },
  other: { label: '其他', variant: 'secondary' }
}

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  draft: { label: '草稿', variant: 'secondary' },
  pending: { label: '待发布', variant: 'outline' },
  published: { label: '已发布', variant: 'default' },
  archived: { label: '已归档', variant: 'secondary' },
  withdrawn: { label: '已撤回', variant: 'destructive' }
}

const secretLevelMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  public: { label: '公开', variant: 'secondary' },
  internal: { label: '内部', variant: 'secondary' },
  confidential: { label: '机密', variant: 'outline' },
  secret: { label: '秘密', variant: 'destructive' },
  top_secret: { label: '绝密', variant: 'destructive' }
}

const priorityMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  normal: { label: '普通', variant: 'secondary' },
  urgent: { label: '紧急', variant: 'outline' },
  very_urgent: { label: '特急', variant: 'destructive' }
}

const loadDocument = async () => {
  const id = route.query.id as string
  if (!id) {
    toast.error('公文 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    const data = await getDocumentDetail(parseInt(id))
    document.value = data
    
    await readDocument(parseInt(id))
    
    loadStats(parseInt(id))
    loadReadRecords(parseInt(id))
  } catch (error) {
    toast.error('加载公文详情失败')
  } finally {
    loading.value = false
  }
}

const loadStats = async (id: number) => {
  try {
    readStats.value = await getReadStats(id)
  } catch (error) {
    console.error('加载统计数据失败', error)
  }
}

const loadReadRecords = async (id: number) => {
  try {
    const response = await getReadRecords(id, { page: 1, pageSize: 100 })
    readRecords.value = response.data
  } catch (error) {
    console.error('加载阅读记录失败', error)
  }
}

const handleBack = () => {
  router.back()
}

const handleEdit = () => {
  if (document.value) {
    router.push({ path: '/admin/document/create', query: { id: document.value.id } })
  }
}

const handleDownload = () => {
  toast.info('下载功能开发中')
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

onMounted(() => {
  loadDocument()
})

    return { __jsx: () => (
<div className={"vs-ywj2l1 p-5"}><div className={"flex items-center gap-2 text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<RouterLinkCompat className={"hover:text-foreground"} to={"/admin/document"}>公文管理</RouterLinkCompat>
<span >/</span>
<span className={"text-foreground"}>公文详情</span></div>
<Card ><CardHeader ><div className={"flex justify-between items-center"}><Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button>
<div className={"flex gap-2"}>{document.value?.status === 'draft' ? (<Button variant={"default"} onClick={handleEdit}> 编辑 </Button>) : null}
<Button className={"bg-green-600 hover:bg-green-700"} variant={"default"} onClick={handleDownload}><Download className={"w-4 h-4 mr-2"} />
 下载 </Button></div></div></CardHeader>
<CardContent >{loading.value ? (<div className={"text-center py-10 text-gray-500"}>加载中...</div>) : ((document.value ? (<Tabs value={activeTab.value} onValueChange={(v) => { activeTab.value = v }}><TabsList className={"mb-4"}><TabsTrigger value={"info"}>公文信息</TabsTrigger>
<TabsTrigger value={"stats"}>阅读统计</TabsTrigger>
<TabsTrigger value={"records"}>阅读记录</TabsTrigger></TabsList>
<TabsContent value={"info"}><div className={"grid grid-cols-2 gap-4"}><div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>公文标题</div>
<div className={"font-medium"} colSpan={"2"}>{document.value?.title}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>公文 ID</div>
<div className={"font-medium"}>{document.value?.id}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>公文类型</div>
<Badge variant={typeMap[document.value?.type]?.variant || 'secondary'}>{typeMap[document.value?.type]?.label || document.value?.type}</Badge></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>状态</div>
<Badge variant={statusMap[document.value?.status]?.variant || 'secondary'}>{statusMap[document.value?.status]?.label || document.value?.status}</Badge></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>密级</div>
<Badge variant={secretLevelMap[document.value?.secretLevel]?.variant || 'secondary'}>{secretLevelMap[document.value?.secretLevel]?.label || document.value?.secretLevel}</Badge></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>紧急程度</div>
<Badge variant={priorityMap[document.value?.priority]?.variant || 'secondary'}>{priorityMap[document.value?.priority]?.label || document.value?.priority}</Badge></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>发布部门</div>
<div className={"font-medium"}>{document.value?.publisherDepartment || '-'}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>发布人</div>
<div className={"font-medium"}>{document.value?.publisherName}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>发布时间</div>
<div className={"font-medium"}>{document.value?.publishedAt || '-'}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>创建时间</div>
<div className={"font-medium"}>{document.value?.createdAt}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>阅读人数</div>
<div className={"font-medium"}>{document.value?.readCount}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>归档时间</div>
<div className={"font-medium"}>{document.value?.archivedAt || '-'}</div></div>
<div className={"border rounded-lg p-3 col-span-2"}><div className={"text-sm text-gray-500 mb-1"}>阅读范围</div>
<div className={"font-medium"}>{document.value?.readScopeNames?.join('、') || '全员可见'}</div></div>
<div className={"border rounded-lg p-3 col-span-2"}><div className={"text-sm text-gray-500 mb-1"}>标签</div>
<div className={"flex flex-wrap gap-2"}>{(document.value?.tags)?.map((tag) => (<Badge key={tag} variant={"secondary"}>{tag}</Badge>))}
{!document.value.tags || document.value?.tags.length === 0 ? (<span className={"text-gray-400"}>无</span>) : null}</div></div></div>
<div className={"border-t my-6"} />
<h3 className={"font-semibold mb-4"}>公文内容</h3>
<div className={"p-5 bg-gray-50 rounded-md"}><pre className={"whitespace-pre-wrap word-wrap-break-word font-sans m-0"}>{document.value?.content}</pre></div>
<><div className={"border-t my-6"} />
<h3 className={"font-semibold mb-4"}>附件</h3>
<div className={"space-y-3"}>{(document.value?.attachments)?.map((attachment, index) => (<Card className={"p-4"} key={attachment.id}><div className={"flex items-center gap-4"}><Download className={"w-6 h-6 text-gray-400"} />
<div className={"flex-1"}><div className={"font-medium"}>{attachment.name}</div>
<div className={"text-sm text-gray-500"}>{formatFileSize(attachment.size)}
 · 
{attachment.type}</div></div>
<Button variant={"default"} size={"sm"}>下载</Button></div></Card>))}</div></></TabsContent>
<TabsContent value={"stats"}>{readStats.value ? (<div className={"grid grid-cols-2 gap-6 mb-6"}><Card className={"p-5"}><div className={"flex items-center gap-4"}><Users className={"w-8 h-8 text-blue-500"} />
<div ><div className={"text-sm text-gray-500"}>总阅读人数</div>
<div className={"text-2xl font-semibold"}>{readStats.value?.totalReads}</div></div></div></Card>
<Card className={"p-5"}><div className={"flex items-center gap-4"}><BookOpen className={"w-8 h-8 text-green-500"} />
<div ><div className={"text-sm text-gray-500"}>阅读率</div>
<div className={"text-2xl font-semibold"}>{readStats.value?.readRate?.toFixed(2)}
%</div></div></div></Card></div>) : null}
<h3 className={"font-semibold mb-4"}>部门阅读统计</h3>
<div className={"overflow-x-auto"}><table className={"min-w-full divide-y divide-gray-200"}><thead className={"bg-gray-50"}><tr ><th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>部门</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>总人数</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>已读人数</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>阅读率</th></tr></thead>
<tbody className={"bg-white divide-y divide-gray-200"}>{(readStats.value?.departmentReads || [])?.map((dept, index) => (<tr className={"hover:bg-gray-50"} key={index}><td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{dept.departmentName}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{dept.totalMembers}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{dept.readMembers}</td>
<td className={"px-6 py-4 whitespace-nowrap"}><div className={"flex items-center gap-2"}><Progress className={"w-24 h-2"} modelValue={dept.readRate} />
<span className={"text-sm text-gray-500"}>{dept.readRate}
%</span></div></td></tr>))}</tbody></table></div></TabsContent>
<TabsContent value={"records"}><div className={"overflow-x-auto"}><table className={"min-w-full divide-y divide-gray-200"}><thead className={"bg-gray-50"}><tr ><th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>阅读人</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>部门</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>阅读时间</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>阅读时长</th></tr></thead>
<tbody className={"bg-white divide-y divide-gray-200"}>{readRecords.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"4"}>暂无阅读记录</td></tr>) : null}
{(readRecords.value)?.map((record) => (<tr className={"hover:bg-gray-50"} key={record.id}><td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{record.readerName}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{record.readerDepartment}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{record.readAt}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{record.readDuration ? record.readDuration + '秒' : '-'}</td></tr>))}</tbody></table></div></TabsContent></Tabs>) : null))}
{document.value ? (<Tabs value={activeTab.value} onValueChange={(v) => { activeTab.value = v }}><TabsList className={"mb-4"}><TabsTrigger value={"info"}>公文信息</TabsTrigger>
<TabsTrigger value={"stats"}>阅读统计</TabsTrigger>
<TabsTrigger value={"records"}>阅读记录</TabsTrigger></TabsList>
<TabsContent value={"info"}><div className={"grid grid-cols-2 gap-4"}><div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>公文标题</div>
<div className={"font-medium"} colSpan={"2"}>{document.value?.title}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>公文 ID</div>
<div className={"font-medium"}>{document.value?.id}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>公文类型</div>
<Badge variant={typeMap[document.value?.type]?.variant || 'secondary'}>{typeMap[document.value?.type]?.label || document.value?.type}</Badge></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>状态</div>
<Badge variant={statusMap[document.value?.status]?.variant || 'secondary'}>{statusMap[document.value?.status]?.label || document.value?.status}</Badge></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>密级</div>
<Badge variant={secretLevelMap[document.value?.secretLevel]?.variant || 'secondary'}>{secretLevelMap[document.value?.secretLevel]?.label || document.value?.secretLevel}</Badge></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>紧急程度</div>
<Badge variant={priorityMap[document.value?.priority]?.variant || 'secondary'}>{priorityMap[document.value?.priority]?.label || document.value?.priority}</Badge></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>发布部门</div>
<div className={"font-medium"}>{document.value?.publisherDepartment || '-'}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>发布人</div>
<div className={"font-medium"}>{document.value?.publisherName}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>发布时间</div>
<div className={"font-medium"}>{document.value?.publishedAt || '-'}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>创建时间</div>
<div className={"font-medium"}>{document.value?.createdAt}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>阅读人数</div>
<div className={"font-medium"}>{document.value?.readCount}</div></div>
<div className={"border rounded-lg p-3"}><div className={"text-sm text-gray-500 mb-1"}>归档时间</div>
<div className={"font-medium"}>{document.value?.archivedAt || '-'}</div></div>
<div className={"border rounded-lg p-3 col-span-2"}><div className={"text-sm text-gray-500 mb-1"}>阅读范围</div>
<div className={"font-medium"}>{document.value?.readScopeNames?.join('、') || '全员可见'}</div></div>
<div className={"border rounded-lg p-3 col-span-2"}><div className={"text-sm text-gray-500 mb-1"}>标签</div>
<div className={"flex flex-wrap gap-2"}>{(document.value?.tags)?.map((tag) => (<Badge key={tag} variant={"secondary"}>{tag}</Badge>))}
{!document.value.tags || document.value?.tags.length === 0 ? (<span className={"text-gray-400"}>无</span>) : null}</div></div></div>
<div className={"border-t my-6"} />
<h3 className={"font-semibold mb-4"}>公文内容</h3>
<div className={"p-5 bg-gray-50 rounded-md"}><pre className={"whitespace-pre-wrap word-wrap-break-word font-sans m-0"}>{document.value?.content}</pre></div>
<><div className={"border-t my-6"} />
<h3 className={"font-semibold mb-4"}>附件</h3>
<div className={"space-y-3"}>{(document.value?.attachments)?.map((attachment, index) => (<Card className={"p-4"} key={attachment.id}><div className={"flex items-center gap-4"}><Download className={"w-6 h-6 text-gray-400"} />
<div className={"flex-1"}><div className={"font-medium"}>{attachment.name}</div>
<div className={"text-sm text-gray-500"}>{formatFileSize(attachment.size)}
 · 
{attachment.type}</div></div>
<Button variant={"default"} size={"sm"}>下载</Button></div></Card>))}</div></></TabsContent>
<TabsContent value={"stats"}>{readStats.value ? (<div className={"grid grid-cols-2 gap-6 mb-6"}><Card className={"p-5"}><div className={"flex items-center gap-4"}><Users className={"w-8 h-8 text-blue-500"} />
<div ><div className={"text-sm text-gray-500"}>总阅读人数</div>
<div className={"text-2xl font-semibold"}>{readStats.value?.totalReads}</div></div></div></Card>
<Card className={"p-5"}><div className={"flex items-center gap-4"}><BookOpen className={"w-8 h-8 text-green-500"} />
<div ><div className={"text-sm text-gray-500"}>阅读率</div>
<div className={"text-2xl font-semibold"}>{readStats.value?.readRate?.toFixed(2)}
%</div></div></div></Card></div>) : null}
<h3 className={"font-semibold mb-4"}>部门阅读统计</h3>
<div className={"overflow-x-auto"}><table className={"min-w-full divide-y divide-gray-200"}><thead className={"bg-gray-50"}><tr ><th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>部门</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>总人数</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>已读人数</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>阅读率</th></tr></thead>
<tbody className={"bg-white divide-y divide-gray-200"}>{(readStats.value?.departmentReads || [])?.map((dept, index) => (<tr className={"hover:bg-gray-50"} key={index}><td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{dept.departmentName}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{dept.totalMembers}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{dept.readMembers}</td>
<td className={"px-6 py-4 whitespace-nowrap"}><div className={"flex items-center gap-2"}><Progress className={"w-24 h-2"} modelValue={dept.readRate} />
<span className={"text-sm text-gray-500"}>{dept.readRate}
%</span></div></td></tr>))}</tbody></table></div></TabsContent>
<TabsContent value={"records"}><div className={"overflow-x-auto"}><table className={"min-w-full divide-y divide-gray-200"}><thead className={"bg-gray-50"}><tr ><th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>阅读人</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>部门</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>阅读时间</th>
<th className={"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"}>阅读时长</th></tr></thead>
<tbody className={"bg-white divide-y divide-gray-200"}>{readRecords.value?.length === 0 ? (<tr ><td className={"px-6 py-4 text-center text-gray-500"} colSpan={"4"}>暂无阅读记录</td></tr>) : null}
{(readRecords.value)?.map((record) => (<tr className={"hover:bg-gray-50"} key={record.id}><td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-900"}>{record.readerName}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{record.readerDepartment}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{record.readAt}</td>
<td className={"px-6 py-4 whitespace-nowrap text-sm text-gray-500"}>{record.readDuration ? record.readDuration + '秒' : '-'}</td></tr>))}</tbody></table></div></TabsContent></Tabs>) : null}</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
