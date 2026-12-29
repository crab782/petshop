import * as React from 'react'
import { Image as ImageIcon, X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '../ui/Dialog'
import { Button } from '../ui/Button'
import { cn } from '@/lib/utils'

export interface ImageGalleryProps {
  images?: string[]
  className?: string
  style?: React.CSSProperties
  imageWidth?: number
  imageHeight?: number
}

/** 对应 Vue ImageGallery.vue：图片网格、加载失败占位、大图预览与切换 */
export const ImageGallery: React.FC<ImageGalleryProps> = ({
  images = [],
  className,
  style,
  imageHeight = 200,
}) => {
  const [viewerOpen, setViewerOpen] = React.useState(false)
  const [currentIndex, setCurrentIndex] = React.useState(0)
  const [scale, setScale] = React.useState(1)
  const [failedIndexes, setFailedIndexes] = React.useState<Set<number>>(new Set())

  const openViewer = (index: number) => {
    setCurrentIndex(index)
    setScale(1)
    setViewerOpen(true)
  }

  const step = (delta: number) => {
    setCurrentIndex((prev) => (prev + delta + images.length) % images.length)
    setScale(1)
  }

  if (!images || images.length === 0) {
    return (
      <div
        className={cn('flex flex-col items-center justify-center p-12 bg-muted rounded-lg', className)}
        style={style}
      >
        <ImageIcon className="h-16 w-16 text-muted-foreground/60" />
        <p className="mt-3 text-sm text-muted-foreground">暂无图片</p>
      </div>
    )
  }

  return (
    <>
      <div
        className={cn('image-gallery grid gap-3 w-full', className)}
        style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', ...style }}
      >
        {images.map((image, index) => (
          <div
            key={`${image}-${index}`}
            role="button"
            tabIndex={0}
            className="gallery-item cursor-pointer rounded-lg overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-md"
            onClick={() => openViewer(index)}
            onKeyDown={(event) => { if (event.key === 'Enter') openViewer(index) }}
          >
            {failedIndexes.has(index) ? (
              <div className="flex flex-col items-center justify-center w-full bg-muted" style={{ height: imageHeight }}>
                <ImageIcon className="h-8 w-8 text-muted-foreground/60" />
                <p className="mt-2 text-xs text-muted-foreground">加载失败</p>
              </div>
            ) : (
              <img
                src={image}
                alt={`图片 ${index + 1}`}
                loading="lazy"
                className="w-full rounded-lg object-cover"
                style={{ height: imageHeight }}
                onError={() => setFailedIndexes((prev) => new Set(prev).add(index))}
              />
            )}
          </div>
        ))}
      </div>

      <Dialog open={viewerOpen} onOpenChange={setViewerOpen}>
        <DialogContent className="max-w-4xl p-4 bg-black/95 border-none">
          <DialogTitle className="sr-only">图片预览</DialogTitle>
          <DialogDescription className="sr-only">第 {currentIndex + 1} 张，共 {images.length} 张</DialogDescription>
          <div className="relative flex items-center justify-center min-h-[400px]">
            <img
              src={images[currentIndex]}
              alt={`图片 ${currentIndex + 1}`}
              className="max-h-[75vh] max-w-full object-contain transition-transform"
              style={{ transform: `scale(${scale})` }}
            />
            {images.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="上一张"
                  className="absolute left-2 text-white"
                  onClick={() => step(-1)}
                >
                  <ChevronLeft className="h-6 w-6" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="下一张"
                  className="absolute right-2 text-white"
                  onClick={() => step(1)}
                >
                  <ChevronRight className="h-6 w-6" />
                </Button>
              </>
            )}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-2 text-white">
              <Button variant="ghost" size="icon" aria-label="缩小" onClick={() => setScale((s) => Math.max(0.5, s - 0.25))}>
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-xs">{currentIndex + 1} / {images.length}</span>
              <Button variant="ghost" size="icon" aria-label="放大" onClick={() => setScale((s) => Math.min(3, s + 0.25))}>
                <ZoomIn className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default ImageGallery
