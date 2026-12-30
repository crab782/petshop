import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Edit, Star, Trash2 } from 'lucide-react'
import { deleteReview, getUserReviews, updateReview, type ReviewRecord } from '@/api/user'
import { DataPagination } from '@/components/business/DataPagination'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { Label } from '@/components/ui/Label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import { Textarea } from '@/components/ui/Textarea'
import { cn } from '@/lib/utils'

const ratingFilterOptions = [
  { label: '全部评分', value: 'all' },
  { label: '5 星', value: '5' },
  { label: '4 星', value: '4' },
  { label: '3 星', value: '3' },
  { label: '2 星', value: '2' },
  { label: '1 星', value: '1' },
]

const ratingTexts = ['极差', '失望', '一般', '满意', '惊喜']

const formatDate = (value?: string) => {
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

const MyReviewsPage = () => {
  const [loading, setLoading] = useState(false)
  const [reviews, setReviews] = useState<ReviewRecord[]>([])
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [ratingFilter, setRatingFilter] = useState('all')

  const [editOpen, setEditOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<ReviewRecord | null>(null)
  const [editRating, setEditRating] = useState(5)
  const [editComment, setEditComment] = useState('')
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState<ReviewRecord | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchReviews = useCallback(
    async (page = currentPage, size = pageSize, rating = ratingFilter) => {
      setLoading(true)
      try {
        const res = await getUserReviews({
          page: page - 1,
          size,
          rating: rating === 'all' ? undefined : Number(rating),
        })
        const records = Array.isArray(res?.records) ? res.records : []
        setReviews(records)
        setTotal(typeof res?.total === 'number' ? res.total : records.length)
      } catch (error) {
        console.error('获取评价列表失败:', error)
        toast.error('获取评价列表失败')
        setReviews([])
        setTotal(0)
      } finally {
        setLoading(false)
      }
    },
    [currentPage, pageSize, ratingFilter]
  )

  useEffect(() => {
    void fetchReviews(currentPage, pageSize, ratingFilter)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, pageSize, ratingFilter])

  const handleFilterChange = (value: string) => {
    setRatingFilter(value)
    setCurrentPage(1)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleSizeChange = (size: number) => {
    setPageSize(size)
    setCurrentPage(1)
  }

  const openEditDialog = (row: ReviewRecord) => {
    setEditTarget(row)
    setEditRating(row.rating || 5)
    setEditComment(row.comment || '')
    setEditOpen(true)
  }

  const handleEditSubmit = async () => {
    if (!editTarget) return
    if (!editComment.trim()) {
      toast.warning('请输入评价内容')
      return
    }
    setSaving(true)
    try {
      await updateReview(editTarget.id, { rating: editRating, comment: editComment.trim() })
      toast.success('修改成功')
      setEditOpen(false)
      await fetchReviews(currentPage, pageSize, ratingFilter)
    } catch (error) {
      console.error('修改评价失败:', error)
      toast.error('修改失败')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteReview(deleteTarget.id)
      toast.success('删除成功')
      setDeleteTarget(null)
      const nextPage = reviews.length === 1 && currentPage > 1 ? currentPage - 1 : currentPage
      if (nextPage !== currentPage) {
        setCurrentPage(nextPage)
      } else {
        await fetchReviews()
      }
    } catch (error) {
      console.error('删除评价失败:', error)
      toast.error('删除失败')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <Card>
          <CardHeader>
            <CardTitle>我的评价</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="w-full sm:w-52">
                <Select value={ratingFilter} onValueChange={handleFilterChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="评分筛选" />
                  </SelectTrigger>
                  <SelectContent>
                    {ratingFilterOptions.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button variant="outline" onClick={() => fetchReviews(currentPage, pageSize, ratingFilter)}>
                刷新
              </Button>
            </div>

            {loading ? (
              <div className="flex justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
              </div>
            ) : reviews.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20">
                <p className="text-gray-500">暂无评价记录</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-24 text-center">评价编号</TableHead>
                      <TableHead>服务名称</TableHead>
                      <TableHead>商家名称</TableHead>
                      <TableHead className="w-36 text-center">评分</TableHead>
                      <TableHead>评价内容</TableHead>
                      <TableHead className="w-44 text-center">评价时间</TableHead>
                      <TableHead className="w-36 text-center">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reviews.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className="text-center">{row.id}</TableCell>
                        <TableCell>{row.serviceName || '-'}</TableCell>
                        <TableCell>{row.merchantName || '-'}</TableCell>
                        <TableCell className="text-center">
                          <span className="inline-flex items-center gap-1 text-yellow-500">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            {row.rating}
                          </span>
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <span className="line-clamp-2 text-gray-600" title={row.comment}>
                            {row.comment || '暂无评价内容'}
                          </span>
                        </TableCell>
                        <TableCell className="text-center text-sm text-gray-500">
                          {formatDate(row.createTime)}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex justify-center gap-2">
                            <Button variant="outline" size="sm" onClick={() => openEditDialog(row)}>
                              <Edit className="mr-1 h-4 w-4" />
                              编辑
                            </Button>
                            <Button variant="destructive" size="sm" onClick={() => setDeleteTarget(row)}>
                              <Trash2 className="mr-1 h-4 w-4" />
                              删除
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {total > 0 && !loading && (
              <div className="border-t pt-4">
                <DataPagination
                  currentPage={currentPage}
                  pageSize={pageSize}
                  total={total}
                  pageSizes={[5, 10, 20, 50]}
                  onPageChange={handlePageChange}
                  onSizeChange={handleSizeChange}
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>编辑评价</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>评分</Label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setEditRating(star)}
                    className={cn(
                      'text-3xl focus:outline-none',
                      star <= editRating ? 'text-yellow-500' : 'text-gray-300'
                    )}
                  >
                    {star <= editRating ? '★' : '☆'}
                  </button>
                ))}
              </div>
              <div className="text-sm text-gray-500">{ratingTexts[editRating - 1] || ''}</div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-review-comment">评价内容</Label>
              <Textarea
                id="edit-review-comment"
                className="min-h-24"
                placeholder="请输入评价内容"
                maxLength={500}
                value={editComment}
                onChange={(e) => setEditComment(e.target.value)}
              />
              <div className="text-right text-sm text-gray-500">{editComment.length}/500</div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              取消
            </Button>
            <Button loading={saving} onClick={handleEditSubmit}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader>
            <DialogTitle>删除评价</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">确定要删除这条评价吗？删除后无法恢复。</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              取消
            </Button>
            <Button variant="destructive" loading={deleting} onClick={handleDeleteConfirm}>
              确定删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default MyReviewsPage
