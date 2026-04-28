<template>
  <div class="app-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>SDK 下载</span>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="编程语言">
          <el-select v-model="searchForm.language" placeholder="选择语言" clearable>
            <el-option label="JavaScript/TypeScript" value="javascript" />
            <el-option label="Python" value="python" />
            <el-option label="Java" value="java" />
            <el-option label="Go" value="go" />
            <el-option label="PHP" value="php" />
            <el-option label="C#" value="csharp" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><RefreshLeft /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :lg="8" v-for="sdk in sdks" :key="sdk.id" style="margin-bottom: 20px">
          <el-card shadow="hover" class="sdk-card">
            <div class="sdk-header">
              <div class="sdk-icon">
                <el-icon :size="40"><Files /></el-icon>
              </div>
              <div class="sdk-info">
                <h3>{{ getLanguageName(sdk.language) }}</h3>
                <el-tag :type="sdk.isLatest ? 'success' : 'info'" size="small">
                  v{{ sdk.version }}
                </el-tag>
              </div>
            </div>
            <p class="sdk-description">{{ sdk.description }}</p>
            <div class="sdk-meta">
              <div class="meta-item">
                <span class="label">状态</span>
                <el-tag :type="getStatusType(sdk.status)" size="small">
                  {{ getStatusText(sdk.status) }}
                </el-tag>
              </div>
              <div class="meta-item">
                <span class="label">发布时间</span>
                <span class="value">{{ formatDate(sdk.publishedAt || sdk.createdAt) }}</span>
              </div>
            </div>
            <div class="sdk-actions">
              <el-button type="primary" @click="handleDownload(sdk)" :block>
                <el-icon><Download /></el-icon>
                下载
              </el-button>
              <el-button link @click="handleViewDocs(sdk)" style="margin-top: 10px">
                <el-icon><Document /></el-icon>
                查看文档
              </el-button>
            </div>
            <el-divider v-if="sdk.changelog" />
            <div v-if="sdk.changelog" class="sdk-changelog">
              <h4>更新日志</h4>
              <p>{{ sdk.changelog }}</p>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-empty v-if="sdks.length === 0" description="暂无 SDK 版本" />

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :total="pagination.total"
        :page-sizes="[6, 12, 24]"
        layout="total, sizes, prev, pager, next"
        @current-change="fetchData"
        @size-change="fetchData"
        style="margin-top: 20px; justify-content: center"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { toast } from 'sonner'
import { Search, RotateCcw, Download, FileText, Files } from 'lucide-vue-next'
import { getSdkVersions, type SdkVersion } from '@/api/open-api/sdk'

const sdks = ref<SdkVersion[]>([])

const searchForm = reactive({
  language: ''
})

const pagination = reactive({
  page: 1,
  size: 6,
  total: 0
})

const fetchData = async () => {
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    const data = await getSdkVersions(params)
    sdks.value = data || []
    pagination.total = data?.length || 0
  } catch (error) {
    ElMessage.error('获取 SDK 列表失败')
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  searchForm.language = ''
  pagination.page = 1
  fetchData()
}

const handleDownload = (sdk: SdkVersion) => {
  window.open(sdk.downloadUrl, '_blank')
  ElMessage.success('开始下载')
}

const handleViewDocs = (sdk: SdkVersion) => {
  window.open(sdk.documentationUrl, '_blank')
}

const getLanguageName = (language: string) => {
  const names: Record<string, string> = {
    javascript: 'JavaScript/TypeScript',
    python: 'Python',
    java: 'Java',
    go: 'Go',
    php: 'PHP',
    csharp: 'C#'
  }
  return names[language] || language
}

const getStatusType = (status: string) => {
  const types: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    published: 'success',
    deprecated: 'warning',
    latest: 'primary'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    published: '已发布',
    deprecated: '已废弃',
    latest: '最新'
  }
  return texts[status] || status
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.app-container {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.sdk-card {
  height: 100%;
}

.sdk-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.sdk-icon {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  color: white;
  margin-right: 15px;
}

.sdk-info {
  flex: 1;
}

.sdk-info h3 {
  margin: 0 0 10px 0;
  font-size: 18px;
}

.sdk-description {
  color: #666;
  font-size: 14px;
  margin-bottom: 15px;
  line-height: 1.5;
  height: 42px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.sdk-meta {
  display: flex;
  justify-content: space-around;
  padding: 15px 0;
  border-top: 1px solid #eee;
  border-bottom: 1px solid #eee;
  margin-bottom: 15px;
}

.meta-item {
  text-align: center;
}

.meta-item .label {
  display: block;
  color: #999;
  font-size: 12px;
  margin-bottom: 5px;
}

.meta-item .value {
  display: block;
  color: #333;
  font-size: 14px;
}

.sdk-actions {
  text-align: center;
}

.sdk-changelog {
  margin-top: 10px;
}

.sdk-changelog h4 {
  margin: 0 0 10px 0;
  font-size: 14px;
  color: #666;
}

.sdk-changelog p {
  margin: 0;
  font-size: 13px;
  color: #999;
  line-height: 1.5;
}
</style>
