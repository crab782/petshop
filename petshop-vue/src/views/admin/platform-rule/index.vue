<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getPlatformRules,
  updatePlatformRule,
  publishPlatformRule
} from '@/api/admin/platformInfo'
import type { PlatformRule } from '@/api/admin/platformInfo'
import { Document, Edit, Save, Refresh } from '@element-plus/icons-vue'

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

const tabConfig: Record<string, { label: string; icon: any }> = {
  platform_rule: { label: '平台规则', icon: Document },
  privacy_policy: { label: '隐私政策', icon: Document },
  user_agreement: { label: '用户协议', icon: Document }
}

const statusMap: Record<string, { label: string; type: string }> = {
  draft: { label: '草稿', type: 'info' },
  published: { label: '已发布', type: 'success' }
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
    ElMessage.error('加载规则数据失败')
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
    ElMessage.warning('请输入标题')
    return
  }
  if (!currentRule.value.content.trim()) {
    ElMessage.warning('请输入内容')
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
    ElMessage.success('保存成功')
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    submitLoading.value = false
  }
}

const handlePublish = async () => {
  if (!currentRule.value.content.trim()) {
    ElMessage.warning('请先填写内容')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要发布"${currentRule.value.title}"吗？发布后用户将可以看到此内容。`,
      '发布确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    )

    await publishPlatformRule(currentRule.value.id)
    currentRule.value.status = 'published'
    currentRule.value.publishedAt = new Date().toISOString()
    ElMessage.success('发布成功')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('发布失败')
    }
  }
}

const handleReset = () => {
  updateCurrentRule()
  ElMessage.info('已重置为上次保存的内容')
}

const handleVersionChange = () => {
  ElMessage.info('版本号已更新，记得保存更改')
}

onMounted(() => {
  loadRules()
})
</script>

<template>
  <div class="platform-rule">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>规则政策管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="rule-card" v-loading="loading">
      <template #header>
        <div class="card-header">
          <span class="title">规则政策编辑器</span>
          <div class="header-actions">
            <el-button @click="handleReset" :disabled="submitLoading">
              <el-icon><Refresh /></el-icon> 重置
            </el-button>
            <el-button type="primary" @click="handleSave" :loading="submitLoading">
              <el-icon><Save /></el-icon> 保存
            </el-button>
            <el-button
              type="success"
              @click="handlePublish"
              :loading="submitLoading"
              :disabled="currentRule.status === 'published'"
            >
              发布
            </el-button>
          </div>
        </div>
      </template>

      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane
          v-for="(config, key) in tabConfig"
          :key="key"
          :label="config.label"
          :name="key"
        >
          <div class="tab-content">
            <div class="rule-header">
              <div class="title-section">
                <el-input
                  v-model="currentRule.title"
                  placeholder="请输入标题"
                  maxlength="100"
                  show-word-limit
                  class="title-input"
                />
                <el-tag
                  :type="statusMap[currentRule.status]?.type || 'info'"
                  size="large"
                >
                  {{ statusMap[currentRule.status]?.label || currentRule.status }}
                </el-tag>
              </div>
              <div class="version-section">
                <span class="version-label">版本号：</span>
                <el-input
                  v-model="currentRule.version"
                  placeholder="例如：1.0.0"
                  maxlength="20"
                  style="width: 150px; display: inline-block"
                  @change="handleVersionChange"
                />
                <span class="publish-time" v-if="currentRule.publishedAt">
                  发布时间：{{ new Date(currentRule.publishedAt).toLocaleString('zh-CN') }}
                </span>
              </div>
            </div>

            <div class="editor-section">
              <el-alert
                title="富文本编辑器集成说明"
                type="info"
                :closable="false"
                show-icon
                style="margin-bottom: 15px"
              >
                <template #default>
                  <div>
                    <p>此处可集成富文本编辑器（如 WangEditor、TinyMCE、Quill 等）以提供更好的编辑体验。</p>
                    <p>当前使用简单文本域，支持 HTML 格式输入。</p>
                  </div>
                </template>
              </el-alert>

              <el-input
                v-model="currentRule.content"
                type="textarea"
                placeholder="请输入规则内容（支持 HTML 格式）"
                :rows="20"
                maxlength="50000"
                show-word-limit
                class="content-editor"
              />
            </div>

            <div class="editor-tips">
              <h4>编辑提示：</h4>
              <ul>
                <li>支持使用 HTML 标签进行格式化排版</li>
                <li>建议使用 &lt;h2&gt;、&lt;h3&gt; 标签划分章节</li>
                <li>使用 &lt;p&gt; 标签分段</li>
                <li>使用 &lt;ul&gt;、&lt;ol&gt;、&lt;li&gt; 创建列表</li>
                <li>使用 &lt;strong&gt; 加粗重要内容</li>
                <li>保持内容清晰、易读、结构完整</li>
              </ul>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<style scoped>
.platform-rule {
  padding: 0;
}

.rule-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: bold;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.tab-content {
  padding: 20px 0;
}

.rule-header {
  margin-bottom: 20px;
}

.title-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  gap: 20px;
}

.title-input {
  flex: 1;
}

.version-section {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-top: 10px;
}

.version-label {
  font-weight: bold;
  color: #606266;
}

.publish-time {
  margin-left: 20px;
  color: #909399;
  font-size: 13px;
}

.editor-section {
  margin-bottom: 20px;
}

.content-editor {
  font-family: 'Courier New', Courier, monospace;
  font-size: 14px;
  line-height: 1.8;
}

.editor-tips {
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  padding: 15px 20px;
  margin-top: 20px;
}

.editor-tips h4 {
  margin: 0 0 10px 0;
  color: #495057;
  font-size: 14px;
}

.editor-tips ul {
  margin: 0;
  padding-left: 20px;
}

.editor-tips li {
  margin: 5px 0;
  color: #6c757d;
  font-size: 13px;
  line-height: 1.6;
}
</style>
