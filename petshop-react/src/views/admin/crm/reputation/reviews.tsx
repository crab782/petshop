import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, MessageSquare, Star } from 'lucide-react'
import { getReviews, replyReview } from '@/api/admin/crm'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const ratingOptions = [
  { label: '5 星', value: '5' },
  { label: '4 星', value: '4' },
  { label: '3 星', value: '3' },
  { label: '2 星', value: '2' },
  { label: '1 星', value: '1' },
]

const statusOptions = [
  { label: '待回复', value: 'pending' },
  { label: '已回复', value: 'replied' },
  { label: '已隐藏', value: 'hidden' },
]

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    pending: { variant: 'destructive', label: '待回复' },
    replied: { variant: 'default', label: '已回复' },
    hidden: { variant: 'secondary', label: '已隐藏' },
  }
  return map[status] || { variant: 'secondary', label: status }
}

const renderStars = (rating: number) => {
  const value = Math.round(Number(rating) || 0)
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${star <= value ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`}
        />
      ))}
    </div>
  )
}

export default function ReviewsPage() {
  const [loading, setLoading] = useState(false)
  const [reviews, setReviews] = useState<any[]>([])
  const [searchForm, setSearchForm] = useState({ keyword: '', rating: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const [replyDialogVisible, setReplyDialogVisible] = useState(false)
  const [currentReview, setCurrentReview] = useState<any>(null)
  const [replyContent, setReplyContent] = useState('')

  const loadReviews = useCallback(async () => {
    setLoading(true)
    try {
      const response: any = await getReviews({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        rating: searchForm.rating ? Number(searchForm.rating) : undefined,
        status: searchForm.status || undefined,
      })
      setReviews(Array.isArray(response) ? response : response?.data ?? [])
      setTotal(Array.isArray(response) ? response.length : response?.total ?? 0)
    } catch (error) {
      toast.error('加载评价列表失败')
      console.error('Error loading reviews:', error)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm, tick])

  useEffect(() => {
    loadReviews()
  }, [loadReviews])

  const handleSearch = () => {
    setPage(1)
    if (page === 1) setTick((t) => t + 1)
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', rating: '', status: '' })
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleOpenReply = (review: any) => {
    setCurrentReview(review)
    setReplyContent(review.reply || '')
    setReplyDialogVisible(true)
  }

  const handleReply = async () => {
    if (!currentReview) return
    if (!replyContent.trim()) {
      toast.warning('请输入回复内容')
      return
    }
    try {
      await replyReview(currentReview.id, replyContent.trim())
      toast.success('回复成功')
      setReplyDialogVisible(false)
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('回复失败')
      console.error('Error replying review:', error)
    }
  }

  return (
    <div className="review-management space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>口碑管理</span>
        <span>/</span>
        <span className="text-foreground">评价管理</span>
      </nav>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>关键词</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchForm.keyword}
                  onChange={(e) => setSearchForm({ ...searchForm, keyword: e.target.value })}
                  onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="用户名/评价内容"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>评分</Label>
              <Select
                value={searchForm.rating || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, rating: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {ratingOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select
                value={searchForm.status || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, status: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={handleSearch}>
                <Search className="mr-2 h-4 w-4" /> 搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="mr-2 h-4 w-4" /> 重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">评价 ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">用户</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">评分</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">评价内容</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">回复内容</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">评价时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : reviews.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  reviews.map((review) => (
                    <tr key={review.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{review.id}</td>
                      <td className="px-4 py-3 text-sm">{review.userName}</td>
                      <td className="px-4 py-3 text-sm">
                        <Badge variant="outline">{review.type === 'service' ? '服务' : '商品'}</Badge>
                      </td>
                      <td className="px-4 py-3">{renderStars(review.rating)}</td>
                      <td className="max-w-[220px] px-4 py-3 text-sm">{review.content}</td>
                      <td className="max-w-[200px] px-4 py-3 text-sm">{review.reply || '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusBadge(review.status).variant}>{getStatusBadge(review.status).label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{review.createTime}</td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="outline" onClick={() => handleOpenReply(review)}>
                          <MessageSquare className="mr-1 h-4 w-4" /> {review.reply ? '修改回复' : '回复'}
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              onSizeChange={(size) => {
                setPageSize(size)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Dialog open={replyDialogVisible} onOpenChange={setReplyDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>回复评价</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="rounded-md bg-muted/50 p-3">
              <div className="mb-1 text-sm font-medium">{currentReview?.userName}</div>
              <div className="text-sm text-muted-foreground">{currentReview?.content}</div>
            </div>
            <div className="space-y-2">
              <Label>回复内容</Label>
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                className="min-h-[120px] w-full rounded-md border p-2"
                placeholder="请输入回复内容"
              ></textarea>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReplyDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleReply}>提交回复</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
