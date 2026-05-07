﻿<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  getPlatformRules,
  updatePlatformRule,
  publishPlatformRule
} from '@/api/admin/platformInfo'
import type { PlatformRule } from '@/api/admin/platformInfo'
import { FileText, Edit, Save, RefreshCw } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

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
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span class="mx-2">/</span>
      <span class="text-foreground font-medium">规则政策管理</span>
    </nav>

    <Card v-loading="loading">
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>规则政策编辑器</CardTitle>
          <div class="flex gap-2">
            <Button variant="outline" @click="handleReset" :disabled="submitLoading">
              <RefreshCw class="mr-2 h-4 w-4" />重置
            </Button>
            <Button @click="handleSave" :disabled="submitLoading">
              <Save class="mr-2 h-4 w-4" />保存
            </Button>
            <Button variant="secondary" @click="handlePublish" :disabled="submitLoading || currentRule.status === 'published'">
              发布
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs v-model="activeTab" @update:model-value="handleTabChange">
          <TabsList>
            <TabsTrigger v-for="(config, key) in tabConfig" :key="key" :value="key">
              <FileText class="mr-2 h-4 w-4" />
              {{ config.label }}
            </TabsTrigger>
          </TabsList>

          <TabsContent v-for="(config, key) in tabConfig" :key="key" :value="key" class="mt-6">
            <div class="space-y-6">
              <div class="flex justify-between items-center">
                <Input v-model="currentRule.title" placeholder="请输入标题" maxlength="100" class="flex-1 mr-4" />
                <Badge :variant="statusMap[currentRule.status]?.variant || 'outline'" class="text-base px-4 py-2">
                  {{ statusMap[currentRule.status]?.label || currentRule.status }}
                </Badge>
              </div>

              <div class="flex items-center gap-4">
                <span class="font-medium">版本号：</span>
                <Input v-model="currentRule.version" placeholder="例如：1.0.0" maxlength="20" class="w-[150px]" @change="handleVersionChange" />
                <span v-if="currentRule.publishedAt" class="text-sm text-muted-foreground">
                  发布时间：{{ new Date(currentRule.publishedAt).toLocaleString('zh-CN') }}
                </span>
              </div>

              <div class="space-y-4">
                <div class="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <p class="font-medium text-blue-900 dark:text-blue-100">富文本编辑器集成说明</p>
                  <p class="text-sm text-blue-800 dark:text-blue-200 mt-1">此处可集成富文本编辑器（如 WangEditor、TinyMCE、Quill 等）以提供更好的编辑体验。</p>
                  <p class="text-sm text-blue-800 dark:text-blue-200">当前使用简单文本域，支持 HTML 格式输入。</p>
                </div>

                <Input
                  v-model="currentRule.content"
                  type="textarea"
                  placeholder="请输入规则内容（支持 HTML 格式）"
                  maxlength="50000"
                  class="min-h-[400px] font-mono text-sm leading-relaxed"
                />
              </div>

              <div class="bg-gray-50 dark:bg-gray-900 border rounded-lg p-4">
                <h4 class="font-medium mb-2">编辑提示：</h4>
                <ul class="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>支持使用 HTML 标签进行格式化排版</li>
                  <li>建议使用 &lt;h2&gt;、&lt;h3&gt; 标签划分章节</li>
                  <li>使用 &lt;p&gt; 标签分段</li>
                  <li>使用 &lt;ul&gt;、&lt;ol&gt;、&lt;li&gt; 创建列表</li>
                  <li>使用 &lt;strong&gt; 加粗重要内容</li>
                  <li>保持内容清晰、易读、结构完整</li>
                </ul>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  </div>
</template>
