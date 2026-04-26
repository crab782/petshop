<script setup lang="ts">
import { ref } from 'vue'
import { Picture } from '@element-plus/icons-vue'

// 定义 props 类型
defineProps({
  images: {
    type: Array as () => string[],
    default: () => []
  }
})

// 控制图片预览显示
const showViewer = ref(false)
const initialIndex = ref(0)

// 打开图片预览
const handleImageClick = (index: number) => {
  initialIndex.value = index
  showViewer.value = true
}

// 关闭预览
const handleClose = () => {
  showViewer.value = false
}
</script>

<template>
  <div class="image-gallery">
    <!-- 空状态 -->
    <div v-if="!images || images.length === 0" class="empty-gallery">
      <el-icon :size="64" color="#c0c4cc">
        <Picture />
      </el-icon>
      <p class="empty-text">暂无图片</p>
    </div>

    <!-- 图片列表 -->
    <template v-else>
      <div
        v-for="(image, index) in images"
        :key="index"
        class="gallery-item"
        @click="handleImageClick(index)"
      >
        <el-image
          :src="image"
          :alt="`图片 ${index + 1}`"
          fit="cover"
          lazy
          class="gallery-image"
        >
          <template #placeholder>
            <div class="image-placeholder">
              <el-icon class="is-loading" :size="24">
                <Picture />
              </el-icon>
            </div>
          </template>

          <template #error>
            <div class="image-error">
              <el-icon :size="32" color="#c0c4cc">
                <Picture />
              </el-icon>
              <p class="error-text">加载失败</p>
            </div>
          </template>
        </el-image>
      </div>
    </template>
  </div>

  <!-- 图片预览 -->
  <el-image-viewer
    v-if="showViewer && images && images.length > 0"
    :initial-index="initialIndex"
    :url-list="images"
    hide-on-click-modal
    @close="handleClose"
  />
</template>

<style scoped>
.image-gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
  width: 100%;
}

.gallery-item {
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
}

.gallery-image {
  width: 100%;
  height: 200px;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
}

.gallery-item:hover .gallery-image {
  transform: scale(1.02);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.empty-gallery {
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.empty-text {
  margin-top: 12px;
  color: #909399;
  font-size: 14px;
}

.image-placeholder,
.image-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background-color: #f5f7fa;
}

.error-text {
  margin-top: 8px;
  color: #c0c4cc;
  font-size: 12px;
}

/* 响应式布局 */
@media (max-width: 768px) {
  .image-gallery {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 8px;
  }

  .gallery-image {
    height: 150px;
  }
}

@media (max-width: 480px) {
  .image-gallery {
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }

  .gallery-image {
    height: 120px;
  }
}
</style>
