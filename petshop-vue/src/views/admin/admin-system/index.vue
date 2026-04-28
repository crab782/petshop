<script setup lang="ts">
import { ref, reactive } from 'vue'
import { toast } from 'sonner'
import { Check, Upload, Home, ChevronRight, Save } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Label from '@/components/ui/label/Label.vue'

defineOptions({
  name: 'AdminSystem'
})

const loading = ref(false)
const submitting = ref(false)

const basicForm = reactive({
  siteName: '宠物服务平台',
  siteDescription: '专业的宠物服务预约平台',
  siteLogo: '',
  contactEmail: 'admin@example.com',
  contactPhone: '400-888-8888',
  icpNumber: '京ICP备XXXXXXXX号',
  copyright: '© 2024 宠物服务平台 版权所有'
})

const emailForm = reactive({
  smtpHost: 'smtp.example.com',
  smtpPort: 465,
  smtpUsername: 'noreply@example.com',
  smtpPassword: '',
  fromEmail: 'noreply@example.com',
  fromName: '宠物服务平台',
  encryption: 'ssl',
  isEnabled: false
})

const smsForm = reactive({
  provider: 'aliyun',
  accessKeyId: '',
  accessKeySecret: '',
  signName: '宠物服务平台',
  isEnabled: false
})

const paymentForm = reactive({
  alipayEnabled: false,
  alipayAppId: '',
  alipayPrivateKey: '',
  alipayPublicKey: '',
  wechatEnabled: false,
  wechatMchId: '',
  wechatApiKey: '',
  wechatCertPath: '',
  wechatKeyPath: ''
})

const activeTab = ref('basic')

const tabs = [
  { value: 'basic', label: '基本设置' },
  { value: 'email', label: '邮件设置' },
  { value: 'sms', label: '短信设置' },
  { value: 'payment', label: '支付设置' }
]

const handleSubmit = async () => {
  submitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success('保存成功')
  } catch {
    toast.error('保存失败')
  } finally {
    submitting.value = false
  }
}

const handleLogoUpload = () => {
  toast.info('Logo上传功能开发中')
}
</script>

