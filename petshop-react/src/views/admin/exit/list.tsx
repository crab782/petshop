import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Loader2, Snowflake, Sun } from 'lucide-react'
import {
  freezeMerchant,
  getExitById,
  getExitList,
  reviewExit,
  unfreezeMerchant,
  type MerchantExit,
  type MerchantExitListResponse,
} from '@/api/merchant-exit'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Textarea } from '@/components/ui/Textarea'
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'
import styles from './review.module.css'

interface QueryParams {
  reviewStatus: string
  exitType: string
  status: string
  keyword: string
  startDate: string
  endDate: string
}

interface PaginationState {
  currentPage: number
  pageSize: number
  total: number
}

const initialQuery: QueryParams = {
  reviewStatus: '',
  exitType: '',
  status: '',
  keyword: '',
  startDate: '',
  endDate: '',
}
const initialPagination: PaginationState = { currentPage: 1, pageSize: 10, total: 0 }

const reviewStatusOptions = [
  { label: '全部', value: 'all' },
  { label: '待审核', value: 'pending' },
  { label: '申请中', value: 'applying' },
  { label: '审核中', value: 'reviewing' },
  { label: '已批准', value: 'approved' },
  { label: '已驳回', value: 'rejected' },
  { label: '已完成', value: 'completed' },
]

const exitTypeOptions = [
  { label: '全部', value: 'all' },
  { label: '主动退出', value: 'voluntary' },
  { label: '强制清退', value: 'forced' },
]

const statusOptions = [
  { label: '全部', value: 'all' },
  { label: '正常', value: 'active' },
  { label: '已冻结', value: 'frozen' },
  { label: '结算中', value: 'settling' },
  { label: '已注销', value: 'cancelled' },
]

const reviewStatusBadgeClass: Record<string, string> = {
  pending: 'bg-gray-100 text-gray-700 hover:bg-gray-100',
  applying: 'bg-gray-100 text-gray-700 hover:bg-gray-100',
  reviewing: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100',
  approved: 'bg-green-100 text-green-700 hover:bg-green-100',
  rejected: 'bg-red-100 text-red-700 hover:bg-red-100',
  settling: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100',
  completed: 'bg-green-100 text-green-700 hover:bg-green-100',
}

const statusBadgeClass: Record<string, string> = {
  active: 'bg-green-100 text-green-700 hover:bg-green-100',
  frozen: 'bg-red-100 text-red-700 hover:bg-red-100',
  settling: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100',
  cancelled: 'bg-gray-100 text-gray-700 hover:bg-gray-100',
}

const getReviewStatusClass = (status: string) =>
  reviewStatusBadgeClass[status] || 'bg-gray-100 text-gray-700 hover:bg-gray-100'

const getStatusClass = (status: string) =>
  statusBadgeClass[status] || 'bg-gray-100 text-gray-700 hover:bg-gray-100'

const getReviewStatusLabel = (row: MerchantExit) =>
  row.reviewStatusLabel ||
  ({ pending: '待审核', applying: '申请中', reviewing: '审核中', approved: '已通过', rejected: '已驳回', settling: '结算中', completed: '已完成' }[
    row.reviewStatus
  ] ?? row.reviewStatus)

const getStatusLabel = (row: MerchantExit) =>
  row.statusLabel ||
  ({ active: '正常', frozen: '已冻结', settling: '结算中', cancelled: '已注销' }[row.status] ??
    row.status ??
    '-')

const getExitTypeLabel = (row: MerchantExit) =>
  row.exitTypeLabel || (row.exitType === 'voluntary' ? '主动退出' : '强制清退')

const isReviewable = (status?: string) =>
  !status || status === 'pending' || status === 'applying' || status === 'reviewing'

