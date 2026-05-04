import React, { useRef, useState, useMemo } from 'react';
import { Card, Empty } from 'antd';
import { VideoCameraOutlined } from '@ant-design/icons';
import type { CardProps } from 'antd';

export interface VideoPlayerProps extends CardProps {
  videoUrl?: string;
  poster?: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoUrl = '',
  poster,
  className,
  style,
  ...restProps
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const hasVideo = useMemo(() => {
    return videoUrl && videoUrl.trim() !== '';
  }, [videoUrl]);

  const handlePlay = () => {
    if (videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handlePause = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleError = () => {
    console.error('视频加载失败');
  };

  if (!hasVideo) {
    return (
      <div
        className={`${className || ''} flex flex-col items-center justify-center p-12 bg-gray-50 rounded-lg border border-dashed border-gray-200`}
        style={style}
      >
        <VideoCameraOutlined style={{ fontSize: 64, color: '#c0c4cc' }} />
        <p className="mt-3 text-sm text-gray-500">暂无视频</p>
      </div>
    );
  }

  return (
    <Card
      className={`${className || ''} rounded-lg overflow-hidden`}
      style={style}
      {...restProps}
    >
      <div className="relative w-full bg-black rounded-lg overflow-hidden" style={{ paddingTop: '56.25%' }}>
        <video
          ref={videoRef}
          src={videoUrl}
          poster={poster}
          controls
          preload="metadata"
          className="absolute top-0 left-0 w-full h-full object-contain"
          onPlay={handlePlay}
          onPause={handlePause}
          onError={handleError}
        >
          您的浏览器不支持视频播放
        </video>
      </div>
    </Card>
  );
};

export default VideoPlayer;