<template>
  <div class="space-y-6">
    <nav class="flex items-center space-x-2 text-sm text-muted-foreground">
      <router-link to="/admin/dashboard" class="flex items-center hover:text-foreground">
        <Home class="h-4 w-4" />
      </router-link>
      <ChevronRight class="h-4 w-4" />
      <span class="text-foreground">系统设置</span>
    </nav>

    <Card>
      <CardHeader>
        <CardTitle>系统设置</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="border-b mb-6">
          <nav class="flex space-x-8 -mb-px">
            <button
              v-for="tab in tabs"
              :key="tab.value"
              @click="activeTab = tab.value"
              :class="[
                'py-3 px-1 border-b-2 font-medium text-sm transition-colors',
                activeTab === tab.value
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground'
              ]"
            >
              {{ tab.label }}
            </button>
          </nav>
        </div>

        <div v-show="activeTab === 'basic'" class="space-y-6 max-w-[700px]">
          <div class="space-y-2">
            <Label for="siteName">网站名称 <span class="text-red-500">*</span></Label>
            <Input
              id="siteName"
              v-model="basicForm.siteName"
              placeholder="请输入网站名称"
              maxlength="100"
            />
            <p class="text-xs text-muted-foreground">{{ basicForm.siteName.length }}/100</p>
          </div>

          <div class="space-y-2">
            <Label for="siteDescription">网站描述</Label>
            <textarea
              id="siteDescription"
              v-model="basicForm.siteDescription"
              placeholder="请输入网站描述"
              rows="3"
              maxlength="500"
              class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
            <p class="text-xs text-muted-foreground">{{ basicForm.siteDescription.length }}/500</p>
          </div>

          <div class="space-y-2">
            <Label for="siteLogo">网站Logo</Label>
            <div class="flex gap-3">
              <Input
                id="siteLogo"
                v-model="basicForm.siteLogo"
                placeholder="请输入Logo URL或点击上传"
                class="flex-1"
              />
              <Button type="button" @click="handleLogoUpload">
                <Upload class="h-4 w-4 mr-2" />
                上传
              </Button>
            </div>
            <div v-if="basicForm.siteLogo" class="mt-2 p-2.5 border border-dashed rounded-md inline-block">
              <img :src="basicForm.siteLogo" class="max-w-[200px] max-h-[80px] object-contain" alt="Logo" />
            </div>
          </div>

          <div class="space-y-2">
            <Label for="contactEmail">联系邮箱 <span class="text-red-500">*</span></Label>
            <Input
              id="contactEmail"
              v-model="basicForm.contactEmail"
              placeholder="请输入联系邮箱"
              maxlength="100"
            />
          </div>

          <div class="space-y-2">
            <Label for="contactPhone">联系电话 <span class="text-red-500">*</span></Label>
            <Input
              id="contactPhone"
              v-model="basicForm.contactPhone"
              placeholder="请输入联系电话"
              maxlength="20"
            />
          </div>

          <div class="space-y-2">
            <Label for="icpNumber">ICP备案号</Label>
            <Input
              id="icpNumber"
              v-model="basicForm.icpNumber"
              placeholder="请输入ICP备案号"
              maxlength="50"
            />
          </div>

          <div class="space-y-2">
            <Label for="copyright">版权信息</Label>
            <Input
              id="copyright"
              v-model="basicForm.copyright"
              placeholder="请输入版权信息"
              maxlength="200"
            />
          </div>
        </div>

        <div v-show="activeTab === 'email'" class="space-y-6 max-w-[700px]">
          <div class="flex items-center justify-between">
            <Label>启用邮件服务</Label>
            <button
              type="button"
              role="switch"
              :aria-checked="emailForm.isEnabled"
              @click="emailForm.isEnabled = !emailForm.isEnabled"
              :class="[
                'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                emailForm.isEnabled ? 'bg-primary' : 'bg-input'
              ]"
            >
              <span
                :class="[
                  'pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform',
                  emailForm.isEnabled ? 'translate-x-5' : 'translate-x-0'
                ]"
              />
            </button>
          </div>

          <div class="space-y-2">
            <Label for="smtpHost">SMTP服务器 <span class="text-red-500">*</span></Label>
            <Input
              id="smtpHost"
              v-model="emailForm.smtpHost"
              placeholder="如: smtp.gmail.com"
              :disabled="!emailForm.isEnabled"
            />
          </div>

          <div class="space-y-2">
            <Label for="smtpPort">SMTP端口 <span class="text-red-500">*</span></Label>
            <Input
              id="smtpPort"
              v-model.number="emailForm.smtpPort"
              type="number"
              placeholder="端口"
              :disabled="!emailForm.isEnabled"
              class="w-[150px]"
            />
          </div>

          <div class="space-y-2">
            <Label>加密方式</Label>
            <div class="flex rounded-lg border border-input p-1 w-fit">
              <button
                v-for="option in [
                  { value: 'ssl', label: 'SSL' },
                  { value: 'tls', label: 'TLS' },
                  { value: 'none', label: '无' }
                ]"
                :key="option.value"
                type="button"
                :disabled="!emailForm.isEnabled"
                @click="emailForm.encryption = option.value"
                :class="[
                  'px-4 py-1.5 text-sm rounded-md transition-colors',
                  emailForm.encryption === option.value
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-accent hover:text-accent-foreground',
                  !emailForm.isEnabled && 'opacity-50 cursor-not-allowed'
                ]"
              >
                {{ option.label }}
              </button>
            </div>
          </div>

          <div class="space-y-2">
            <Label for="smtpUsername">SMTP用户名 <span class="text-red-500">*</span></Label>
            <Input
              id="smtpUsername"
              v-model="emailForm.smtpUsername"
              placeholder="请输入SMTP用户名"
              :disabled="!emailForm.isEnabled"
            />
          </div>

          <div class="space-y-2">
            <Label for="smtpPassword">SMTP密码</Label>
            <Input
              id="smtpPassword"
              v-model="emailForm.smtpPassword"
              type="password"
              placeholder="请输入SMTP密码（留空则不修改）"
              :disabled="!emailForm.isEnabled"
            />
          </div>

          <div class="space-y-2">
            <Label for="fromEmail">发件人邮箱</Label>
            <Input
              id="fromEmail"
              v-model="emailForm.fromEmail"
              placeholder="请输入发件人邮箱"
              :disabled="!emailForm.isEnabled"
            />
          </div>

          <div class="space-y-2">
            <Label for="fromName">发件人名称</Label>
            <Input
              id="fromName"
              v-model="emailForm.fromName"
              placeholder="请输入发件人名称"
              :disabled="!emailForm.isEnabled"
            />
          </div>
        </div>

        <div v-show="activeTab === 'sms'" class="space-y-6 max-w-[700px]">
          <div class="flex items-center justify-between">
            <Label>启用短信服务</Label>
            <button
              type="button"
              role="switch"
              :aria-checked="smsForm.isEnabled"
              @click="smsForm.isEnabled = !smsForm.isEnabled"
              :class="[
                'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                smsForm.isEnabled ? 'bg-primary' : 'bg-input'
              ]"
            >
              <span
                :class="[
                  'pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform',
                  smsForm.isEnabled ? 'translate-x-5' : 'translate-x-0'
                ]"
              />
            </button>
          </div>

          <div class="space-y-2">
            <Label>短信平台</Label>
            <div class="flex rounded-lg border border-input p-1 w-fit">
              <button
                v-for="option in [
                  { value: 'aliyun', label: '阿里云' },
                  { value: 'tencent', label: '腾讯云' },
                  { value: 'huawei', label: '华为云' }
                ]"
                :key="option.value"
                type="button"
                :disabled="!smsForm.isEnabled"
                @click="smsForm.provider = option.value"
                :class="[
                  'px-4 py-1.5 text-sm rounded-md transition-colors',
                  smsForm.provider === option.value
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-accent hover:text-accent-foreground',
                  !smsForm.isEnabled && 'opacity-50 cursor-not-allowed'
                ]"
              >
                {{ option.label }}
              </button>
            </div>
          </div>

          <div class="space-y-2">
            <Label for="accessKeyId">AccessKey ID <span class="text-red-500">*</span></Label>
            <Input
              id="accessKeyId"
              v-model="smsForm.accessKeyId"
              placeholder="请输入AccessKey ID"
              :disabled="!smsForm.isEnabled"
            />
          </div>

          <div class="space-y-2">
            <Label for="accessKeySecret">AccessKey Secret <span class="text-red-500">*</span></Label>
            <Input
              id="accessKeySecret"
              v-model="smsForm.accessKeySecret"
              type="password"
              placeholder="请输入AccessKey Secret"
              :disabled="!smsForm.isEnabled"
            />
          </div>

          <div class="space-y-2">
            <Label for="signName">短信签名</Label>
            <Input
              id="signName"
              v-model="smsForm.signName"
              placeholder="请输入短信签名"
              :disabled="!smsForm.isEnabled"
            />
          </div>
        </div>

        <div v-show="activeTab === 'payment'" class="space-y-8">
          <div class="space-y-6">
            <h3 class="text-base font-semibold pl-2.5 border-l-3 border-l-primary border-l-[3px]">支付宝配置</h3>
            
            <div class="space-y-6 max-w-[700px]">
              <div class="flex items-center justify-between">
                <Label>启用支付宝</Label>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="paymentForm.alipayEnabled"
                  @click="paymentForm.alipayEnabled = !paymentForm.alipayEnabled"
                  :class="[
                    'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    paymentForm.alipayEnabled ? 'bg-primary' : 'bg-input'
                  ]"
                >
                  <span
                    :class="[
                      'pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform',
                      paymentForm.alipayEnabled ? 'translate-x-5' : 'translate-x-0'
                    ]"
                  />
                </button>
              </div>

              <div class="space-y-2">
                <Label for="alipayAppId">支付宝AppID <span class="text-red-500">*</span></Label>
                <Input
                  id="alipayAppId"
                  v-model="paymentForm.alipayAppId"
                  placeholder="请输入支付宝AppID"
                  :disabled="!paymentForm.alipayEnabled"
                />
              </div>

              <div class="space-y-2">
                <Label for="alipayPrivateKey">应用私钥</Label>
                <textarea
                  id="alipayPrivateKey"
                  v-model="paymentForm.alipayPrivateKey"
                  placeholder="请输入应用私钥"
                  rows="4"
                  :disabled="!paymentForm.alipayEnabled"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>

              <div class="space-y-2">
                <Label for="alipayPublicKey">支付宝公钥</Label>
                <textarea
                  id="alipayPublicKey"
                  v-model="paymentForm.alipayPublicKey"
                  placeholder="请输入支付宝公钥"
                  rows="4"
                  :disabled="!paymentForm.alipayEnabled"
                  class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
            </div>
          </div>

          <div class="border-t pt-8 space-y-6">
            <h3 class="text-base font-semibold pl-2.5 border-l-3 border-l-primary border-l-[3px]">微信支付配置</h3>
            
            <div class="space-y-6 max-w-[700px]">
              <div class="flex items-center justify-between">
                <Label>启用微信支付</Label>
                <button
                  type="button"
                  role="switch"
                  :aria-checked="paymentForm.wechatEnabled"
                  @click="paymentForm.wechatEnabled = !paymentForm.wechatEnabled"
                  :class="[
                    'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    paymentForm.wechatEnabled ? 'bg-primary' : 'bg-input'
                  ]"
                >
                  <span
                    :class="[
                      'pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform',
                      paymentForm.wechatEnabled ? 'translate-x-5' : 'translate-x-0'
                    ]"
                  />
                </button>
              </div>

              <div class="space-y-2">
                <Label for="wechatMchId">商户号 <span class="text-red-500">*</span></Label>
                <Input
                  id="wechatMchId"
                  v-model="paymentForm.wechatMchId"
                  placeholder="请输入微信商户号"
                  :disabled="!paymentForm.wechatEnabled"
                />
              </div>

              <div class="space-y-2">
                <Label for="wechatApiKey">API密钥</Label>
                <Input
                  id="wechatApiKey"
                  v-model="paymentForm.wechatApiKey"
                  type="password"
                  placeholder="请输入API密钥"
                  :disabled="!paymentForm.wechatEnabled"
                />
              </div>

              <div class="space-y-2">
                <Label for="wechatCertPath">证书路径</Label>
                <Input
                  id="wechatCertPath"
                  v-model="paymentForm.wechatCertPath"
                  placeholder="请输入apiclient_cert.pem路径"
                  :disabled="!paymentForm.wechatEnabled"
                />
              </div>

              <div class="space-y-2">
                <Label for="wechatKeyPath">密钥路径</Label>
                <Input
                  id="wechatKeyPath"
                  v-model="paymentForm.wechatKeyPath"
                  placeholder="请输入apiclient_key.pem路径"
                  :disabled="!paymentForm.wechatEnabled"
                />
              </div>
            </div>
          </div>
        </div>

        <div class="flex justify-end pt-5 mt-5 border-t">
          <Button @click="handleSubmit" :loading="submitting">
            <Save v-if="!submitting" class="h-4 w-4 mr-2" />
            保存设置
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
