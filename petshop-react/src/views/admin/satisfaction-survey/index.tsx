import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  BarChart3,
  Edit,
  Eye,
  Pause,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
} from 'lucide-react'
import {
  closeSurvey,
  createPlatformSurvey,
  deletePlatformSurvey,
  getPlatformSurvey,
  getPlatformSurveys,
  getSurveyResponses,
  getSurveyStats,
  grantReward,
  pauseSurvey,
  publishSurvey,
  updatePlatformSurvey,
  type PlatformSurvey,
  type SurveyQuestion,
  type SurveyResponse,
  type SurveyStats,
} from '@/api/platform-operations'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Modal } from '@/components/ui/Modal'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { Switch } from '@/components/ui/Switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'

const DEFAULT_SURVEY: Partial<PlatformSurvey> = {
  type: 'satisfaction',
  status: 'draft',
  questions: [],
  rewardType: 'none',
}

const questionTypes = [
  { value: 'single_choice', label: '单选题' },
  { value: 'multiple_choice', label: '多选题' },
  { value: 'text', label: '文本题' },
  { value: 'rating', label: '评分题' },
  { value: 'scale', label: '量表题' },
] as const

const ALL = '__all__'

const getStatusBadgeClass = (status: string) => {
  const map: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800',
    active: 'bg-green-100 text-green-800',
    paused: 'bg-yellow-100 text-yellow-800',
    closed: 'bg-gray-100 text-gray-800',
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    draft: '草稿',
    active: '进行中',
    paused: '已暂停',
    closed: '已关闭',
  }
  return map[status] || status
}

const getTypeBadgeClass = (type: string) => {
  const map: Record<string, string> = {
    satisfaction: 'bg-blue-100 text-blue-800',
    feedback: 'bg-green-100 text-green-800',
    research: 'bg-yellow-100 text-yellow-800',
    other: 'bg-gray-100 text-gray-800',
  }
  return map[type] || 'bg-gray-100 text-gray-800'
}

const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    satisfaction: '满意度调查',
    feedback: '意见反馈',
    research: '市场调研',
    other: '其他',
  }
  return map[type] || type
}

const renderStars = (score: number) => {
  const fullStars = Math.floor(score)
  const hasHalf = score - fullStars >= 0.5
  const stars: string[] = []
  for (let i = 0; i < fullStars; i++) stars.push('full')
  if (hasHalf) stars.push('half')
  while (stars.length < 5) stars.push('empty')
  return stars
}

const StarRating = ({ score }: { score?: number }) => {
  if (!score) return <span>-</span>
  return (
    <div className="flex items-center gap-1">
      {renderStars(score).map((star, idx) => (
        <span key={idx} className="text-lg">
          <span className={star === 'empty' ? 'text-gray-300' : 'text-yellow-500'}>
            {star === 'full' ? '★' : '☆'}
          </span>
        </span>
      ))}
    </div>
  )
}

