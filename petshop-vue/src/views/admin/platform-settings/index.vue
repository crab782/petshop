﻿<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  getPlatformSettings,
  updatePlatformSetting,
  resetPlatformSetting,
  type PlatformSetting
} from '@/api/admin/platformSetting'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { RefreshCw, Save, Globe, Shield, Bell, Settings, Mail, DollarSign, Clock, UserCheck } from 'lucide-vue-next'

defineOptions({ name: 'PlatformSettings' })

const loading = ref(false)
const submitting = ref(false)
const activeTab = ref('base')

const settingFormData = reactive<Record<string, Partial<PlatformSetting>>>({})
const formErrors = ref<Record<string, string>>({})

const tabConfig = [
  { key: 'base', label: '基础设置', icon: Settings },
  { key: 'security', label: '安全设置', icon: Shield },
  { key: 'notification', label: '通知设置', icon: Bell },
  { key: 'payment', label: '支付设置', icon: DollarSign },
  { key: 'user', label: '用户设置', icon: UserCheck }
]

const settingFieldMap: Record<string, string[]> = {
  base: ['platform_name', 'platform_description', 'platform_logo', 'platform_website', 'contact_email', 'contact_phone'],
  security: ['max_login_attempts', 'session_timeout', 'password_min_length', 'require_two_factor', 'enable_ip_whitelist', 'allowed_ips'],
  notification: ['enable_email_notification', 'enable_sms_notification', 'enable_system_notification', 'notification_email', 'notification_sms'],
  payment: ['payment_timeout', 'min_withdraw_amount', 'max_withdraw_amount', 'withdraw_fee_rate', 'enable_auto_refund'],
  user: ['enable_user_register', 'require_email_verify', 'require_phone_verify', 'default_user_status', 'max_login_devices', 'user_agreement_url']
}

const getFieldData = (fieldKey: string) => {
  return settingFormData[fieldKey] || { value: '' }
}

const getFieldId = (fieldKey: string) => {
  return settingFormData[fieldKey]?.id || 0
}

const validateBooleanField = (value: any): boolean => {
  return value === true || value === false || value === 'true' || value === 'false' || value === 1 || value === 0
}

const convertToBoolean = (value: any): boolean => {
  if (typeof value === 'boolean') return value
  if (value === 'true' || value === 1) return true
  return false
}

const validateForm = (fields: string[]) => {
  formErrors.value = {}
  for (const field of fields) {
    const data = getFieldData(field)
    if (!data) continue
    if (!data.value && data.value !== 0 && data.value !== false) {
      formErrors.value[field] = '该字段不能为空'
    }
    if (field === 'contact_email' && data.value && !String(data.value).includes('@')) {
      formErrors.value[field] = '请输入有效的邮箱地址'
    }
    if ((field === 'max_login_attempts' || field === 'session_timeout' || field === 'password_min_length') && data.value) {
      if (isNaN(Number(data.value))) {
        formErrors.value[field] = '请输入有效的数字'
      }
    }
  }
  return Object.keys(formErrors.value).length === 0
}

