<script setup lang="ts">
import { ref, computed } from 'vue'
import { VideoPlay, VideoPause } from '@element-plus/icons-vue'

// 定义 props 类型
const props = defineProps({
  videoUrl: {
    type: String,
    default: ''
  },
  poster: {
    type: String,
    default: ''
  }
})

// 视频播放状态
const isPlaying = ref(false)
const videoElement = ref<HTMLVideoElement | null>(null)

// 计算是否显示视频
const hasVideo = computed(() => {
  return props.videoUrl && props.videoUrl.trim() !== ''
})

// 处理播放
const handlePlay = () => {
  if (videoElement.value) {
    videoElement.value.play()
    isPlaying.value = true
  }
}

// 处理暂停
const handlePause = () => {
  if (videoElement.value) {
    videoElement.value.pause()
    isPlaying.value = false
  }
}

// 处理视频错误
const handleError = () => {
  console.error('视频加载失败')
}
</script>

<template>
  <div class="video-player">
    <!-- 无视频链接时的占位 -->
    <div v-if="!hasVideo" class="video-placeholder">
      <el-icon :size="64" color="#c0c4cc">
        <VideoPlay />
      </el-icon>
      <p class="placeholder-text">暂无视频</p>
    </div>

    <!-- 视频播放器 -->
    <el-card v-else class="video-card" shadow="hover">
      <div class="video-container">
        <video
          ref="videoElement"
          :src="videoUrl"
          :poster="poster"
          controls
          preload="metadata"
          class="video-element"
          @play="isPlaying = true"
          @pause="isPlaying = false"
          @error="handleError"
        >
          您的浏览器不支持视频播放
        </video>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.video-player {
  width: 100%;
}

.video-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  background-color: #f5f7fa;
  border-radius: 8px;
  border: 1px dashed #dcdfe6;
}

.placeholder-text {
  margin-top: 12px;
  color: #909399;
  font-size: 14px;
}

.video-card {
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
}

.video-container {
  position: relative;
  width: 100%;
  padding-top: 56.25%; /* 16:9 比例 */
  background-color: #000;
  border-radius: 4px;
  overflow: hidden;
}

.video-element {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* 响应式布局 */
@media (max-width: 768px) {
  .video-container {
    padding-top: 75%; /* 4:3 比例，适应移动端 */
  }
}

@media (max-width: 480px) {
  .video-container {
    padding-top: 100%; /* 1:1 比例，适应小屏幕 */
  }
}
</style>