const SatisfactionSurveyPage = () => {
  const [loading, setLoading] = useState(false)
  const [dialogVisible, setDialogVisible] = useState(false)
  const [responsesDialogVisible, setResponsesDialogVisible] = useState(false)
  const [statsDialogVisible, setStatsDialogVisible] = useState(false)
  const [rewardDialogVisible, setRewardDialogVisible] = useState(false)

  const [currentSurvey, setCurrentSurvey] = useState<Partial<PlatformSurvey>>(DEFAULT_SURVEY)
  const [currentResponses, setCurrentResponses] = useState<SurveyResponse[]>([])
  const [currentStats, setCurrentStats] = useState<SurveyStats | null>(null)
  const [selectedResponse, setSelectedResponse] = useState<SurveyResponse | null>(null)
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<(() => Promise<void>) | null>(null)

  const [searchForm, setSearchForm] = useState({ keyword: '', type: '', status: '' })
  const [pagination, setPagination] = useState({ page: 1, size: 10, total: 0 })
  const [surveyList, setSurveyList] = useState<PlatformSurvey[]>([])

  const fetchSurveys = useCallback(async () => {
    setLoading(true)
    try {
      const response = await getPlatformSurveys({
        page: pagination.page,
        size: pagination.size,
        type: searchForm.type || undefined,
        status: searchForm.status || undefined,
      })
      const paged = response?.data
      const list = paged?.data || []
      const keyword = searchForm.keyword.trim()
      setSurveyList(keyword ? list.filter((item) => item.title.includes(keyword)) : list)
      setPagination((prev) => ({ ...prev, total: paged?.total || 0 }))
    } catch (error) {
      toast.error('获取调查列表失败')
      console.error('Error fetching surveys:', error)
    } finally {
      setLoading(false)
    }
  }, [pagination.page, pagination.size, searchForm.keyword, searchForm.type, searchForm.status])

  useEffect(() => {
    fetchSurveys()
    // 仅首次挂载加载
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const reloadWith = (nextPage = pagination.page, nextSize = pagination.size, nextSearch = searchForm) => {
    const params = {
      page: nextPage,
      size: nextSize,
      type: nextSearch.type || undefined,
      status: nextSearch.status || undefined,
    }
    setLoading(true)
    getPlatformSurveys(params)
      .then((response) => {
        const paged = response?.data
        const list = paged?.data || []
        const keyword = nextSearch.keyword.trim()
        setSurveyList(keyword ? list.filter((item) => item.title.includes(keyword)) : list)
        setPagination({ page: nextPage, size: nextSize, total: paged?.total || 0 })
      })
      .catch(() => {
        toast.error('获取调查列表失败')
      })
      .finally(() => setLoading(false))
  }

  const handleSearch = () => reloadWith(1, pagination.size, searchForm)
  const handleReset = () => {
    const resetForm = { keyword: '', type: '', status: '' }
    setSearchForm(resetForm)
    reloadWith(1, pagination.size, resetForm)
  }

  const askConfirm = (message: string, action: () => Promise<void>) => {
    setConfirmMessage(message)
    setPendingAction(() => action)
  }

  const handleConfirmAction = async () => {
    const action = pendingAction
    setConfirmMessage(null)
    setPendingAction(null)
    if (action) await action()
  }

  const handleAdd = () => {
    setCurrentSurvey({ ...DEFAULT_SURVEY, questions: [] })
    setDialogVisible(true)
  }

  const handleEdit = async (row: PlatformSurvey) => {
    try {
      const response = await getPlatformSurvey(row.id)
      if (response?.data) {
        setCurrentSurvey(response.data)
        setDialogVisible(true)
      }
    } catch {
      toast.error('获取调查详情失败')
    }
  }

  const handleDelete = (row: PlatformSurvey) =>
    askConfirm('确定要删除该调查吗？', async () => {
      try {
        await deletePlatformSurvey(row.id)
        toast.success('删除成功')
        reloadWith()
      } catch {
        toast.error('删除失败')
      }
    })

  const handlePublish = (row: PlatformSurvey) =>
    askConfirm('确定要发布该调查吗？', async () => {
      try {
        await publishSurvey(row.id)
        toast.success('发布成功')
        reloadWith()
      } catch {
        toast.error('发布失败')
      }
    })

  const handlePause = async (row: PlatformSurvey) => {
    try {
      await pauseSurvey(row.id)
      toast.success('已暂停调查')
      reloadWith()
    } catch {
      toast.error('暂停失败')
    }
  }

  const handleClose = (row: PlatformSurvey) =>
    askConfirm('确定要关闭该调查吗？', async () => {
      try {
        await closeSurvey(row.id)
        toast.success('关闭成功')
        reloadWith()
      } catch {
        toast.error('关闭失败')
      }
    })

  const handleViewResponses = async (row: PlatformSurvey) => {
    try {
      const response = await getSurveyResponses(row.id, { page: 1, size: 100 })
      if (response?.data) {
        setCurrentResponses(response.data.data || [])
        setResponsesDialogVisible(true)
      }
    } catch {
      toast.error('获取回复数据失败')
    }
  }

  const handleViewStats = async (row: PlatformSurvey) => {
    try {
      const response = await getSurveyStats(row.id)
      if (response?.data) {
        setCurrentStats(response.data)
        setStatsDialogVisible(true)
      }
    } catch {
      toast.error('获取统计数据失败')
    }
  }

  const handleGrantReward = (response: SurveyResponse) => {
    setSelectedResponse(response)
    setRewardDialogVisible(true)
  }

  const handleSubmitReward = async () => {
    try {
      if (
        !selectedResponse ||
        !currentSurvey.rewardType ||
        currentSurvey.rewardType === 'none' ||
        !currentSurvey.rewardAmount
      ) {
        toast.warning('请选择奖励类型和金额')
        return
      }
      await grantReward(selectedResponse.id, {
        rewardType: currentSurvey.rewardType,
        rewardAmount: Number(currentSurvey.rewardAmount),
      })
      toast.success('奖励发放成功')
      setRewardDialogVisible(false)
    } catch {
      toast.error('奖励发放失败')
    }
  }

  const handleSubmit = async () => {
    try {
      if (!currentSurvey.title) {
        toast.warning('请输入调查名称')
        return
      }
      if (!currentSurvey.type) {
        toast.warning('请选择调查类型')
        return
      }
      if (!currentSurvey.startDate) {
        toast.warning('请选择开始时间')
        return
      }
      if (!currentSurvey.endDate) {
        toast.warning('请选择结束时间')
        return
      }

      const data = {
        title: currentSurvey.title,
        description: currentSurvey.description,
        type: currentSurvey.type,
        questions: currentSurvey.questions,
        startDate: currentSurvey.startDate,
        endDate: currentSurvey.endDate,
        status: currentSurvey.status,
        rewardType: currentSurvey.rewardType,
        rewardAmount: currentSurvey.rewardAmount
          ? Number(currentSurvey.rewardAmount)
          : undefined,
      }

      if (currentSurvey.id) await updatePlatformSurvey(currentSurvey.id, data)
      else await createPlatformSurvey(data)

      toast.success('保存成功')
      setDialogVisible(false)
      reloadWith()
    } catch (error: unknown) {
      if ((error as { message?: string })?.message !== 'validate') {
        toast.error('保存失败')
      }
    }
  }

  const updateSurvey = <K extends keyof PlatformSurvey>(field: K, value: PlatformSurvey[K]) => {
    setCurrentSurvey((prev) => ({ ...prev, [field]: value }))
  }

  const updateQuestion = (index: number, patch: Partial<SurveyQuestion>) => {
    setCurrentSurvey((prev) => ({
      ...prev,
      questions: (prev.questions || []).map((q, i) => (i === index ? { ...q, ...patch } : q)),
    }))
  }

  const addQuestion = () => {
    setCurrentSurvey((prev) => ({
      ...prev,
      questions: [
        ...(prev.questions || []),
        {
          id: Date.now(),
          type: 'single_choice',
          question: '',
          options: [],
          required: false,
          order: (prev.questions || []).length,
        },
      ],
    }))
  }

  const removeQuestion = (index: number) => {
    setCurrentSurvey((prev) => ({
      ...prev,
      questions: (prev.questions || []).filter((_, i) => i !== index),
    }))
  }

  const addOption = (qIndex: number) => {
    setCurrentSurvey((prev) => ({
      ...prev,
      questions: (prev.questions || []).map((q, i) =>
        i === qIndex ? { ...q, options: [...(q.options || []), ''] } : q
      ),
    }))
  }

  const updateOption = (qIndex: number, oIndex: number, value: string) => {
    setCurrentSurvey((prev) => ({
      ...prev,
      questions: (prev.questions || []).map((q, i) =>
        i === qIndex
          ? {
              ...q,
              options: (q.options || []).map((opt, j) => (j === oIndex ? value : opt)),
            }
          : q
      ),
    }))
  }

  const removeOption = (qIndex: number, oIndex: number) => {
    setCurrentSurvey((prev) => ({
      ...prev,
      questions: (prev.questions || []).map((q, i) =>
        i === qIndex
          ? { ...q, options: (q.options || []).filter((_, j) => j !== oIndex) }
          : q
      ),
    }))
  }

  return (
    <div className="p-6 space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-gray-600">
        <Link to="/admin/dashboard" className="hover:text-blue-600 transition-colors">
          首页
        </Link>
        <span>/</span>
        <span>营销运营</span>
        <span>/</span>
        <span className="text-gray-900 font-medium">满意度调查</span>
      </nav>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>满意度调查管理</CardTitle>
            <Button onClick={handleAdd}>
              <Plus className="w-4 h-4 mr-2" /> 创建调查
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4 mb-4">
            <div className="space-y-2">
              <Label>调查名称</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  value={searchForm.keyword}
                  placeholder="请输入调查名称"
                  className="pl-10 w-[200px]"
                  onChange={(e) => setSearchForm((prev) => ({ ...prev, keyword: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSearch()
                  }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>调查类型</Label>
              <Select
                value={searchForm.type || ALL}
                onValueChange={(value) =>
                  setSearchForm((prev) => ({ ...prev, type: value === ALL ? '' : value }))
                }
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>全部</SelectItem>
                  <SelectItem value="satisfaction">满意度调查</SelectItem>
                  <SelectItem value="feedback">意见反馈</SelectItem>
                  <SelectItem value="research">市场调研</SelectItem>
                  <SelectItem value="other">其他</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>状态</Label>
              <Select
                value={searchForm.status || ALL}
                onValueChange={(value) =>
                  setSearchForm((prev) => ({ ...prev, status: value === ALL ? '' : value }))
                }
              >
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>全部</SelectItem>
                  <SelectItem value="draft">草稿</SelectItem>
                  <SelectItem value="active">进行中</SelectItem>
                  <SelectItem value="paused">已暂停</SelectItem>
                  <SelectItem value="closed">已关闭</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSearch}>
                <Search className="w-4 h-4 mr-2" /> 搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="w-4 h-4 mr-2" /> 重置
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">调查 ID</TableHead>
                  <TableHead>调查名称</TableHead>
                  <TableHead className="w-[120px]">类型</TableHead>
                  <TableHead className="w-[100px]">状态</TableHead>
                  <TableHead className="w-[100px]">回复数</TableHead>
                  <TableHead className="w-[100px]">平均评分</TableHead>
                  <TableHead className="w-[160px]">开始时间</TableHead>
                  <TableHead className="w-[160px]">结束时间</TableHead>
                  <TableHead className="w-[360px] text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {surveyList.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.id}</TableCell>
                    <TableCell>{row.title}</TableCell>
                    <TableCell>
                      <Badge className={getTypeBadgeClass(row.type)}>
                        {getTypeLabel(row.type)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusBadgeClass(row.status)}>
                        {getStatusLabel(row.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>{row.currentParticipants}</TableCell>
                    <TableCell>
                      <StarRating score={row.averageScore} />
                    </TableCell>
                    <TableCell>{new Date(row.startDate).toLocaleString('zh-CN')}</TableCell>
                    <TableCell>{new Date(row.endDate).toLocaleString('zh-CN')}</TableCell>
                    <TableCell className="text-right space-x-2">
                      {row.status === 'draft' && (
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700 text-white"
                          onClick={() => handlePublish(row)}
                        >
                          <Send className="w-4 h-4" />
                          <span className="ml-1">发布</span>
                        </Button>
                      )}
                      {row.status === 'active' && (
                        <Button
                          size="sm"
                          className="bg-yellow-500 hover:bg-yellow-600 text-white"
                          onClick={() => handlePause(row)}
                        >
                          <Pause className="w-4 h-4" />
                          <span className="ml-1">暂停</span>
                        </Button>
                      )}
                      {row.status === 'paused' && (
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700 text-white"
                          onClick={() => handlePublish(row)}
                        >
                          <Send className="w-4 h-4" />
                          <span className="ml-1">恢复</span>
                        </Button>
                      )}
                      {row.status !== 'closed' && (
                        <Button size="sm" variant="outline" onClick={() => handleClose(row)}>
                          <span>关闭</span>
                        </Button>
                      )}
                      <Button size="sm" onClick={() => handleEdit(row)}>
                        <Edit className="w-4 h-4" />
                        <span className="ml-1">编辑</span>
                      </Button>
                      <Button size="sm" onClick={() => handleViewResponses(row)}>
                        <Eye className="w-4 h-4" />
                        <span className="ml-1">回复</span>
                      </Button>
                      <Button size="sm" onClick={() => handleViewStats(row)}>
                        <BarChart3 className="w-4 h-4" />
                        <span className="ml-1">统计</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(row)}
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="ml-1">删除</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">共 {pagination.total} 条记录</div>
            <div className="flex items-center gap-4">
              <Select
                value={String(pagination.size)}
                onValueChange={(value) => reloadWith(1, Number(value))}
              >
                <SelectTrigger className="w-[100px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page === 1}
                  onClick={() => reloadWith(pagination.page - 1)}
                >
                  上一页
                </Button>
                <span className="text-sm">{pagination.page}</span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page * pagination.size >= pagination.total}
                  onClick={() => reloadWith(pagination.page + 1)}
                >
                  下一页
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Modal
        open={dialogVisible}
        onCancel={() => setDialogVisible(false)}
        title={currentSurvey.id ? '编辑调查' : '创建调查'}
        width={800}
        contentClassName="max-h-[80vh] overflow-y-auto"
        footer={
          <>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit}>确定</Button>
          </>
        }
      >
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>调查名称 <span className="text-red-500">*</span></Label>
            <Input
              value={currentSurvey.title || ''}
              placeholder="请输入调查名称"
              onChange={(e) => updateSurvey('title', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>调查描述</Label>
            <textarea
              value={currentSurvey.description || ''}
              className="w-full min-h-[80px] p-2 border rounded-md resize-none"
              rows={3}
              placeholder="请输入调查描述"
              onChange={(e) => updateSurvey('description', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>调查类型 <span className="text-red-500">*</span></Label>
            <Select
              value={currentSurvey.type || undefined}
              onValueChange={(value) =>
                updateSurvey('type', value as PlatformSurvey['type'])
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="satisfaction">满意度调查</SelectItem>
                <SelectItem value="feedback">意见反馈</SelectItem>
                <SelectItem value="research">市场调研</SelectItem>
                <SelectItem value="other">其他</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>奖励设置</Label>
            <div className="flex gap-2 items-center">
              <Select
                value={currentSurvey.rewardType || 'none'}
                onValueChange={(value) =>
                  updateSurvey('rewardType', value as PlatformSurvey['rewardType'])
                }
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">无奖励</SelectItem>
                  <SelectItem value="points">积分</SelectItem>
                  <SelectItem value="coupon">优惠券</SelectItem>
                </SelectContent>
              </Select>
              {currentSurvey.rewardType && currentSurvey.rewardType !== 'none' && (
                <Input
                  type="number"
                  min={0}
                  step={0.01}
                  placeholder="奖励金额"
                  className="w-[150px]"
                  value={currentSurvey.rewardAmount ?? ''}
                  onChange={(e) =>
                    updateSurvey(
                      'rewardAmount',
                      e.target.value ? Number(e.target.value) : undefined
                    )
                  }
                />
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label>开始时间 <span className="text-red-500">*</span></Label>
            <input
              type="datetime-local"
              value={currentSurvey.startDate || ''}
              className="w-full p-2 border rounded-md"
              onChange={(e) => updateSurvey('startDate', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>结束时间 <span className="text-red-500">*</span></Label>
            <input
              type="datetime-local"
              value={currentSurvey.endDate || ''}
              className="w-full p-2 border rounded-md"
              onChange={(e) => updateSurvey('endDate', e.target.value)}
            />
          </div>

          <hr className="my-4" />

          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium">问题配置</h4>
              <Button size="sm" onClick={addQuestion}>
                <Plus className="w-4 h-4 mr-2" /> 添加问题
              </Button>
            </div>

            {(currentSurvey.questions || []).map((question, qIndex) => (
              <div
                key={question.id}
                className="mb-4 p-4 border rounded-lg space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">问题 {qIndex + 1}</span>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => removeQuestion(qIndex)}
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="ml-1">删除</span>
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label>问题类型</Label>
                  <Select
                    value={question.type}
                    onValueChange={(value) =>
                      updateQuestion(qIndex, {
                        type: value as SurveyQuestion['type'],
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="请选择" />
                    </SelectTrigger>
                    <SelectContent>
                      {questionTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>问题内容</Label>
                  <textarea
                    value={question.question}
                    className="w-full min-h-[60px] p-2 border rounded-md resize-none"
                    rows={2}
                    placeholder="请输入问题内容"
                    onChange={(e) => updateQuestion(qIndex, { question: e.target.value })}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    id={`required-${qIndex}`}
                    checked={question.required}
                    onCheckedChange={(checked) => updateQuestion(qIndex, { required: checked })}
                  />
                  <Label htmlFor={`required-${qIndex}`}>是否必填</Label>
                </div>

                {['single_choice', 'multiple_choice', 'scale'].includes(question.type) && (
                  <div className="space-y-2">
                    <Label>选项列表</Label>
                    {(question.options || []).map((option, oIndex) => (
                      <div key={oIndex} className="flex items-center gap-2 mb-2">
                        <Input
                          value={option}
                          placeholder="请输入选项内容"
                          className="flex-1"
                          onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                        />
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => removeOption(qIndex, oIndex)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button size="sm" onClick={() => addOption(qIndex)}>
                      <Plus className="w-4 h-4 mr-2" /> 添加选项
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </Modal>

      <Modal
        open={responsesDialogVisible}
        onCancel={() => setResponsesDialogVisible(false)}
        title="调查回复"
        width={800}
        footer={
          <Button onClick={() => setResponsesDialogVisible(false)}>关闭</Button>
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[120px]">用户</TableHead>
              <TableHead className="w-[100px]">评分</TableHead>
              <TableHead className="w-[160px]">回复时间</TableHead>
              <TableHead className="w-[120px] text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentResponses.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.username}</TableCell>
                <TableCell>
                  <StarRating score={row.score} />
                </TableCell>
                <TableCell>{new Date(row.createdAt).toLocaleString('zh-CN')}</TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    variant="link"
                    onClick={() => handleGrantReward(row)}
                  >
                    发放奖励
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Modal>

      <Modal
        open={statsDialogVisible}
        onCancel={() => setStatsDialogVisible(false)}
        title="调查统计"
        width={600}
        footer={<Button onClick={() => setStatsDialogVisible(false)}>关闭</Button>}
      >
        {currentStats && (
          <div className="py-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 rounded">
                <span className="text-sm text-gray-500">总参与人数</span>
                <p className="font-medium text-lg">{currentStats.totalParticipants}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <span className="text-sm text-gray-500">完成率</span>
                <p className="font-medium text-lg">
                  {(currentStats.completionRate * 100).toFixed(2)}%
                </p>
              </div>
              {currentStats.averageScore && (
                <div className="p-3 bg-gray-50 rounded">
                  <span className="text-sm text-gray-500">平均评分</span>
                  <p className="font-medium text-lg">
                    {currentStats.averageScore.toFixed(2)}
                  </p>
                </div>
              )}
            </div>

            <hr className="my-4" />

            <div>
              <h4 className="font-medium mb-3">问题统计</h4>
              {(currentStats.questionStats || []).map((stat) => (
                <div key={stat.questionId} className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">{stat.question}</p>
                  {(stat.answers || []).map((answer) => (
                    <div key={answer.option} className="mb-2">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span>{answer.option}</span>
                        <span className="text-gray-500">
                          {answer.count} ({(answer.percentage * 100).toFixed(2)}%)
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all"
                          style={{ width: `${answer.percentage * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={rewardDialogVisible}
        onCancel={() => setRewardDialogVisible(false)}
        title="发放奖励"
        width={400}
        footer={
          <>
            <Button variant="outline" onClick={() => setRewardDialogVisible(false)}>
              取消
            </Button>
            <Button onClick={handleSubmitReward}>确定</Button>
          </>
        }
      >
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>奖励类型</Label>
            <Select
              value={currentSurvey.rewardType === 'none' ? undefined : currentSurvey.rewardType}
              onValueChange={(value) =>
                updateSurvey('rewardType', value as PlatformSurvey['rewardType'])
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="points">积分</SelectItem>
                <SelectItem value="coupon">优惠券</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>奖励数量</Label>
            <Input
              type="number"
              min={0}
              step={0.01}
              value={currentSurvey.rewardAmount ?? ''}
              onChange={(e) =>
                updateSurvey(
                  'rewardAmount',
                  e.target.value ? Number(e.target.value) : undefined
                )
              }
            />
          </div>
        </div>
      </Modal>

      <Modal
        open={confirmMessage !== null}
        onCancel={() => {
          setConfirmMessage(null)
          setPendingAction(null)
        }}
        title="操作确认"
        width={420}
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setConfirmMessage(null)
                setPendingAction(null)
              }}
            >
              取消
            </Button>
            <Button onClick={handleConfirmAction}>确定</Button>
          </>
        }
      >
        <div className="py-4">{confirmMessage}</div>
      </Modal>
    </div>
  )
}

export default SatisfactionSurveyPage
