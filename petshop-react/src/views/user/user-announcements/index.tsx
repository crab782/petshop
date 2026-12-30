import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Check, ChevronRight, Clock, Loader2, Pin, Search } from 'lucide-react'
import { getAnnouncements, type Announcement } from '@/api/announcement'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { cn } from '@/lib/utils'

const READ_STORAGE_KEY = 'readAnnouncements'

const loadReadIds = (): Set<number> => {
  try {
    const stored = localStorage.getItem(READ_STORAGE_KEY)
    if (!stored) return new Set()
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) return new Set()
    return new Set(parsed.filter((id): id is number => typeof id === 'number'))
  } catch {
    return new Set()
  }
}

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

const UserAnnouncementsPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [keyword, setKeyword] = useState('')
  const [readIds, setReadIds] = useState<Set<number>>(() => loadReadIds())

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getAnnouncements()
      setAnnouncements(Array.isArray(res) ? res : [])
    } catch (error) {
      console.error('获取公告列表失败:', error)
      toast.error('获取公告列表失败，请稍后重试')
      setAnnouncements([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchAnnouncements()
  }, [fetchAnnouncements])

  const filteredList = useMemo(() => {
    if (!keyword.trim()) return announcements
    const kw = keyword.trim().toLowerCase()
    return announcements.filter(
      (item) =>
        (item.title || '').toLowerCase().includes(kw) ||
        (item.content || '').toLowerCase().includes(kw)
    )
  }, [announcements, keyword])

  const markRead = (id: number) => {
    setReadIds((prev) => {
      const next = new Set(prev)
      next.add(id)
      try {
        localStorage.setItem(READ_STORAGE_KEY, JSON.stringify([...next]))
      } catch {
        // 忽略本地存储不可用
      }
      return next
    })
  }

  const handleViewDetail = (item: Announcement) => {
    markRead(item.id)
    navigate(`/user/announcements/detail/${item.id}`)
  }

  return (
    <div className="user-announcements mx-auto max-w-[1000px] p-5">
      <h1 className="m-0 mb-6 text-2xl font-bold text-gray-800">平台公告</h1>

      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                className="w-[300px] pl-9"
                placeholder="搜索公告标题或内容"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
            <Button variant="outline" onClick={() => fetchAnnouncements()}>
              刷新
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader className="pb-0">
          <div className="flex items-center justify-between">
            <span className="font-medium">公告列表</span>
            <span className="text-sm text-gray-500">共 {filteredList.length} 条公告</span>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : filteredList.length === 0 ? (
            <div className="py-8 text-center text-gray-500">暂无公告</div>
          ) : (
            <div className="min-h-[200px]">
              {filteredList.map((item) => (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleViewDetail(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') handleViewDetail(item)
                  }}
                  className={cn(
                    'flex cursor-pointer items-center justify-between gap-4 border-b border-gray-100 p-4 transition-colors last:border-b-0 hover:bg-gray-50',
                    readIds.has(item.id) && 'opacity-70'
                  )}
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.isPinned && (
                        <Badge className="bg-red-100 text-red-700 hover:bg-red-100">
                          <Pin className="mr-1 h-3 w-3" />
                          置顶
                        </Badge>
                      )}
                      <span className="flex min-w-0 items-center gap-2 text-base font-medium text-gray-800">
                        {!readIds.has(item.id) && <span className="h-2 w-2 flex-shrink-0 rounded-full bg-blue-500" />}
                        <span className="truncate">{item.title}</span>
                      </span>
                    </div>
                    <p className="line-clamp-2 text-sm leading-relaxed text-gray-600">
                      {item.content || '暂无内容'}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTime(item.publishTime || item.createdAt)}
                      </span>
                      {readIds.has(item.id) && (
                        <span className="flex items-center gap-1 text-green-500">
                          <Check className="h-3 w-3" />
                          已读
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 flex-shrink-0 text-gray-300" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default UserAnnouncementsPage