const loadSettings = async () => {
  loading.value = true
  try {
    const data = await getPlatformSettings()
    data.forEach((item: PlatformSetting) => {
      settingFormData[item.settingKey] = { ...item }
    })
  } catch {
    toast.error('加载平台设置失败')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async (fields: string[]) => {
  if (!validateForm(fields)) return

  submitting.value = true
  try {
    for (const field of fields) {
      const data = getFieldData(field)
      if (!data || !data.id) continue
      await updatePlatformSetting(data.id, { settingValue: data.value })
    }
    toast.success('保存成功')
    loadSettings()
  } catch {
    toast.error('保存失败')
  } finally {
    submitting.value = false
  }
}

const handleReset = async (fields: string[]) => {
  try {
    for (const field of fields) {
      const data = getFieldData(field)
      if (!data || !data.id) continue
      await resetPlatformSetting(data.id)
    }
    toast.success('重置成功')
    loadSettings()
  } catch {
    toast.error('重置失败')
  }
}

onMounted(() => {
  loadSettings()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <nav class="flex text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span class="mx-2">/</span>
      <span class="text-foreground font-medium">平台设置</span>
    </nav>

    <Card v-loading="loading">
      <CardHeader>
        <CardTitle>平台设置管理</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs v-model="activeTab">
          <TabsList>
            <TabsTrigger v-for="tab in tabConfig" :key="tab.key" :value="tab.key">
              <component :is="tab.icon" class="mr-2 h-4 w-4" />
              {{ tab.label }}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="base" class="mt-6">
            <div class="space-y-6">
              <div class="space-y-2">
                <Label>平台名称</Label>
                <Input v-model="settingFormData['platform_name']!.value" placeholder="请输入平台名称" maxlength="100" />
                <p v-if="formErrors['platform_name']" class="text-sm text-destructive">{{ formErrors['platform_name'] }}</p>
              </div>

              <div class="space-y-2">
                <Label>平台描述</Label>
                <textarea v-model="settingFormData['platform_description']!.value" placeholder="请输入平台描述" rows="3" class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" />
              </div>

              <div class="space-y-2">
                <Label>平台 Logo</Label>
                <Input v-model="settingFormData['platform_logo']!.value" placeholder="请输入平台 Logo URL" maxlength="500" />
              </div>

              <div class="space-y-2">
                <Label>官方网站</Label>
                <Input v-model="settingFormData['platform_website']!.value" placeholder="请输入平台官网地址" maxlength="500" />
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label>联系邮箱</Label>
                  <Input v-model="settingFormData['contact_email']!.value" placeholder="请输入联系邮箱" type="email" maxlength="100" />
                  <p v-if="formErrors['contact_email']" class="text-sm text-destructive">{{ formErrors['contact_email'] }}</p>
                </div>
                <div class="space-y-2">
                  <Label>联系电话</Label>
                  <Input v-model="settingFormData['contact_phone']!.value" placeholder="请输入联系电话" maxlength="20" />
                </div>
              </div>

              <div class="flex justify-end gap-4 pt-6 border-t">
                <Button variant="outline" @click="handleReset(settingFieldMap['base'])" :disabled="submitting">重置默认</Button>
                <Button @click="handleSubmit(settingFieldMap['base'])" :disabled="submitting">保存设置</Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="security" class="mt-6">
            <div class="space-y-6">
              <div class="grid grid-cols-3 gap-4">
                <div class="space-y-2">
                  <Label>最大登录尝试次数</Label>
                  <Input v-model="settingFormData['max_login_attempts']!.value" type="number" placeholder="例如：5" :min="1" :max="10" />
                  <p v-if="formErrors['max_login_attempts']" class="text-sm text-destructive">{{ formErrors['max_login_attempts'] }}</p>
                </div>
                <div class="space-y-2">
                  <Label>会话超时时间（分钟）</Label>
                  <Input v-model="settingFormData['session_timeout']!.value" type="number" placeholder="例如：30" :min="1" />
                  <p v-if="formErrors['session_timeout']" class="text-sm text-destructive">{{ formErrors['session_timeout'] }}</p>
                </div>
                <div class="space-y-2">
                  <Label>密码最小长度</Label>
                  <Input v-model="settingFormData['password_min_length']!.value" type="number" placeholder="例如：8" :min="6" :max="32" />
                  <p v-if="formErrors['password_min_length']" class="text-sm text-destructive">{{ formErrors['password_min_length'] }}</p>
                </div>
              </div>

              <div class="space-y-4">
                <div class="flex items-center justify-between">
                  <div>
                    <Label class="text-base">双重认证</Label>
                    <p class="text-sm text-muted-foreground mt-1">开启后用户登录时需要输入验证码</p>
                  </div>
                  <Switch v-model="settingFormData['require_two_factor']!.value" />
                </div>

                <div class="flex items-center justify-between">
                  <div>
                    <Label class="text-base">IP 白名单</Label>
                    <p class="text-sm text-muted-foreground mt-1">开启后仅允许白名单内的 IP 访问后台</p>
                  </div>
                  <Switch v-model="settingFormData['enable_ip_whitelist']!.value" />
                </div>
              </div>

              <div class="space-y-2">
                <Label>允许的 IP 列表</Label>
                <textarea v-model="settingFormData['allowed_ips']!.value" placeholder="每行一个 IP 地址，例如：&#10;192.168.1.100&#10;192.168.1.101" rows="4" class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono" />
              </div>

              <div class="flex justify-end gap-4 pt-6 border-t">
                <Button variant="outline" @click="handleReset(settingFieldMap['security'])" :disabled="submitting">重置默认</Button>
                <Button @click="handleSubmit(settingFieldMap['security'])" :disabled="submitting">保存设置</Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="notification" class="mt-6">
            <div class="space-y-6">
              <div class="space-y-4">
                <div class="flex items-center justify-between">
                  <div>
                    <Label class="text-base">邮件通知</Label>
                    <p class="text-sm text-muted-foreground mt-1">开启后系统将通过邮件发送通知</p>
                  </div>
                  <Switch v-model="settingFormData['enable_email_notification']!.value" />
                </div>

                <div class="flex items-center justify-between">
                  <div>
                    <Label class="text-base">短信通知</Label>
                    <p class="text-sm text-muted-foreground mt-1">开启后系统将通过短信发送通知</p>
                  </div>
                  <Switch v-model="settingFormData['enable_sms_notification']!.value" />
                </div>

                <div class="flex items-center justify-between">
                  <div>
                    <Label class="text-base">系统通知</Label>
                    <p class="text-sm text-muted-foreground mt-1">开启后系统将在站内发送通知</p>
                  </div>
                  <Switch v-model="settingFormData['enable_system_notification']!.value" />
                </div>
              </div>

              <div class="space-y-2">
                <Label>通知邮箱</Label>
                <Input v-model="settingFormData['notification_email']!.value" placeholder="请输入通知邮箱" type="email" maxlength="100" />
              </div>

              <div class="space-y-2">
                <Label>通知手机号</Label>
                <Input v-model="settingFormData['notification_sms']!.value" placeholder="请输入通知手机号" maxlength="20" />
              </div>

              <div class="flex justify-end gap-4 pt-6 border-t">
                <Button variant="outline" @click="handleReset(settingFieldMap['notification'])" :disabled="submitting">重置默认</Button>
                <Button @click="handleSubmit(settingFieldMap['notification'])" :disabled="submitting">保存设置</Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="payment" class="mt-6">
            <div class="space-y-6">
              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label>支付超时时间（分钟）</Label>
                  <Input v-model="settingFormData['payment_timeout']!.value" type="number" placeholder="例如：30" :min="1" />
                </div>
                <div class="space-y-2">
                  <Label>最小提现金额</Label>
                  <div class="flex items-center gap-2">
                    <Input v-model="settingFormData['min_withdraw_amount']!.value" type="number" placeholder="例如：10" :min="0" step="0.01" class="flex-1" />
                    <span class="text-sm text-muted-foreground">元</span>
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label>最大提现金额</Label>
                  <div class="flex items-center gap-2">
                    <Input v-model="settingFormData['max_withdraw_amount']!.value" type="number" placeholder="例如：10000" :min="0" step="0.01" class="flex-1" />
                    <span class="text-sm text-muted-foreground">元</span>
                  </div>
                </div>
                <div class="space-y-2">
                  <Label>提现手续费率</Label>
                  <div class="flex items-center gap-2">
                    <Input v-model="settingFormData['withdraw_fee_rate']!.value" type="number" placeholder="例如：0.01" :min="0" :max="1" step="0.001" class="flex-1" />
                    <span class="text-sm text-muted-foreground">（1% = 0.01）</span>
                  </div>
                </div>
              </div>

              <div class="flex items-center justify-between">
                <div>
                  <Label class="text-base">自动退款</Label>
                  <p class="text-sm text-muted-foreground mt-1">开启后订单取消将自动退款</p>
                </div>
                <Switch v-model="settingFormData['enable_auto_refund']!.value" />
              </div>

              <div class="flex justify-end gap-4 pt-6 border-t">
                <Button variant="outline" @click="handleReset(settingFieldMap['payment'])" :disabled="submitting">重置默认</Button>
                <Button @click="handleSubmit(settingFieldMap['payment'])" :disabled="submitting">保存设置</Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="user" class="mt-6">
            <div class="space-y-6">
              <div class="space-y-4">
                <div class="flex items-center justify-between">
                  <div>
                    <Label class="text-base">用户注册</Label>
                    <p class="text-sm text-muted-foreground mt-1">开启后允许新用户注册</p>
                  </div>
                  <Switch v-model="settingFormData['enable_user_register']!.value" />
                </div>

                <div class="flex items-center justify-between">
                  <div>
                    <Label class="text-base">邮箱验证</Label>
                    <p class="text-sm text-muted-foreground mt-1">开启后注册时需要验证邮箱</p>
                  </div>
                  <Switch v-model="settingFormData['require_email_verify']!.value" />
                </div>

                <div class="flex items-center justify-between">
                  <div>
                    <Label class="text-base">手机验证</Label>
                    <p class="text-sm text-muted-foreground mt-1">开启后注册时需要验证手机</p>
                  </div>
                  <Switch v-model="settingFormData['require_phone_verify']!.value" />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-2">
                  <Label>默认用户状态</Label>
                  <Input v-model="settingFormData['default_user_status']!.value" placeholder="例如：active" maxlength="20" />
                </div>
                <div class="space-y-2">
                  <Label>最大登录设备数</Label>
                  <Input v-model="settingFormData['max_login_devices']!.value" type="number" placeholder="例如：3" :min="1" :max="10" />
                </div>
              </div>

              <div class="space-y-2">
                <Label>用户协议地址</Label>
                <Input v-model="settingFormData['user_agreement_url']!.value" placeholder="请输入用户协议 URL" maxlength="500" />
              </div>

              <div class="flex justify-end gap-4 pt-6 border-t">
                <Button variant="outline" @click="handleReset(settingFieldMap['user'])" :disabled="submitting">重置默认</Button>
                <Button @click="handleSubmit(settingFieldMap['user'])" :disabled="submitting">保存设置</Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  </div>
</template>
