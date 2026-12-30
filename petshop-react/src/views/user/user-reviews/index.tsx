import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { AlertCircle, Eye, Search, Star, Trash2 } from 'lucide-react'
import {
  addReview,
  deleteReview,
  getUserAppointments,
  getUserReviews,
  type Appointment,
  type ReviewRecord,
} from '@/api/user'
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
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { cn } from '@/lib/utils'

type ReviewTab = 'pending' | 'reviewed'

const ratingFilterOptions = [
  { label: '全部评分', value: 'all' },
  { label: '5 星', value: '5' },
  { label: '4 星', value: '4' },
  { label: '3 星', value: '3' },
  { label: '2 星', value: '2' },
  { label: '1 星', value: '1' },
]

const ratingTexts = ['极差', '失望', '一般', '满意', '非常满意']

const statusTextMap: Record<string, string> = {
  pending: '待确认',
  confirmed: '已确认',
  completed: '已完成',
  cancelled: '已取消',
}

const statusColorMap: Record<string, string> = {
  pending: 'text-yellow-600 bg-yellow-50',
  confirmed: 'text-blue-600 bg-blue-50',
  completed: 'text-green-600 bg-green-50',
  cancelled: 'text-gray-600 bg-gray-50',
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const UserReviewsPage = () => {
  const [loading, setLoading] = useState(false)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [reviewList, setReviewList] = useState<ReviewRecord[]>([])

  const [activeTab, setActiveTab] = useState<ReviewTab>('pending')

  const [reviewDialogOpen, setReviewDialogOpen] = useState(false)
  const [currentAppointment, setCurrentAppointment] = useState<Appointment | null>(null)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewSubmitting, setReviewSubmitting] = useState(false)

  const [detailOpen, setDetailOpen] = useState(false)
  const [currentReview, setCurrentReview] = useState<ReviewRecord | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ReviewRecord | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [ratingFilter, setRatingFilter] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [keywordInput, setKeywordInput] = useState('')
  const [keyword, setKeyword] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const fetchAppointments = useCallback(async () => {
    try {
      const res = await getUserAppointments({ page: 0, pageSize: 100 })
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? (res as Appointment[]) : []
      setAppointments(list)
    } catch (error) {
      console.error('获取预约列表失败:', error)
      toast.error('获取预约列表失败，请稍后重试')
      setAppointments([])
    }
  }, [])

  const fetchReviews = useCallback(async () => {
    try {
      const res = await getUserReviews({ page: 0, size: 500 })
      setReviewList(Array.isArray(res?.records) ? res.records : [])
    } catch (error) {
      console.error('获取评价列表失败:', error)
      toast.error('获取评价列表失败，请稍后重试')
      setReviewList([])
    }
  }, [])

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      await Promise.all([fetchAppointments(), fetchReviews()])
    } finally {
      setLoading(false)
    }
  }, [fetchAppointments, fetchReviews])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  const completedAppointments = useMemo(() => {
    const reviewedIds = new Set(
      reviewList.map((item) => item.appointmentId).filter((id): id is number => typeof id === 'number')
    )
    return appointments.filter(
      (item) => item.status === 'completed' && !reviewedIds.has(item.id)
    )
  }, [appointments, reviewList])

  const filteredReviews = useMemo(() => {
    let list = [...reviewList]
    if (ratingFilter !== 'all') {
      list = list.filter((item) => item.rating === Number(ratingFilter))
    }
    if (keyword.trim()) {
      const kw = keyword.trim().toLowerCase()
      list = list.filter(
        (item) =>
          (item.serviceName || '').toLowerCase().includes(kw) ||
          (item.merchantName || '').toLowerCase().includes(kw) ||
          (item.comment || '').toLowerCase().includes(kw)
      )
    }
    if (startDate && endDate) {
      const start = new Date(startDate)
      const end = new Date(endDate)
      end.setHours(23, 59, 59, 999)
      list = list.filter((item) => {
        const reviewDate = new Date(item.createTime)
        return !Number.isNaN(reviewDate.getTime()) && reviewDate >= start && reviewDate <= end
      })
    }
    return list
  }, [reviewList, ratingFilter, keyword, startDate, endDate])

  const paginatedReviews = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredReviews.slice(start, start + pageSize)
  }, [filteredReviews, currentPage, pageSize])

  const openReviewDialog = (row: Appointment) => {
    setCurrentAppointment(row)
    setReviewRating(5)
    setReviewComment('')
    setReviewDialogOpen(true)
  }

  const submitReview = async () => {
    if (!currentAppointment) return
    if (!reviewComment.trim()) {
      toast.warning('请输入评价内容')
      return
    }
    setReviewSubmitting(true)
    try {
      await addReview({
        appointmentId: currentAppointment.id,
        merchantId: currentAppointment.merchantId,
        serviceId: currentAppointment.serviceId,
        rating: reviewRating,
        comment: reviewComment.trim(),
      })
      toast.success('评价提交成功')
      setReviewDialogOpen(false)
      await fetchReviews()
    } catch (error) {
      console.error('评价提交失败:', error)
      toast.error('评价提交失败，请稍后重试')
    } finally {
      setReviewSubmitting(false)
    }
  }

  const handleSearch = () => {
    setKeyword(keywordInput)
    setCurrentPage(1)
  }

  const handleReset = () => {
    setRatingFilter('all')
    setStartDate('')
    setEndDate('')
    setKeywordInput('')
    setKeyword('')
    setCurrentPage(1)
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteReview(deleteTarget.id)
      toast.success('评价已删除')
      setDeleteTarget(null)
      await fetchReviews()
    } catch (error) {
      console.error('删除评价失败:', error)
      toast.error('删除评价失败，请稍后重试')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="user-reviews p-5">
      <Card>
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-bold">我的评价</CardTitle>
            <Button variant="outline" size="sm" onClick={() => loadAll()}>
              刷新
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="mb-5 flex border-b border-gray-200">
            {(
              [
                { key: 'pending', label: `待评价 (${completedAppointments.length})` },
                { key: 'reviewed', label: `已评价 (${reviewList.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'relative px-6 py-3 text-sm font-medium transition-colors',
                  activeTab === tab.key
                    ? 'border-b-2 border-primary text-primary'
                    : 'text-gray-500 hover:text-gray-700'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'pending' ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="w-[100px] px-3 py-3 text-center text-sm font-medium text-gray-600">预约编号</th>
                    <th className="min-w-[150px] px-3 py-3 text-left text-sm font-medium text-gray-600">服务名称</th>
                    <th className="min-w-[120px] px-3 py-3 text-left text-sm font-medium text-gray-600">商家名称</th>
                    <th className="w-[160px] px-3 py-3 text-center text-sm font-medium text-gray-600">预约时间</th>
                    <th className="w-[100px] px-3 py-3 text-center text-sm font-medium text-gray-600">状态</th>
                    <th className="w-[100px] px-3 py-3 text-center text-sm font-medium text-gray-600">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-12 text-center text-gray-500">
                        <div className="flex items-center justify-center gap-2">
                          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                          加载中...
                        </div>
                      </td>
                    </tr>
                  ) : completedAppointments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-3 py-12 text-center text-gray-500">
                        <div className="flex flex-col items-center gap-2">
                          <AlertCircle className="h-12 w-12 text-gray-300" />
                          <span>暂无待评价订单</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    completedAppointments.map((row) => (
                      <tr key={row.id} className="border-b border-gray-100 transition-colors hover:bg-gray-50">
                        <td className="px-3 py-3 text-center text-sm">{row.id}</td>
                        <td className="px-3 py-3 text-sm">{row.serviceName}</td>
                        <td className="px-3 py-3 text-sm">{row.merchantName}</td>
                        <td className="px-3 py-3 text-center text-sm text-gray-600">
                          {formatDate(row.appointmentTime)}
                        </td>
                        <td className="px-3 py-3 text-center">
                          <span
                            className={cn(
                              'rounded-full px-2 py-1 text-xs font-medium',
                              statusColorMap[row.status] || 'bg-gray-50 text-gray-600'
                            )}
                          >
                            {statusTextMap[row.status] || row.status}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-center">
                          <Button size="sm" onClick={() => openReviewDialog(row)}>
                            <Star className="mr-1 h-4 w-4" />
                            评价
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <>
              <div className="mb-5 flex flex-wrap items-end gap-4 border-b border-gray-200 pb-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">关键词</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <Input
                      className="w-[200px] pl-9"
                      placeholder="搜索服务/商家/评价"
                      value={keywordInput}
                      onChange={(e) => setKeywordInput(e.target.value)}
                      onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">评分</label>
                  <Select value={ratingFilter} onValueChange={(value) => { setRatingFilter(value); setCurrentPage(1) }}>
                    <SelectTrigger className="w-[120px]">
                      <SelectValue placeholder="全部评分" />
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
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">开始日期</label>
                  <Input
                    className="w-[150px]"
                    type="date"
                    value={startDate}
                    onChange={(e) => { setStartDate(e.target.value); setCurrentPage(1) }}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">结束日期</label>
                  <Input
                    className="w-[150px]"
                    type="date"
                    value={endDate}
                    onChange={(e) => { setEndDate(e.target.value); setCurrentPage(1) }}
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSearch}>搜索</Button>
                  <Button variant="outline" onClick={handleReset}>
                    重置
                  </Button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className="min-w-[150px] px-3 py-3 text-left text-sm font-medium text-gray-600">服务名称</th>
                      <th className="min-w-[120px] px-3 py-3 text-left text-sm font-medium text-gray-600">商家名称</th>
                      <th className="w-[150px] px-3 py-3 text-center text-sm font-medium text-gray-600">评分</th>
                      <th className="min-w-[200px] px-3 py-3 text-left text-sm font-medium text-gray-600">评价内容</th>
                      <th className="w-[160px] px-3 py-3 text-center text-sm font-medium text-gray-600">评价时间</th>
                      <th className="w-[160px] px-3 py-3 text-center text-sm font-medium text-gray-600">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="px-3 py-12 text-center text-gray-500">
                          <div className="flex items-center justify-center gap-2">
                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                            加载中...
                          </div>
                        </td>
                      </tr>
                    ) : paginatedReviews.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-3 py-12 text-center text-gray-500">
                          <div className="flex flex-col items-center gap-2">
                            <AlertCircle className="h-12 w-12 text-gray-300" />
                            <span>暂无已评价记录</span>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginatedReviews.map((row) => (
                        <tr key={row.id} className="border-b border-gray-100 transition-colors hover:bg-gray-50">
                          <td className="px-3 py-3 text-sm">{row.serviceName || '-'}</td>
                          <td className="px-3 py-3 text-sm">{row.merchantName || '-'}</td>
                          <td className="px-3 py-3 text-center">
                            <div className="flex justify-center gap-0.5">
                              {Array.from({ length: 5 }, (_, i) => (
                                <Star
                                  key={i}
                                  className={cn(
                                    'h-4 w-4',
                                    i < row.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                                  )}
                                />
                              ))}
                            </div>
                          </td>
                          <td className="px-3 py-3 text-sm">
                            <div className="line-clamp-2">{row.comment || '暂无评价内容'}</div>
                          </td>
                          <td className="px-3 py-3 text-center text-sm text-gray-600">
                            {formatDate(row.createTime)}
                          </td>
                          <td className="px-3 py-3 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <Button variant="outline" size="sm" onClick={() => { setCurrentReview(row); setDetailOpen(true) }}>
                                <Eye className="mr-1 h-4 w-4" />
                                详情
                              </Button>
                              <Button variant="destructive" size="sm" onClick={() => setDeleteTarget(row)}>
                                <Trash2 className="mr-1 h-4 w-4" />
                                删除
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {filteredReviews.length > 0 && (
                <div className="border-t pt-4">
                  <DataPagination
                    currentPage={currentPage}
                    pageSize={pageSize}
                    total={filteredReviews.length}
                    onPageChange={setCurrentPage}
                    onSizeChange={(size) => { setPageSize(size); setCurrentPage(1) }}
                  />
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader>
            <DialogTitle>评价服务</DialogTitle>
          </DialogHeader>
          {currentAppointment && (
            <div className="flex flex-col gap-3 py-4">
              <div className="flex items-start">
                <span className="w-20 flex-shrink-0 text-sm text-gray-500">服务名称：</span>
                <span className="text-sm text-gray-800">{currentAppointment.serviceName}</span>
              </div>
              <div className="flex items-start">
                <span className="w-20 flex-shrink-0 text-sm text-gray-500">商家名称：</span>
                <span className="text-sm text-gray-800">{currentAppointment.merchantName}</span>
              </div>
              <div className="flex items-start">
                <span className="w-20 flex-shrink-0 text-sm text-gray-500">预约时间：</span>
                <span className="text-sm text-gray-800">{formatDate(currentAppointment.appointmentTime)}</span>
              </div>
              <hr className="border-gray-200" />
              <div className="flex items-center gap-3">
                <Label>
                  评分 <span className="text-red-500">*</span>
                </Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button
                      key={i}
                      className="p-0.5"
                      type="button"
                      onClick={() => setReviewRating(i)}
                    >
                      <Star
                        className={cn(
                          'h-6 w-6 transition-colors',
                          i <= reviewRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                        )}
                      />
                    </button>
                  ))}
                </div>
                <span className="text-sm text-gray-500">{ratingTexts[reviewRating - 1] || ''}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>
                  评价内容 <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  className="resize-none"
                  placeholder="请输入您的评价..."
                  maxLength={500}
                  rows={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                />
                <span className="text-right text-xs text-gray-400">{reviewComment.length}/500</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewDialogOpen(false)}>
              取消
            </Button>
            <Button loading={reviewSubmitting} onClick={submitReview}>
              提交评价
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader>
            <DialogTitle>评价详情</DialogTitle>
          </DialogHeader>
          {currentReview && (
            <div className="flex flex-col gap-4 py-4">
              <div className="flex items-start">
                <span className="w-20 flex-shrink-0 text-sm text-gray-400">服务名称：</span>
                <span className="text-sm text-gray-800">{currentReview.serviceName || '-'}</span>
              </div>
              <div className="flex items-start">
                <span className="w-20 flex-shrink-0 text-sm text-gray-400">商家名称：</span>
                <span className="text-sm text-gray-800">{currentReview.merchantName || '-'}</span>
              </div>
              <div className="flex items-start">
                <span className="w-20 flex-shrink-0 text-sm text-gray-400">评分：</span>
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        'h-4 w-4',
                        i < currentReview.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                      )}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-start">
                <span className="w-20 flex-shrink-0 text-sm text-gray-400">评价内容：</span>
                <div className="flex-1 rounded bg-gray-50 p-3 text-sm text-gray-800">
                  {currentReview.comment || '暂无评价内容'}
                </div>
              </div>
              <div className="flex items-start">
                <span className="w-20 flex-shrink-0 text-sm text-gray-400">评价时间：</span>
                <span className="text-sm text-gray-800">{formatDate(currentReview.createTime)}</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader>
            <DialogTitle>删除评价</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">确定要删除该评价吗？删除后无法恢复。</p>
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

export default UserReviewsPage
