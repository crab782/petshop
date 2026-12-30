// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/VideoPlayer.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElCard, ElCompat, ElIcon } from '@/migration/compat/element'
import { ref, computed } from '@/migration/compat'
import { Play, Pause } from '@/migration/compat/icons'
import './VideoPlayer.migrated.css'
import { defineProps } from '@/migration/compat'
const videoUrl: any = undefined
const poster: any = undefined



export const VideoPlayer = VideoPlayerPage
export default function VideoPlayerPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-8er6ki video-player"}>{!hasVideo.value ? (<div className={"video-placeholder"}><ElIcon size={64} color={"#c0c4cc"}><ElCompat __tag="VideoPlay"></ElCompat></ElIcon>
<p className={"placeholder-text"}>暂无视频</p></div>) : (<ElCard className={"video-card"} shadow={"hover"}><div className={"video-container"}><video className={"video-element"} ref={__bindRef(videoElement)} src={videoUrl} poster={poster} controls={true} preload={"metadata"} onPlay={(e) => { isPlaying.value = true }} onPause={(e) => { isPlaying.value = false }} onError={handleError}> 您的浏览器不支持视频播放 </video></div></ElCard>)}
null</div>
    ) }
  })
  return __vm.__jsx()
}
