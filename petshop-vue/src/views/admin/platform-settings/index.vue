<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  getPlatformSettings,
  updatePlatformSettings,
  type PlatformSettings,
  type BasicSettings,
  type MessageSettings,
  type AuditSettings
} from '@/api/admin/platformSetting'

defineOptions({
  name: 'PlatformSettings'
})

const loading = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()
const activeTab = ref('basic')

const basicForm = reactive<BasicSettings>({
  platformName: '宠物服务平台',
  platformDescription: '专业的宠物服务预约平台',
  platformLogo: '',
  customerServicePhone: '400-888-8888',
  customerServiceEmail: 'service@example.com',
  businessHours: '09:00-21:00',
  enableMerchantAudit: true,
  enableReviewAudit: true,
  enableAppointmentAudit: false
})

const messageForm = reactive<MessageSettings>({
  enableEmailNotification: true,
  enableSmsNotification: true,
  enableAppPush: true,
  emailNotificationTypes: ['appointment', 'order', 'system'],
  smsNotificationTypes: ['appointment', 'order'],
  pushChannels: [
    {
      id: 1,
      name: '极光推送',
      type: 'jpush',
      appKey: '',
      masterSecret: '',
      enabled: false
    }
  ],
  notificationTemplates: [
    {
      id: 1,
      name: '预约成功通知',
      type: 'appointment',
      title: '预约成功',
      content: '您的预约已成功，请按时前往。',
      enabled: true
    }
  ]
})

const auditForm = reactive<AuditSettings>({
  merchantAuditRules: [
    {
      id: 1,
      name: '商家入驻审核规则',
      description: '商家入驻时需要满足的基本条件',
      requiredDocuments: ['营业执照', '身份证', '经营许可证'],
      autoApprove: false,
      autoApproveConditions: {
        minRegisteredDays: 0,
        minCapital: 0,
        requiredCertifications: []
      },
      enabled: true
    }
  ],
  reviewAuditRules: [
    {
      id: 1,
      name: '评价审核规则',
      description: '评价发布前的审核规则',
      autoApprove: true,
      sensitiveWordFilter: true,
      minReviewLength: 10,
      maxReviewLength: 500,
      enabled: true
    }
  ],
  appointmentAuditRules: [
    {
      id: 1,
      name: '预约审核规则',
      description: '预约订单的处理规则',
      requireMerchantConfirm: true,
      autoCancelTimeout: 30,
      maxAdvanceDays: 30,
      minAdvanceHours: 2,
      enabled: true
    }
  ]
})

const rules: FormRules = {
  platformName: [
    { required: true, message: '请输入平台名称', trigger: 'blur' },
    { max: 100, message: '平台名称不能超过 100 个字符', trigger: 'blur' }
  ],
  customerServiceEmail: [
    { required: true, message: '请输入客服邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  customerServicePhone: [
    { required: true, message: '请输入客服电话', trigger: 'blur' }
  ],
  businessHours: [
    { required: true, message: '请输入营业时间', trigger: 'blur' }
  ]
}

const handleLogoUpload = () => {
  ElMessage.info('Logo 上传功能开发中')
}

const handleSubmit = async (formEl: FormInstance | undefined) => {
  if (!formEl) return

  await formEl.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      const settings: PlatformSettings = {
        basicSettings: basicForm,
        messageSettings: messageForm,
        auditSettings: auditForm
      }

      await updatePlatformSettings(settings)
      ElMessage.success('保存成功')
    } catch {
      ElMessage.error('保存失败')
    } finally {
      submitting.value = false
    }
  })
}

const loadSettings = async () => {
  loading.value = true
  try {
    const data = await getPlatformSettings()
    Object.assign(basicForm, data.basicSettings)
    Object.assign(messageForm, data.messageSettings)
    Object.assign(auditForm, data.auditSettings)
  } catch {
    ElMessage.warning('加载设置失败，使用默认配置')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadSettings()
})
</script>

