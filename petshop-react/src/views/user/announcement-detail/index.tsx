import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, ChevronLeft, ChevronRight, Clock, Pin } from 'lucide-react'
import { getAnnouncementById, getAnnouncements, type Announcement } from '@/api/announcement'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'

const formatTime = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const AnnouncementDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [announcement, setAnnouncement] = useState<Announcement | null>(null)
  const [prevId, setPrevId] = useState<number | null>(null)
  const [nextId, setNextId] = useState<number | null>(null)

  const fetchAnnouncement = useCallback(async () => {
    const numericId = Number(id)
    if (!Number.isFinite(numericId) || numericId <= 0) {
      setAnnouncement(null)
      return
    }
    setLoading(true)
    try {
      const detail = await getAnnouncementById(numericId)
      setAnnouncement(detail || null)
    } catch (error) {
      console.error('获取公告详情失败:', error)
      toast.error('获取公告详情失败')
      setAnnouncement(null)
    } finally {
      setLoading(false)
    }

    try {
      const list = await getAnnouncements()
      const items = Array.isArray(list) ? list : []
      const index = items.findIndex((item) => item.id === numericId)
      if (index >= 0) {
        setPrevId(index > 0 ? items[index - 1].id : null)
        setNextId(index < items.length - 1 ? items[index + 1].id : null)
      } else {
        setPrevId(null)
        setNextId(null)
      }
    } catch {
      setPrevId(null)
      setNextId(null)
    }
  }, [id])

  useEffect(() => {
    void fetchAnnouncement()
  }, [fetchAnnouncement])

  return (
    <div className="announcement-detail mx-auto max-w-[900px] p-5">
      <div className="mb-5 flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate('/user/announcements')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          返回公告列表
        </Button>
      </div>

      <Card>
        <CardContent className="p-8">
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-9 w-3/4" />
              <Skeleton className="h-4 w-48" />
              <div className="space-y-2 pt-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          ) : !announcement ? (
            <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
              <p className="text-gray-500">公告不存在或已被删除</p>
              <Button variant="outline" onClick={() => navigate('/user/announcements')}>
                返回公告列表
              </Button>
            </div>
          ) : (
            <div>
              <div className="mb-4 text-center">
                {announcement.isPinned && (
                  <Badge className="mb-3 bg-red-100 text-red-700 hover:bg-red-100">
                    <Pin className="mr-1 h-3 w-3" />
                    置顶
                  </Badge>
                )}
                <h1 className="my-3 text-2xl font-bold text-gray-800">{announcement.title}</h1>
                <div className="flex items-center justify-center gap-1 text-sm text-gray-500">
                  <Clock className="h-4 w-4" />
                  发布时间：{formatTime(announcement.publishTime || announcement.createdAt)}
                </div>
              </div>
              <hr className="my-5 border-gray-200" />
              <div className="whitespace-pre-wrap px-2 text-sm leading-relaxed text-gray-700">
                {announcement.content || '暂无内容'}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {announcement && (
        <div className="mt-5 flex items-center justify-between">
          <Button
            variant="outline"
            disabled={!prevId}
            onClick={() => prevId && navigate(`/user/announcements/detail/${prevId}`)}
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            上一篇
          </Button>
          <Button
            variant="outline"
            disabled={!nextId}
            onClick={() => nextId && navigate(`/user/announcements/detail/${nextId}`)}
          >
            下一篇
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  )
}

export default AnnouncementDetailPage
