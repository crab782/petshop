﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { getPlatformInfos, getPlatformInfoById, updatePlatformInfo, type PlatformInfo } from '@/api/admin/platformInfo'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { RefreshCw, Save, Building, Globe, MapPin, Phone, Mail, Clock, FileText } from 'lucide-vue-next'

defineOptions({ name: 'PlatformInfo' })

const loading = ref(false)
const submitting = ref(false)
const activeTab = ref('basic')

const platformInfo = reactive<Partial<PlatformInfo>>({})

const tabConfig = [
  { key: 'basic', label: '基本信息', icon: Building },
  { key: 'contact', label: '联系方式', icon: Phone },
  { key: 'business', label: '营业信息', icon: Clock }
]

const validateForm = () => {
  if (!platformInfo.platformName?.trim()) {
    toast.warning('请输入平台名称')
    return false
  }
  return true
}

const loadPlatformInfo = async () => {
  loading.value = true
  try {
    const data = await getPlatformInfos()
    if (data.length > 0) {
      Object.assign(platformInfo, data[0])
    }
  } catch {
    toast.error('加载平台信息失败')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!validateForm()) return

  submitting.value = true
  try {
    await updatePlatformInfo(platformInfo.id!, platformInfo)
    toast.success('保存成功')
    loadPlatformInfo()
  } catch {
    toast.error('保存失败')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadPlatformInfo()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span class="mx-2">/</span>
      <span class="text-foreground font-medium">平台信息</span>
    </nav>

    <Card v-loading="loading">
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>平台信息管理</CardTitle>
          <div class="flex gap-2">
            <Button variant="outline" @click="loadPlatformInfo" :disabled="submitting"><RefreshCw class="mr-2 h-4 w-4" />重置</Button>
            <Button @click="handleSubmit" :disabled="submitting"><Save class="mr-2 h-4 w-4" />保存</Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs v-model="activeTab">
          <TabsList>
            <TabsTrigger v-for="tab in tabConfig" :key="tab.key" :value="tab.key">
              <component :is="tab.icon" class="mr-2 h-4 w-4" />
              {{ tab.label }}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="basic" class="mt-6">
            <div class="space-y-6">
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label>平台名称 <span class="text-destructive">*</span></Label>
                  <Input v-model="platformInfo.platformName" placeholder="请输入平台名称" maxlength="100" />
                </div>
                <div class="space-y-2">
                  <Label>平台域名</Label>
                  <Input v-model="platformInfo.domainName" placeholder="请输入平台域名" maxlength="100" />
                </div>
              </div>

              <div class="space-y-2">
                <Label>平台简介</Label>
                <textarea v-model="platformInfo.description" placeholder="请输入平台简介" rows="4" class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" />
              </div>

              <div class="space-y-2">
                <Label>平台 Logo</Label>
                <Input v-model="platformInfo.logoUrl" placeholder="请输入平台 Logo URL" maxlength="500" />
              </div>

              <div class="space-y-2">
                <Label>平台图标</Label>
                <Input v-model="platformInfo.iconUrl" placeholder="请输入平台图标 URL" maxlength="500" />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="contact" class="mt-6">
            <div class="space-y-6">
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label>联系电话</Label>
                  <Input v-model="platformInfo.contactPhone" placeholder="请输入联系电话" maxlength="20" />
                </div>
                <div class="space-y-2">
                  <Label>联系邮箱</Label>
                  <Input v-model="platformInfo.contactEmail" placeholder="请输入联系邮箱" maxlength="100" />
                </div>
              </div>

              <div class="space-y-2">
                <Label>平台地址</Label>
                <Input v-model="platformInfo.address" placeholder="请输入平台地址" maxlength="200" />
              </div>

              <div class="space-y-2">
                <Label>客服 QQ</Label>
                <Input v-model="platformInfo.customerServiceQQ" placeholder="请输入客服 QQ" maxlength="20" />
              </div>

              <div class="space-y-2">
                <Label>客服微信</Label>
                <Input v-model="platformInfo.customerServiceWechat" placeholder="请输入客服微信" maxlength="50" />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="business" class="mt-6">
            <div class="space-y-6">
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label>营业执照号</Label>
                  <Input v-model="platformInfo.businessLicense" placeholder="请输入营业执照号" maxlength="50" />
                </div>
                <div class="space-y-2">
                  <Label>法人代表</Label>
                  <Input v-model="platformInfo.legalPerson" placeholder="请输入法人代表" maxlength="50" />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label>注册时间</Label>
                  <Input v-model="platformInfo.registrationDate" placeholder="例如：2020-01-01" maxlength="20" />
                </div>
                <div class="space-y-2">
                  <Label>注册资本</Label>
                  <Input v-model="platformInfo.registeredCapital" placeholder="例如：100万元" maxlength="50" />
                </div>
              </div>

              <div class="space-y-2">
                <Label>经营范围</Label>
                <textarea v-model="platformInfo.businessScope" placeholder="请输入经营范围" rows="4" class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  </div>
</template>