<template>
  <div class="platform-settings">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>平台设置</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="settings-card">
      <template #header>
        <div class="card-header">
          <span class="title">平台设置</span>
        </div>
      </template>

      <el-tabs v-model="activeTab" class="settings-tabs">
        <el-tab-pane label="基本设置" name="basic">
          <el-form
            ref="formRef"
            :model="basicForm"
            :rules="rules"
            label-width="140px"
            class="settings-form"
          >
            <el-form-item label="平台名称" prop="platformName">
              <el-input
                v-model="basicForm.platformName"
                placeholder="请输入平台名称"
                maxlength="100"
                show-word-limit
              />
            </el-form-item>

            <el-form-item label="平台描述" prop="platformDescription">
              <el-input
                v-model="basicForm.platformDescription"
                type="textarea"
                placeholder="请输入平台描述"
                :rows="3"
                maxlength="500"
                show-word-limit
              />
            </el-form-item>

            <el-form-item label="平台 Logo" prop="platformLogo">
              <div class="logo-upload">
                <el-input
                  v-model="basicForm.platformLogo"
                  placeholder="请输入 Logo URL 或点击上传"
                  style="flex: 1;"
                />
                <el-button type="primary" @click="handleLogoUpload">
                  上传
                </el-button>
              </div>
              <div v-if="basicForm.platformLogo" class="logo-preview">
                <el-image :src="basicForm.platformLogo" fit="contain" style="max-width: 200px; max-height: 80px;" />
              </div>
            </el-form-item>

            <el-form-item label="客服电话" prop="customerServicePhone">
              <el-input
                v-model="basicForm.customerServicePhone"
                placeholder="请输入客服电话"
                maxlength="20"
              />
            </el-form-item>

            <el-form-item label="客服邮箱" prop="customerServiceEmail">
              <el-input
                v-model="basicForm.customerServiceEmail"
                placeholder="请输入客服邮箱"
                maxlength="100"
              />
            </el-form-item>

            <el-form-item label="营业时间" prop="businessHours">
              <el-input
                v-model="basicForm.businessHours"
                placeholder="如：09:00-21:00"
                maxlength="50"
              />
            </el-form-item>

            <el-form-item label="审核设置">
              <div class="checkbox-group">
                <el-checkbox v-model="basicForm.enableMerchantAudit">
                  启用商家入驻审核
                </el-checkbox>
                <el-checkbox v-model="basicForm.enableReviewAudit">
                  启用评价审核
                </el-checkbox>
                <el-checkbox v-model="basicForm.enableAppointmentAudit">
                  启用预约审核
                </el-checkbox>
              </div>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="消息推送设置" name="message">
          <div class="message-section">
            <h3 class="section-title">通知渠道</h3>
            <el-form
              :model="messageForm"
              label-width="140px"
              class="settings-form"
            >
              <el-form-item label="邮件通知">
                <el-switch v-model="messageForm.enableEmailNotification" />
              </el-form-item>

              <el-form-item label="短信通知">
                <el-switch v-model="messageForm.enableSmsNotification" />
              </el-form-item>

              <el-form-item label="APP 推送">
                <el-switch v-model="messageForm.enableAppPush" />
              </el-form-item>

              <el-form-item label="邮件通知类型">
                <el-checkbox-group v-model="messageForm.emailNotificationTypes">
                  <el-checkbox label="appointment">预约通知</el-checkbox>
                  <el-checkbox label="order">订单通知</el-checkbox>
                  <el-checkbox label="review">评价通知</el-checkbox>
                  <el-checkbox label="system">系统通知</el-checkbox>
                </el-checkbox-group>
              </el-form-item>

              <el-form-item label="短信通知类型">
                <el-checkbox-group v-model="messageForm.smsNotificationTypes">
                  <el-checkbox label="appointment">预约通知</el-checkbox>
                  <el-checkbox label="order">订单通知</el-checkbox>
                  <el-checkbox label="system">系统通知</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </el-form>
          </div>

          <el-divider />

          <div class="push-section">
            <h3 class="section-title">推送渠道配置</h3>
            <div v-for="channel in messageForm.pushChannels" :key="channel.id" class="channel-config">
              <div class="channel-header">
                <span class="channel-name">{{ channel.name }}</span>
                <el-switch v-model="channel.enabled" />
              </div>
              <el-form label-width="140px" class="channel-form">
                <el-form-item label="AppKey">
                  <el-input v-model="channel.appKey" placeholder="请输入 AppKey" />
                </el-form-item>
                <el-form-item label="MasterSecret">
                  <el-input
                    v-model="channel.masterSecret"
                    type="password"
                    placeholder="请输入 MasterSecret"
                    show-password
                  />
                </el-form-item>
              </el-form>
            </div>
          </div>

          <el-divider />

          <div class="template-section">
            <h3 class="section-title">通知模板</h3>
            <div v-for="template in messageForm.notificationTemplates" :key="template.id" class="template-config">
              <div class="template-header">
                <span class="template-name">{{ template.name }}</span>
                <el-switch v-model="template.enabled" />
              </div>
              <el-form label-width="140px" class="template-form">
                <el-form-item label="标题">
                  <el-input v-model="template.title" placeholder="通知标题" />
                </el-form-item>
                <el-form-item label="内容">
                  <el-input
                    v-model="template.content"
                    type="textarea"
                    placeholder="通知内容"
                    :rows="3"
                  />
                </el-form-item>
              </el-form>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="审核规则设置" name="audit">
          <div class="audit-section">
            <h3 class="section-title">商家审核规则</h3>
            <div v-for="rule in auditForm.merchantAuditRules" :key="rule.id" class="rule-config">
              <div class="rule-header">
                <span class="rule-name">{{ rule.name }}</span>
                <el-switch v-model="rule.enabled" />
              </div>
              <el-form label-width="140px" class="rule-form">
                <el-form-item label="规则描述">
                  <el-input
                    v-model="rule.description"
                    type="textarea"
                    :rows="2"
                  />
                </el-form-item>
                <el-form-item label="所需材料">
                  <el-tag
                    v-for="(doc, index) in rule.requiredDocuments"
                    :key="index"
                    class="document-tag"
                  >
                    {{ doc }}
                  </el-tag>
                </el-form-item>
                <el-form-item label="自动审核">
                  <el-switch v-model="rule.autoApprove" />
                </el-form-item>
              </el-form>
            </div>
          </div>

          <el-divider />

          <div class="audit-section">
            <h3 class="section-title">评价审核规则</h3>
            <div v-for="rule in auditForm.reviewAuditRules" :key="rule.id" class="rule-config">
              <div class="rule-header">
                <span class="rule-name">{{ rule.name }}</span>
                <el-switch v-model="rule.enabled" />
              </div>
              <el-form label-width="140px" class="rule-form">
                <el-form-item label="规则描述">
                  <el-input
                    v-model="rule.description"
                    type="textarea"
                    :rows="2"
                  />
                </el-form-item>
                <el-form-item label="自动审核">
                  <el-switch v-model="rule.autoApprove" />
                </el-form-item>
                <el-form-item label="敏感词过滤">
                  <el-switch v-model="rule.sensitiveWordFilter" />
                </el-form-item>
                <el-form-item label="最小字数">
                  <el-input-number v-model="rule.minReviewLength" :min="0" :max="1000" />
                </el-form-item>
                <el-form-item label="最大字数">
                  <el-input-number v-model="rule.maxReviewLength" :min="10" :max="2000" />
                </el-form-item>
              </el-form>
            </div>
          </div>

          <el-divider />

          <div class="audit-section">
            <h3 class="section-title">预约审核规则</h3>
            <div v-for="rule in auditForm.appointmentAuditRules" :key="rule.id" class="rule-config">
              <div class="rule-header">
                <span class="rule-name">{{ rule.name }}</span>
                <el-switch v-model="rule.enabled" />
              </div>
              <el-form label-width="140px" class="rule-form">
                <el-form-item label="规则描述">
                  <el-input
                    v-model="rule.description"
                    type="textarea"
                    :rows="2"
                  />
                </el-form-item>
                <el-form-item label="需要商家确认">
                  <el-switch v-model="rule.requireMerchantConfirm" />
                </el-form-item>
                <el-form-item label="自动取消超时 (分钟)">
                  <el-input-number v-model="rule.autoCancelTimeout" :min="0" :max="1440" />
                </el-form-item>
                <el-form-item label="最大提前天数">
                  <el-input-number v-model="rule.maxAdvanceDays" :min="1" :max="365" />
                </el-form-item>
                <el-form-item label="最小提前小时数">
                  <el-input-number v-model="rule.minAdvanceHours" :min="0" :max="72" />
                </el-form-item>
              </el-form>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>

      <div class="form-actions">
        <el-button type="primary" @click="handleSubmit(formRef)" :loading="submitting">
          保存设置
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.platform-settings {
  padding: 0;
}

.settings-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.settings-tabs {
  margin-top: 10px;
}

.settings-form {
  max-width: 700px;
  margin: 20px 0;
}

.logo-upload {
  display: flex;
  gap: 10px;
  align-items: center;
}

.logo-preview {
  margin-top: 10px;
  padding: 10px;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  display: inline-block;
}

.checkbox-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 20px;
  padding-left: 10px;
  border-left: 3px solid #409eff;
}

.message-section,
.push-section,
.template-section,
.audit-section {
  margin-bottom: 20px;
}

.channel-config,
.rule-config,
.template-config {
  padding: 15px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  margin-bottom: 15px;
}

.channel-header,
.rule-header,
.template-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.channel-name,
.rule-name,
.template-name {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.channel-form,
.rule-form,
.template-form {
  margin-top: 10px;
}

.document-tag {
  margin-right: 5px;
  margin-bottom: 5px;
}

.form-actions {
  padding: 20px 0;
  border-top: 1px solid #ebeef5;
  display: flex;
  justify-content: flex-end;
}
</style>
