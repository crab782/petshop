// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/platform-rule/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getPlatformRules,
  updatePlatformRule,
  publishPlatformRule
} from '@/api/admin/platformInfo'
import type { PlatformRule } from '@/api/admin/platformInfo'
import { FileText, Edit, Save, RefreshCw } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const submitLoading = ref(false)
const rules = ref<PlatformRule[]>([])
const activeTab = ref('platform_rule')

const ruleFormData = ref<Record<string, PlatformRule>>({
  platform_rule: {
    id: 0,
    type: 'platform_rule',
    title: '平台规则',
    content: '',
    version: '1.0.0',
    status: 'draft',
    publishedAt: null,
    createdAt: '',
    updatedAt: ''
  },
  privacy_policy: {
    id: 0,
    type: 'privacy_policy',
    title: '隐私政策',
    content: '',
    version: '1.0.0',
    status: 'draft',
    publishedAt: null,
    createdAt: '',
    updatedAt: ''
  },
  user_agreement: {
    id: 0,
    type: 'user_agreement',
    title: '用户协议',
    content: '',
    version: '1.0.0',
    status: 'draft',
    publishedAt: null,
    createdAt: '',
    updatedAt: ''
  }
})

const tabConfig: Record<string, { label: string }> = {
  platform_rule: { label: '平台规则' },
  privacy_policy: { label: '隐私政策' },
  user_agreement: { label: '用户协议' }
}

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  draft: { label: '草稿', variant: 'outline' },
  published: { label: '已发布', variant: 'default' }
}

const currentRule = ref<PlatformRule>(ruleFormData.value.platform_rule)

const loadRules = async () => {
  loading.value = true
  try {
    const data = await getPlatformRules()
    rules.value = data

    data.forEach((rule: PlatformRule) => {
      if (ruleFormData.value[rule.type]) {
        ruleFormData.value[rule.type] = { ...rule }
      }
    })

    updateCurrentRule()
  } catch (error) {
    toast.error('加载规则数据失败')
  } finally {
    loading.value = false
  }
}

const updateCurrentRule = () => {
  currentRule.value = ruleFormData.value[activeTab.value]
}

const handleTabChange = () => {
  updateCurrentRule()
}

const handleSave = async () => {
  if (!currentRule.value.title.trim()) {
    toast.warning('请输入标题')
    return
  }
  if (!currentRule.value.content.trim()) {
    toast.warning('请输入内容')
    return
  }

  try {
    submitLoading.value = true
    await updatePlatformRule({
      id: currentRule.value.id,
      title: currentRule.value.title,
      content: currentRule.value.content,
      version: currentRule.value.version
    })
    toast.success('保存成功')
  } catch (error) {
    toast.error('保存失败')
  } finally {
    submitLoading.value = false
  }
}

const handlePublish = async () => {
  if (!currentRule.value.content.trim()) {
    toast.warning('请先填写内容')
    return
  }

  try {
    if (confirm(`确定要发布"${currentRule.value.title}"吗？发布后用户将可以看到此内容。`)) {
      await publishPlatformRule(currentRule.value.id)
      currentRule.value.status = 'published'
      currentRule.value.publishedAt = new Date().toISOString()
      toast.success('发布成功')
    }
  } catch (error) {
    toast.error('发布失败')
  }
}

const handleReset = () => {
  updateCurrentRule()
  toast.info('已重置为上次保存的内容')
}

const handleVersionChange = () => {
  toast.info('版本号已更新，记得保存更改')
}

onMounted(() => {
  loadRules()
})

    return { __jsx: () => (
<div className={"vs-dw4eqx p-6 space-y-6"}><nav className={"flex text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground font-medium"}>规则政策管理</span></nav>
<Card loading={loading.value}><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >规则政策编辑器</CardTitle>
<div className={"flex gap-2"}><Button variant={"outline"} onClick={handleReset} disabled={submitLoading.value}><RefreshCw className={"mr-2 h-4 w-4"} />
重置 </Button>
<Button onClick={handleSave} disabled={submitLoading.value}><Save className={"mr-2 h-4 w-4"} />
保存 </Button>
<Button variant={"secondary"} onClick={handlePublish} disabled={submitLoading.value || currentRule.value?.status === 'published'}> 发布 </Button></div></div></CardHeader>
<CardContent ><Tabs value={activeTab.value} onValueChange={(v) => { activeTab.value = v }} onValueChange={(v) => { handleTabChange }}><TabsList >{(tabConfig)?.map((config, key) => (<TabsTrigger key={key} value={key}><FileText className={"mr-2 h-4 w-4"} />
 
{config.label}</TabsTrigger>))}</TabsList>
{(tabConfig)?.map((config, key) => (<TabsContent className={"mt-6"} key={key} value={key}><div className={"space-y-6"}><div className={"flex justify-between items-center"}><Input className={"flex-1 mr-4"} value={currentRule.value?.title ?? ''} onChange={(e) => { currentRule.value.title = e.target?.value ?? e }} placeholder={"请输入标题"} maxLength={"100"} />
<Badge className={"text-base px-4 py-2"} variant={statusMap[currentRule.value?.status]?.variant || 'outline'}>{statusMap[currentRule.value?.status]?.label || currentRule.value?.status}</Badge></div>
<div className={"flex items-center gap-4"}><span className={"font-medium"}>版本号：</span>
<Input className={"w-[150px]"} value={currentRule.value?.version ?? ''} onChange={(e) => { currentRule.value.version = e.target?.value ?? e }} placeholder={"例如：1.0.0"} maxLength={"20"} onChange={handleVersionChange} />
{currentRule.value?.publishedAt ? (<span className={"text-sm text-muted-foreground"}> 发布时间：
{new Date(currentRule.value?.publishedAt).toLocaleString('zh-CN')}</span>) : null}</div>
<div className={"space-y-4"}><div className={"bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4"}><p className={"font-medium text-blue-900 dark:text-blue-100"}>富文本编辑器集成说明</p>
<p className={"text-sm text-blue-800 dark:text-blue-200 mt-1"}>此处可集成富文本编辑器（如 WangEditor、TinyMCE、Quill 等）以提供更好的编辑体验。</p>
<p className={"text-sm text-blue-800 dark:text-blue-200"}>当前使用简单文本域，支持 HTML 格式输入。</p></div>
<Input className={"min-h-[400px] font-mono text-sm leading-relaxed"} value={currentRule.value?.content ?? ''} onChange={(e) => { currentRule.value.content = e.target?.value ?? e }} type={"textarea"} placeholder={"请输入规则内容（支持 HTML 格式）"} maxLength={"50000"} /></div>
<div className={"bg-gray-50 dark:bg-gray-900 border rounded-lg p-4"}><h4 className={"font-medium mb-2"}>编辑提示：</h4>
<ul className={"list-disc list-inside text-sm text-muted-foreground space-y-1"}><li >支持使用 HTML 标签进行格式化排版</li>
<li >建议使用 &#60;h2&#62;、&#60;h3&#62; 标签划分章节</li>
<li >使用 &#60;p&#62; 标签分段</li>
<li >使用 &#60;ul&#62;、&#60;ol&#62;、&#60;li&#62; 创建列表</li>
<li >使用 &#60;strong&#62; 加粗重要内容</li>
<li >保持内容清晰、易读、结构完整</li></ul></div></div></TabsContent>))}</Tabs></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
