import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { ClipboardList, Plus, Search, RefreshCw, BarChart3, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { getServiceSurveys, createSurvey, getSurveyStats, ServiceSurvey, SurveyStats } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const typeMap: Record<string, string> = {
  service: '服务调查',
  product: '产品调查',
  overall: '综合调查'
}

const statusMap: Record<string, { text: string; className: string }> = {
  draft: { text: '草稿', className: 'bg-gray-100 text-gray-700' },
  active: { text: '进行中', className: 'bg-green-100 text-green-700' },
  ended: { text: '已结束', className: 'bg-blue-100 text-blue-700' }
}

const defaultQuestions = () => [
  { content: '', type: 'rating' as 'rating' | 'choice' | 'text', required: true }
]

const SurveysList = () => {
  const [surveyList, setSurveyList] = useState<ServiceSurvey[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [searchForm, setSearchForm] = useState({ keyword: '', type: '', status: '' })

  const [createOpen, setCreateOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'service' as ServiceSurvey['type'],
    status: 'active' as ServiceSurvey['status'],
    startTime: dayjs().format('YYYY-MM-DD'),
    endTime: dayjs().add(30, 'day').format('YYYY-MM-DD'),
    questions: defaultQuestions()
  })

  const [statsOpen, setStatsOpen] = useState(false)
  const [statsLoading, setStatsLoading] = useState(false)
  const [stats, setStats] = useState<SurveyStats | null>(null)
  const [statsTitle, setStatsTitle] = useState('')

  const fetchSurveys = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getServiceSurveys({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        type: searchForm.type || undefined,
        status: searchForm.status || undefined
      })
      const list = Array.isArray(res) ? res : (res?.data ?? [])
      setSurveyList(list)
      setTotal(Array.isArray(res) ? list.length : (res?.total ?? 0))
    } catch (error) {
      console.error('获取调查列表失败:', error)
      toast.error('获取调查列表失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm])

  useEffect(() => {
    fetchSurveys()
  }, [fetchSurveys])

  const handleSearch = () => {
    setPage(1)
    fetchSurveys()
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', type: '', status: '' })
    setPage(1)
  }

  const handleCreate = async () => {
    if (!form.title) {
      toast.warning('请填写调查标题')
      return
    }
    const validQuestions = form.questions.filter(q => q.content.trim())
    if (validQuestions.length === 0) {
      toast.warning('请至少填写一个问题')
      return
    }
    setCreating(true)
    try {
      await createSurvey({
        title: form.title,
        description: form.description,
        type: form.type,
        status: form.status,
        startTime: form.startTime,
        endTime: form.endTime,
        questions: validQuestions.map((q, index) => ({
          type: q.type,
          content: q.content,
          required: q.required,
          sort: index + 1
        })) as any
      })
      toast.success('调查创建成功')
      setCreateOpen(false)
      setForm({
        title: '',
        description: '',
        type: 'service',
        status: 'active',
        startTime: dayjs().format('YYYY-MM-DD'),
        endTime: dayjs().add(30, 'day').format('YYYY-MM-DD'),
        questions: defaultQuestions()
      })
      fetchSurveys()
    } catch (error) {
      toast.error('创建失败')
    } finally {
      setCreating(false)
    }
  }

  const handleViewStats = async (row: ServiceSurvey) => {
    setStatsTitle(row.title)
    setStats(null)
    setStatsOpen(true)
    setStatsLoading(true)
    try {
      const res = await getSurveyStats(row.id)
      setStats(res || null)
    } catch (error) {
      console.error('获取调查统计失败:', error)
      toast.error('获取调查统计失败')
    } finally {
      setStatsLoading(false)
    }
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-blue-500" />
              <CardTitle>调查问卷</CardTitle>
            </div>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4 mr-1" />
              创建调查
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
            <Input
              value={searchForm.keyword}
              onChange={(e) => setSearchForm(prev => ({ ...prev, keyword: e.target.value }))}
              placeholder="搜索调查标题"
              className="max-w-xs"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <select
              value={searchForm.type}
              onChange={(e) => setSearchForm(prev => ({ ...prev, type: e.target.value }))}
              className="px-3 py-2 border rounded-md text-sm"
            >
              <option value="">全部类型</option>
              <option value="service">服务调查</option>
              <option value="product">产品调查</option>
              <option value="overall">综合调查</option>
            </select>
            <select
              value={searchForm.status}
              onChange={(e) => setSearchForm(prev => ({ ...prev, status: e.target.value }))}
              className="px-3 py-2 border rounded-md text-sm"
            >
              <option value="">全部状态</option>
              <option value="draft">草稿</option>
              <option value="active">进行中</option>
              <option value="ended">已结束</option>
            </select>
            <Button onClick={handleSearch}>
              <Search className="h-4 w-4 mr-1" />
              搜索
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RefreshCw className="h-4 w-4 mr-1" />
              重置
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>调查标题</TableHead>
                    <TableHead className="w-[100px]">类型</TableHead>
                    <TableHead className="w-[100px] text-right">问题数</TableHead>
                    <TableHead className="w-[100px] text-right">响应数</TableHead>
                    <TableHead className="w-[100px] text-right">平均满意度</TableHead>
                    <TableHead className="w-[200px]">调查时间</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[100px]">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {surveyList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.title}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{typeMap[row.type] || row.type}</Badge>
                      </TableCell>
                      <TableCell className="text-right">{row.questions?.length || 0}</TableCell>
                      <TableCell className="text-right">{row.responseCount || 0}</TableCell>
                      <TableCell className="text-right">
                        {row.avgSatisfaction ? `${row.avgSatisfaction.toFixed(1)}分` : '-'}
                      </TableCell>
                      <TableCell className="text-sm">
                        {dayjs(row.startTime).format('YYYY-MM-DD')} ~ {dayjs(row.endTime).format('YYYY-MM-DD')}
                      </TableCell>
                      <TableCell>
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="link" size="sm" onClick={() => handleViewStats(row)}>
                          <BarChart3 className="h-4 w-4 mr-1" />
                          统计
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {surveyList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-gray-500">暂无调查数据</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              {total > 0 && (
                <div className="flex justify-end items-center gap-2 mt-4">
                  <span className="text-sm text-gray-500">共 {total} 条</span>
                  <select
                    value={pageSize}
                    onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1) }}
                    className="rounded-md border px-2 py-1 text-sm"
                  >
                    <option value={10}>10条/页</option>
                    <option value={20}>20条/页</option>
                  </select>
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm">第 {page} 页</span>
                  <Button variant="outline" size="sm" disabled={page * pageSize >= total} onClick={() => setPage(prev => prev + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-[600px] max-h-[85vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>创建调查</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">调查标题 <span className="text-red-500">*</span></label>
              <Input value={form.title} onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))} placeholder="请输入调查标题" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">调查描述</label>
              <textarea value={form.description} onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))} rows={2} className="w-full px-3 py-2 border rounded-md resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">调查类型</label>
                <select value={form.type} onChange={(e) => setForm(prev => ({ ...prev, type: e.target.value as ServiceSurvey['type'] }))} className="w-full px-3 py-2 border rounded-md">
                  <option value="service">服务调查</option>
                  <option value="product">产品调查</option>
                  <option value="overall">综合调查</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">状态</label>
                <select value={form.status} onChange={(e) => setForm(prev => ({ ...prev, status: e.target.value as ServiceSurvey['status'] }))} className="w-full px-3 py-2 border rounded-md">
                  <option value="draft">草稿</option>
                  <option value="active">进行中</option>
                  <option value="ended">已结束</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">开始日期</label>
                <input value={form.startTime} onChange={(e) => setForm(prev => ({ ...prev, startTime: e.target.value }))} type="date" className="w-full px-3 py-2 border rounded-md" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">结束日期</label>
                <input value={form.endTime} onChange={(e) => setForm(prev => ({ ...prev, endTime: e.target.value }))} type="date" className="w-full px-3 py-2 border rounded-md" />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium">调查问题</label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setForm(prev => ({ ...prev, questions: [...prev.questions, { content: '', type: 'rating', required: true }] }))}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  添加问题
                </Button>
              </div>
              <div className="space-y-2">
                {form.questions.map((q, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <span className="text-sm text-gray-500 w-6">{index + 1}.</span>
                    <select
                      value={q.type}
                      onChange={(e) => setForm(prev => ({
                        ...prev,
                        questions: prev.questions.map((item, i) => i === index ? { ...item, type: e.target.value as 'rating' | 'choice' | 'text' } : item)
                      }))}
                      className="px-2 py-2 border rounded-md text-sm"
                    >
                      <option value="rating">评分题</option>
                      <option value="choice">选择题</option>
                      <option value="text">问答题</option>
                    </select>
                    <Input
                      value={q.content}
                      onChange={(e) => setForm(prev => ({
                        ...prev,
                        questions: prev.questions.map((item, i) => i === index ? { ...item, content: e.target.value } : item)
                      }))}
                      placeholder="请输入问题内容"
                      className="flex-1"
                    />
                    {form.questions.length > 1 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setForm(prev => ({ ...prev, questions: prev.questions.filter((_, i) => i !== index) }))}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>取消</Button>
            <Button onClick={handleCreate} disabled={creating}>{creating ? '创建中...' : '创建'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={statsOpen} onOpenChange={setStatsOpen}>
        <DialogContent className="max-w-[600px] max-h-[85vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>调查统计 - {statsTitle}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            {statsLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : !stats ? (
              <div className="text-center text-gray-500 py-8">暂无统计数据</div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-500">总响应数</div>
                    <div className="text-2xl font-bold">{stats.totalResponses || 0}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-500">平均满意度</div>
                    <div className="text-2xl font-bold">{(stats.avgSatisfaction || 0).toFixed(1)} 分</div>
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium mb-2">满意度分布</div>
                  {(stats.satisfactionDistribution || []).length === 0 ? (
                    <div className="text-gray-500 text-sm">暂无分布数据</div>
                  ) : (
                    <div className="space-y-2">
                      {stats.satisfactionDistribution.map(item => (
                        <div key={item.rating} className="flex items-center gap-3 text-sm">
                          <span className="w-10">{item.rating}分</span>
                          <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${item.percentage}%` }} />
                          </div>
                          <span className="w-20 text-right">{item.count}人 ({item.percentage}%)</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setStatsOpen(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default SurveysList
