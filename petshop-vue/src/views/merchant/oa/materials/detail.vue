<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Download } from '@element-plus/icons-vue'
import type { Material } from '@/api/oa'
import { getMaterialById, downloadMaterial } from '@/api/oa'

const route = useRoute()
const router = useRouter()

// 加载状态
const loading = ref(false)

// 资料详情
const material = ref<Material | null>(null)

// 获取资料详情
const getMaterialDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    ElMessage.error('资料 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    material.value = await getMaterialById(Number(id))
  } catch (error) {
    console.error('获取资料详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 下载资料
const handleDownload = async () => {
  if (!material.value) return
  
  try {
    await downloadMaterial(material.value.id)
    ElMessage.success('下载成功')
    // 更新下载次数
    if (material.value) {
      material.value.downloadCount++
    }
  } catch (error) {
    console.error('下载失败:', error)
  }
}

// 返回列表
const goBack = () => {
  router.back()
}

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

// 格式化文件大小
const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

// 获取分类名称
const getCategoryName = (category: string) => {
  const categoryMap: Record<string, string> = {
    document: '文档',
    image: '图片',
    video: '视频',
    audio: '音频',
    other: '其他'
  }
  return categoryMap[category] || category
}

// 获取权限名称
const getPermissionName = (permission: string) => {
  const permissionMap: Record<string, string> = {
    public: '公开',
    internal: '内部',
    private: '私有'
  }
  return permissionMap[permission] || permission
}

onMounted(() => {
  getMaterialDetail()
})
</script>

<template>
  <div class="material-detail">
    <el-card shadow="never" v-loading="loading">
      <template #header>
        <div class="card-header">
          <el-button :icon="ArrowLeft" link @click="goBack">
            返回
          </el-button>
          <h2>资料详情</h2>
          <el-button type="primary" :icon="Download" @click="handleDownload">
            下载
          </el-button>
        </div>
      </template>

      <div v-if="material" class="detail-content">
        <!-- 资料基本信息 -->
        <el-descriptions title="基本信息" :column="2" border>
          <el-descriptions-item label="资料 ID">{{ material.id }}</el-descriptions-item>
          <el-descriptions-item label="资料分类">
            <el-tag>{{ getCategoryName(material.category) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="资料标题" :span="2">{{ material.title }}</el-descriptions-item>
          <el-descriptions-item label="文件大小">
            {{ formatFileSize(material.fileSize) }}
          </el-descriptions-item>
          <el-descriptions-item label="文件名">
            {{ material.fileName }}
          </el-descriptions-item>
          <el-descriptions-item label="权限">
            <el-tag :type="material.permission === 'public' ? 'success' : material.permission === 'internal' ? 'primary' : 'warning'">
              {{ getPermissionName(material.permission) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="上传人">{{ material.uploaderName }}</el-descriptions-item>
          <el-descriptions-item label="下载次数">{{ material.downloadCount }}</el-descriptions-item>
          <el-descriptions-item label="上传时间">{{ formatDate(material.createdAt) }}</el-descriptions-item>
        </el-descriptions>

        <!-- 文件预览（如果是图片或文档） -->
        <div v-if="material.category === 'image'" class="preview-section">
          <h3>图片预览</h3>
          <div class="image-preview">
            <el-image
              :src="material.fileUrl"
              fit="contain"
              style="max-width: 100%; max-height: 500px"
            />
          </div>
        </div>

        <!-- 下载提示 -->
        <el-alert
          title="下载提示"
          type="info"
          :closable="false"
          show-icon
          style="margin-top: 20px"
        >
          <p>点击下载按钮即可下载该资料文件。</p>
          <p>下载次数将会被记录，方便统计资料的受欢迎程度。</p>
        </el-alert>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.material-detail {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
  flex: 1;
}

.detail-content {
  margin-top: 20px;
}

.preview-section {
  margin-top: 30px;
}

.preview-section h3 {
  margin-bottom: 15px;
  font-size: 16px;
  color: #303133;
  border-left: 4px solid #409EFF;
  padding-left: 10px;
}

.image-preview {
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
  text-align: center;
}
</style>
