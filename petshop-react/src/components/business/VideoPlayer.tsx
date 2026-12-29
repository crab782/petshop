import * as React from 'react'
import { Video } from 'lucide-react'
import { Card } from '../ui/Card'
import { cn } from '@/lib/utils'

export interface VideoPlayerProps extends React.HTMLAttributes<HTMLDivElement> {
  videoUrl?: string
  poster?: string
}

/** 对应 Vue VideoPlayer.vue：视频占位、16:9 自适应容器与播放状态 */
export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoUrl = '',
  poster,
  className,
  style,
  ...restProps
}) => {
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = React.useState(false)

  const hasVideo = Boolean(videoUrl && videoUrl.trim() !== '')

  if (!hasVideo) {
    return (
      <div
        className={cn('flex flex-col items-center justify-center p-12 bg-muted rounded-lg border border-dashed', className)}
        style={style}
        {...restProps}
      >
        <Video className="h-16 w-16 text-muted-foreground/60" />
        <p className="mt-3 text-sm text-muted-foreground">暂无视频</p>
      </div>
    )
  }

  return (
    <div className={cn('video-player w-full', className)} style={style} {...restProps}>
      <Card className="w-full rounded-lg overflow-hidden hover:shadow-md">
        <div className="video-container relative w-full pt-[56.25%] max-md:pt-[75%] max-sm:pt-full bg-black rounded overflow-hidden">
          <video
            ref={videoRef}
            src={videoUrl}
            poster={poster}
            controls
            preload="metadata"
            className="absolute top-0 left-0 w-full h-full object-contain"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onError={() => console.error('视频加载失败')}
            data-playing={isPlaying ? 'true' : 'false'}
          >
            您的浏览器不支持视频播放
          </video>
        </div>
      </Card>
    </div>
  )
}

export default VideoPlayer