/** 对应 Vue views/admin/exit/list.vue：平台端退出管理列表 */
const ExitListPage = () => {
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [freezing, setFreezing] = useState(false)
  const [exitList, setExitList] = useState<MerchantExit[]>([])
  const [queryParams, setQueryParams] = useState<QueryParams>(initialQuery)
  const [pagination, setPagination] = useState<PaginationState>(initialPagination)
  const [detailDialogVisible, setDetailDialogVisible] = useState(false)
  const [reviewDialogVisible, setReviewDialogVisible] = useState(false)
  const [freezeDialogVisible, setFreezeDialogVisible] = useState(false)
  const [currentExit, setCurrentExit] = useState<MerchantExit | null>(null)
  const [freezeForm, setFreezeForm] = useState<{ merchantId: number; freezeReason: string }>({
    merchantId: 0,
    freezeReason: '',
  })
  const [reviewForm, setReviewForm] = useState<{
    id: number
    reviewResult: 'approved' | 'rejected'
    reviewComment: string
  }>({ id: 0, reviewResult: 'approved', reviewComment: '' })

  const loadExitList = async (query = queryParams, paging = pagination) => {
    setLoading(true)
    try {
      const res: MerchantExitListResponse | undefined = await getExitList({
        page: paging.currentPage,
        pageSize: paging.pageSize,
        keyword: query.keyword,
        reviewStatus: query.reviewStatus,
        exitType: query.exitType,
        status: query.status,
        startDate: query.startDate,
        endDate: query.endDate,
      })
      setExitList(res?.records || [])
      setPagination((prev) => ({ ...prev, total: res?.total || 0 }))
    } catch {
      toast.error('加载退出列表失败')
    } finally {
      setLoading(false)
    }
  }
  const loadExitListRef = useRef(loadExitList)
  loadExitListRef.current = loadExitList

  useEffect(() => {
    void loadExitListRef.current()
  }, [])

  const handleQueryWith = (nextQuery: QueryParams) => {
    const nextPagination = { ...pagination, currentPage: 1 }
    setPagination(nextPagination)
    void loadExitListRef.current(nextQuery, nextPagination)
  }

  const handleQuery = () => {
    handleQueryWith(queryParams)
  }

  const handleQueryKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') handleQuery()
  }

  const handleReset = () => {
    const nextPagination = { ...pagination, currentPage: 1 }
    setQueryParams(initialQuery)
    setPagination(nextPagination)
    void loadExitListRef.current(initialQuery, nextPagination)
  }

  const handleSizeChange = (size: number) => {
    const nextPagination = { ...pagination, pageSize: size }
    setPagination(nextPagination)
    void loadExitListRef.current(queryParams, nextPagination)
  }

  const handleCurrentChange = (page: number) => {
    const nextPagination = { ...pagination, currentPage: page }
    setPagination(nextPagination)
    void loadExitListRef.current(queryParams, nextPagination)
  }

  const handleView = async (row: MerchantExit) => {
    setCurrentExit(row)
    setDetailDialogVisible(true)
    try {
      const detail = await getExitById(row.id)
      if (detail) setCurrentExit(detail)
    } catch {
      // 详情请求失败时保留列表行数据
    }
  }

  const handleUnfreeze = async (row: MerchantExit) => {
    try {
      await unfreezeMerchant(row.merchantId)
      toast.success('解冻成功')
      void loadExitListRef.current()
    } catch {
      toast.error('解冻失败')
    }
  }

  const handleFreeze = (row: MerchantExit) => {
    setFreezeForm({ merchantId: row.merchantId, freezeReason: '' })
    setFreezeDialogVisible(true)
  }

  const submitFreeze = async () => {
    if (!freezeForm.freezeReason.trim()) {
      toast.warning('请填写冻结原因')
      return
    }
    setFreezing(true)
    try {
      await freezeMerchant({
        merchantId: freezeForm.merchantId,
        freezeReason: freezeForm.freezeReason.trim(),
      })
      toast.success('冻结成功')
      setFreezeDialogVisible(false)
      void loadExitListRef.current()
    } catch {
      toast.error('冻结失败')
    } finally {
      setFreezing(false)
    }
  }

  const handleReview = (row: MerchantExit, result: 'approved' | 'rejected') => {
    setReviewForm({ id: row.id, reviewResult: result, reviewComment: '' })
    setReviewDialogVisible(true)
  }

  const submitReview = async () => {
    if (!reviewForm.reviewComment.trim()) {
      toast.warning('请填写审核意见')
      return
    }
    setSubmitting(true)
    try {
      await reviewExit(reviewForm.id, {
        id: reviewForm.id,
        reviewResult: reviewForm.reviewResult,
        reviewComment: reviewForm.reviewComment.trim(),
      })
      toast.success('审核成功')
      setReviewDialogVisible(false)
      void loadExitListRef.current()
    } catch {
      toast.error('审核失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.container}>
      <Card>
        <CardHeader className="border-b px-5 py-4">
          <div className={styles.cardHeader}>
            <span className="text-base font-semibold">退出管理列表</span>
          </div>
        </CardHeader>
        <CardContent className="p-5">
          <div className={styles.filterForm}>
            <div className={styles.filterItem}>
              <label className={styles.filterLabel}>审核状态</label>
              <Select
                value={queryParams.reviewStatus || 'all'}
                onValueChange={(value) => {
                  const next = { ...queryParams, reviewStatus: value === 'all' ? '' : value }
                  setQueryParams(next)
                  handleQueryWith(next)
                }}
              >
                <SelectTrigger className={styles.filterControl} aria-label="审核状态">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  {reviewStatusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className={styles.filterItem}>
              <label className={styles.filterLabel}>退出类型</label>
              <Select
                value={queryParams.exitType || 'all'}
                onValueChange={(value) => {
                  const next = { ...queryParams, exitType: value === 'all' ? '' : value }
                  setQueryParams(next)
                  handleQueryWith(next)
                }}
              >
                <SelectTrigger className={styles.filterControl} aria-label="退出类型">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  {exitTypeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className={styles.filterItem}>
              <label className={styles.filterLabel}>退出状态</label>
              <Select
                value={queryParams.status || 'all'}
                onValueChange={(value) => {
                  const next = { ...queryParams, status: value === 'all' ? '' : value }
                  setQueryParams(next)
                  handleQueryWith(next)
                }}
              >
                <SelectTrigger className={styles.filterControl} aria-label="退出状态">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className={styles.filterItem}>
              <label className={styles.filterLabel}>关键字</label>
              <Input
                aria-label="关键字"
                className={styles.filterControl}
                placeholder="搜索退出原因"
                value={queryParams.keyword}
                onChange={(event) =>
                  setQueryParams((prev) => ({ ...prev, keyword: event.target.value }))
                }
                onKeyDown={handleQueryKeyDown}
                onBlur={handleQuery}
              />
            </div>

            <div className={styles.filterItem}>
              <label className={styles.filterLabel}>开始日期</label>
              <Input
                aria-label="开始日期"
                type="date"
                className={styles.filterControl}
                value={queryParams.startDate}
                onChange={(event) =>
                  setQueryParams((prev) => ({ ...prev, startDate: event.target.value }))
                }
              />
            </div>

            <div className={styles.filterItem}>
              <label className={styles.filterLabel}>结束日期</label>
              <Input
                aria-label="结束日期"
                type="date"
                className={styles.filterControl}
                value={queryParams.endDate}
                onChange={(event) =>
                  setQueryParams((prev) => ({ ...prev, endDate: event.target.value }))
                }
              />
            </div>

            <div className="flex items-center gap-2">
              <Button type="button" onClick={handleQuery}>
                <Search className="h-4 w-4 mr-1" />
                查询
              </Button>
              <Button type="button" variant="outline" onClick={handleReset}>
                <RefreshCw className="h-4 w-4 mr-1" />
                重置
              </Button>
            </div>
          </div>

          <div className="relative">
            {loading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/70">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">ID</TableHead>
                  <TableHead className="w-[90px]">商户ID</TableHead>
                  <TableHead className="w-[140px]">商户名称</TableHead>
                  <TableHead className="w-[110px]">退出类型</TableHead>
                  <TableHead>退出原因</TableHead>
                  <TableHead className="w-[100px]">审核状态</TableHead>
                  <TableHead className="w-[100px]">退出状态</TableHead>
                  <TableHead className="w-[110px]">结算金额</TableHead>
                  <TableHead className="w-[170px]">申请时间</TableHead>
                  <TableHead className="w-[260px] text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {exitList.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>{row.merchantId}</TableCell>
                    <TableCell>{row.merchantName || '-'}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          row.exitType === 'voluntary'
                            ? 'bg-blue-100 text-blue-700 hover:bg-blue-100'
                            : 'bg-red-100 text-red-700 hover:bg-red-100'
                        }
                      >
                        {getExitTypeLabel(row)}
                      </Badge>
                    </TableCell>
                    <TableCell>{row.exitReason}</TableCell>
                    <TableCell>
                      <Badge className={getReviewStatusClass(row.reviewStatus)}>
                        {getReviewStatusLabel(row)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusClass(row.status)}>{getStatusLabel(row)}</Badge>
                    </TableCell>
                    <TableCell>
                      {row.settlementAmount != null ? `¥${row.settlementAmount}` : '-'}
                    </TableCell>
                    <TableCell>{row.applyTime || '-'}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-wrap justify-end gap-2">
                        <Button type="button" variant="link" size="sm" onClick={() => handleView(row)}>
                          查看
                        </Button>
                        {row.status === 'frozen' && (
                          <Button
                            type="button"
                            variant="link"
                            size="sm"
                            className="text-green-600"
                            onClick={() => handleUnfreeze(row)}
                          >
                            <Sun className="h-3.5 w-3.5 mr-1" />
                            解冻
                          </Button>
                        )}
                        {row.status === 'active' && (
                          <Button
                            type="button"
                            variant="link"
                            size="sm"
                            className="text-orange-600"
                            onClick={() => handleFreeze(row)}
                          >
                            <Snowflake className="h-3.5 w-3.5 mr-1" />
                            冻结
                          </Button>
                        )}
                        {isReviewable(row.reviewStatus) && (
                          <>
                            <Button
                              type="button"
                              variant="link"
                              size="sm"
                              className="text-green-600"
                              onClick={() => handleReview(row, 'approved')}
                            >
                              通过
                            </Button>
                            <Button
                              type="button"
                              variant="link"
                              size="sm"
                              className="text-red-600"
                              onClick={() => handleReview(row, 'rejected')}
                            >
                              驳回
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {exitList.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                      暂无数据
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <DataPagination
            className={styles.pagination}
            currentPage={pagination.currentPage}
            pageSize={pagination.pageSize}
            total={pagination.total}
            showSizeChanger
            showTotal
            showJumper
            onPageChange={handleCurrentChange}
            onSizeChange={handleSizeChange}
          />
        </CardContent>
      </Card>

      <Dialog open={detailDialogVisible} onOpenChange={setDetailDialogVisible}>
        <DialogContent className="max-w-[800px]">
          <DialogHeader>
            <DialogTitle>退出申请详情</DialogTitle>
            <DialogDescription className="sr-only">查看商户退出申请信息</DialogDescription>
          </DialogHeader>
          {currentExit && (
            <div className={styles.detailGrid}>
              {[
                { label: '退出申请编号', value: currentExit.id },
                { label: '商户ID', value: currentExit.merchantId },
                { label: '商户名称', value: currentExit.merchantName || '-' },
                { label: '退出类型', value: getExitTypeLabel(currentExit) },
                { label: '退出原因', value: currentExit.exitReason },
                { label: '退出说明', value: currentExit.exitDescription || '-', span: true },
                {
                  label: '结算金额',
                  value:
                    currentExit.settlementAmount != null ? `¥${currentExit.settlementAmount}` : '-',
                },
                {
                  label: '待退款金额',
                  value:
                    currentExit.pendingRefundAmount != null
                      ? `¥${currentExit.pendingRefundAmount}`
                      : '-',
                },
                { label: '待处理订单数', value: currentExit.pendingOrderCount ?? '-' },
                { label: '申请时间', value: currentExit.applyTime || '-' },
                { label: '审核状态', value: getReviewStatusLabel(currentExit) },
                { label: '退出状态', value: getStatusLabel(currentExit) },
                { label: '审核人', value: currentExit.reviewerName || currentExit.reviewedBy || '-' },
                { label: '审核时间', value: currentExit.reviewedAt || '-' },
                { label: '审核意见', value: currentExit.reviewComment || '-', span: true },
                { label: '冻结原因', value: currentExit.freezeReason || '-', span: true },
                {
                  label: '资质已注销',
                  value: currentExit.qualificationsCancelled ? '是' : '否',
                },
                { label: '账户已关闭', value: currentExit.accountClosed ? '是' : '否' },
                { label: '关闭时间', value: currentExit.closedAt || '-' },
                { label: '关闭原因', value: currentExit.closureReason || '-', span: true },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`${styles.detailCell} ${item.span ? styles.detailSpan : ''}`}
                >
                  <div className={styles.detailLabel}>{item.label}</div>
                  <div className={styles.detailValue}>{item.value}</div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={reviewDialogVisible} onOpenChange={setReviewDialogVisible}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {reviewForm.reviewResult === 'approved' ? '通过审核' : '驳回申请'}
            </DialogTitle>
            <DialogDescription className="sr-only">填写审核结果和审核意见</DialogDescription>
          </DialogHeader>
          <div className={styles.dialogForm}>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>审核结果</label>
              <div className={styles.formContent}>
                <label className="mr-4 inline-flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="reviewResult"
                    value="approved"
                    checked={reviewForm.reviewResult === 'approved'}
                    onChange={() =>
                      setReviewForm((prev) => ({ ...prev, reviewResult: 'approved' }))
                    }
                  />
                  通过
                </label>
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="reviewResult"
                    value="rejected"
                    checked={reviewForm.reviewResult === 'rejected'}
                    onChange={() =>
                      setReviewForm((prev) => ({ ...prev, reviewResult: 'rejected' }))
                    }
                  />
                  驳回
                </label>
              </div>
            </div>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>审核意见</label>
              <div className={styles.formContent}>
                <Textarea
                  aria-label="审核意见"
                  rows={4}
                  placeholder="请填写审核意见"
                  value={reviewForm.reviewComment}
                  onChange={(event) =>
                    setReviewForm((prev) => ({ ...prev, reviewComment: event.target.value }))
                  }
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setReviewDialogVisible(false)}>
              取消
            </Button>
            <Button type="button" loading={submitting} onClick={submitReview}>
              确定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={freezeDialogVisible} onOpenChange={setFreezeDialogVisible}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>冻结商户</DialogTitle>
            <DialogDescription className="sr-only">填写冻结原因</DialogDescription>
          </DialogHeader>
          <div className={styles.dialogForm}>
            <div className={styles.formRow}>
              <label className={styles.formLabel}>冻结原因</label>
              <div className={styles.formContent}>
                <Textarea
                  aria-label="冻结原因"
                  rows={3}
                  placeholder="请填写冻结原因"
                  value={freezeForm.freezeReason}
                  onChange={(event) =>
                    setFreezeForm((prev) => ({ ...prev, freezeReason: event.target.value }))
                  }
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setFreezeDialogVisible(false)}>
              取消
            </Button>
            <Button type="button" loading={freezing} onClick={submitFreeze}>
              确定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ExitListPage
