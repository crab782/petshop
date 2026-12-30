import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Plus, Eye } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Label } from '@/components/ui/Label'
import { getServiceRecords } from '@/api/pmsServiceRecord'

interface QualityCheckItem {
  id: number
  recordId: number
  recordNo: string
  serviceName: string
  technicianName: string
  checkDate: string
  checkType: string
  totalScore: number
  passStatus: number
  inspectorId: number
  issuesFound?: string
}

const checkTypeOptions = [
  { value: 'all', label: '全部' },
  { value: 'routine', label: '常规检查' },
  { value: 'spot', label: '抽查' },
  { value: 'complaint', label: '投诉检查' }
]

const passStatusOptions = [
  { value: 'all', label: '全部' },
  { value: '1', label: '通过' },
  { value: '2', label: '不通过' },
  { value: '3', label: '待复查' }
]

const ServiceQualityPage: React.FC = () => {
  const [qualityChecks, setQualityChecks] = useState<QualityCheckItem[]>([])
  const [addDialogVisible, setAddDialogVisible] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [checkType, setCheckType] = useState('all')
  const [passStatus, setPassStatus] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const stats = useMemo(() => {
    const total = qualityChecks.length
    const passed = qualityChecks.filter(c => c.passStatus === 1).length
    const failed = qualityChecks.filter(c => c.passStatus === 2).length
    const pending = qualityChecks.filter(c => c.passStatus === 3).length
    const avgScore = total > 0
      ? qualityChecks.reduce((sum, c) => sum + c.totalScore, 0) / total
      : 0

    return {
      total,
      passed,
      failed,
      pending,
      avgScore: avgScore.toFixed(1),
      passRate: total > 0 ? ((passed / total) * 100).toFixed(1) : '0'
    }
  }, [qualityChecks])

  const scoreDistribution = useMemo(() => {
    const excellent = qualityChecks.filter(c => c.totalScore >= 90).length
    const good = qualityChecks.filter(c => c.totalScore >= 80 && c.totalScore < 90).length
    const average = qualityChecks.filter(c => c.totalScore >= 70 && c.totalScore < 80).length
    const poor = qualityChecks.filter(c => c.totalScore >= 60 && c.totalScore < 70).length
    const fail = qualityChecks.filter(c => c.totalScore < 60).length

    return [
      { label: '优秀 (90+)', value: excellent, color: 'bg-green-500' },
      { label: '良好 (80-89)', value: good, color: 'bg-blue-500' },
      { label: '中等 (70-79)', value: average, color: 'bg-yellow-500' },
      { label: '及格 (60-69)', value: poor, color: 'bg-orange-500' },
      { label: '不及格 (<60)', value: fail, color: 'bg-gray-500' }
    ]
  }, [qualityChecks])

  const filteredChecks = useMemo(() => {
    let result = qualityChecks

    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      result = result.filter(item =>
        item.recordNo?.toLowerCase().includes(keyword) ||
        item.serviceName?.toLowerCase().includes(keyword) ||
        item.technicianName?.toLowerCase().includes(keyword)
      )
    }

    if (checkType !== 'all') {
      result = result.filter(item => item.checkType === checkType)
    }

    if (passStatus !== 'all') {
      result = result.filter(item => item.passStatus.toString() === passStatus)
    }

    if (startDate && endDate) {
      result = result.filter(item => {
        const checkDate = new Date(item.checkDate)
        return checkDate >= new Date(`${startDate}T00:00:00`) && checkDate <= new Date(`${endDate}T23:59:59.999`)
      })
    }

    return result
  }, [qualityChecks, searchKeyword, checkType, passStatus, startDate, endDate])

  const paginatedChecks = useMemo(() => {
    const start = (page - 1) * pageSize
    const end = start + pageSize
    return filteredChecks.slice(start, end)
  }, [filteredChecks, page, pageSize])

  const totalCount = filteredChecks.length

  const getStatusVariant = (passStatus: number): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const map: Record<number, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      1: 'default',
      2: 'destructive',
      3: 'outline'
    }
    return map[passStatus] || 'secondary'
  }

  const getStatusText = (passStatus: number) => {
    const map: Record<number, string> = {
      1: '通过',
      2: '不通过',
      3: '待复查'
    }
    return map[passStatus] || '未知'
  }

  const getCheckTypeText = (type: string) => {
    const map: Record<string, string> = {
      routine: '常规检查',
      spot: '抽查',
      complaint: '投诉检查'
    }
    return map[type] || type
  }

  const fetchQualityChecks = async () => {
    try {
      const res = await getServiceRecords({
        page: 0,
        size: 1000,
        sortBy: 'createdAt',
        sortDir: 'desc'
      })

      const raw = res as any
      const list = Array.isArray(raw?.list) ? raw.list : Array.isArray(raw?.data?.list) ? raw.data.list : []
      setQualityChecks(
        list
          .filter((r: any) => r.qualityScore)
          .map((r: any) => ({
            id: r.id,
            recordId: r.id,
            recordNo: r.recordNo || '-',
            serviceName: r.serviceItemName || '-',
            technicianName: r.technicianName || '-',
            checkDate: r.createdAt,
            checkType: 'routine',
            totalScore: r.qualityScore || 0,
            passStatus: r.qualityScore >= 80 ? 1 : r.qualityScore >= 60 ? 3 : 2,
            inspectorId: 1
          }))
      )
    } catch (error) {
      toast.error('获取质量检查数据失败')
      setQualityChecks([])
    }
  }
  const fetchQualityChecksRef = useRef(fetchQualityChecks)
  fetchQualityChecksRef.current = fetchQualityChecks

  useEffect(() => {
    fetchQualityChecksRef.current()
  }, [])

  const handleAddCheck = () => {
    setAddDialogVisible(true)
  }

  const handleViewDetail = () => {
    toast.info('详情功能开发中...')
  }

  const resetFilters = () => {
    setSearchKeyword('')
    setCheckType('all')
    setPassStatus('all')
    setStartDate('')
    setEndDate('')
    setPage(1)
  }

  const formatDate = (date: string) => {
    if (!date) return '-'
    return new Date(date).toLocaleDateString('zh-CN')
  }

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-sm text-gray-500 mt-1">总检查数</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.passed}</div>
              <div className="text-sm text-gray-500 mt-1">通过数</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
              <div className="text-sm text-gray-500 mt-1">不通过数</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <div className="text-sm text-gray-500 mt-1">待复查</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.passRate}%</div>
              <div className="text-sm text-gray-500 mt-1">通过率</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{stats.avgScore}</div>
              <div className="text-sm text-gray-500 mt-1">平均分</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>质量评分分布</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {scoreDistribution.map((item) => (
                <div key={item.value}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{item.label}</span>
                    <span>{item.value}个</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${item.color}`}
                      style={{ width: `${qualityChecks.length > 0 ? (item.value / qualityChecks.length * 100) : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>质量趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-4 border-b">
                <div className="text-sm text-gray-500">本周检查数</div>
                <div>
                  <div className="text-2xl font-bold">{stats.total}</div>
                  <div className="text-sm text-green-600">↑ 12%</div>
                </div>
              </div>
              <div className="flex justify-between items-center py-4 border-b">
                <div className="text-sm text-gray-500">平均评分</div>
                <div>
                  <div className="text-2xl font-bold">{stats.avgScore}</div>
                  <div className="text-sm text-green-600">↑ 0.5</div>
                </div>
              </div>
              <div className="flex justify-between items-center py-4">
                <div className="text-sm text-gray-500">通过率</div>
                <div>
                  <div className="text-2xl font-bold">{stats.passRate}%</div>
                  <div className="text-sm text-green-600">↑ 3.2%</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle>质量检查列表</CardTitle>
            <div className="flex items-center gap-2">
              <Button onClick={handleAddCheck}>
                <Plus className="w-4 h-4 mr-2" />
                添加检查
              </Button>
              <Button variant="outline" onClick={fetchQualityChecks}>
                <RefreshCw className="w-4 h-4 mr-2" />
                刷新
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-6">
            <Input value={searchKeyword} onChange={(e) => setSearchKeyword(e.target.value)} placeholder="搜索记录编号/服务名称/技师" className="w-48" />
            <Select value={checkType} onValueChange={setCheckType}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="检查类型" />
              </SelectTrigger>
              <SelectContent>
                {checkTypeOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={passStatus} onValueChange={setPassStatus}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="检查结果" />
              </SelectTrigger>
              <SelectContent>
                {passStatusOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Input value={startDate} onChange={(e) => setStartDate(e.target.value)} type="date" placeholder="开始日期" className="w-32" />
              <span className="text-gray-500">至</span>
              <Input value={endDate} onChange={(e) => setEndDate(e.target.value)} type="date" placeholder="结束日期" className="w-32" />
            </div>
            <Button variant="outline" onClick={resetFilters}>重置</Button>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-28">记录编号</TableHead>
                  <TableHead className="w-36">服务名称</TableHead>
                  <TableHead className="w-24">技师</TableHead>
                  <TableHead className="w-24">检查类型</TableHead>
                  <TableHead className="w-28">检查日期</TableHead>
                  <TableHead className="w-20">总分</TableHead>
                  <TableHead className="w-24">检查结果</TableHead>
                  <TableHead className="w-24">检查人 ID</TableHead>
                  <TableHead className="w-48">发现问题</TableHead>
                  <TableHead className="w-20">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedChecks.map(row => (
                  <TableRow key={row.id}>
                    <TableCell>{row.recordNo}</TableCell>
                    <TableCell>{row.serviceName}</TableCell>
                    <TableCell>{row.technicianName}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{getCheckTypeText(row.checkType)}</Badge>
                    </TableCell>
                    <TableCell>{formatDate(row.checkDate)}</TableCell>
                    <TableCell>
                      <span className={`font-bold ${row.totalScore >= 80 ? 'text-green-600' : row.totalScore >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {row.totalScore.toFixed(1)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(row.passStatus)}>
                        {getStatusText(row.passStatus)}
                      </Badge>
                    </TableCell>
                    <TableCell>{row.inspectorId}</TableCell>
                    <TableCell className="max-w-48 truncate">{row.issuesFound}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => handleViewDetail()}>
                        <Eye className="w-4 h-4 mr-1" />
                        详情
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {paginatedChecks.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-gray-500">暂无质量检查数据</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">共 {totalCount} 条记录</div>
            <div className="flex items-center gap-2">
              <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(Number(v)); setPage(1); }}>
                <SelectTrigger className="w-[100px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10条/页</SelectItem>
                  <SelectItem value="20">20条/页</SelectItem>
                  <SelectItem value="50">50条/页</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                上一页
              </Button>
              <span className="text-sm">第 {page} 页</span>
              <Button variant="outline" size="sm" disabled={page >= Math.ceil(totalCount / pageSize)} onClick={() => setPage(prev => prev + 1)}>
                下一页
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={addDialogVisible} onOpenChange={setAddDialogVisible}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>添加质量检查</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>服务记录</Label>
              <Input placeholder="请选择服务记录" />
            </div>
            <div className="space-y-2">
              <Label>检查类型</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="选择检查类型" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="routine">常规检查</SelectItem>
                  <SelectItem value="spot">抽查</SelectItem>
                  <SelectItem value="complaint">投诉检查</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>检查项目</Label>
              <div className="space-y-2">
                <label className="flex items-center gap-2"><input type="checkbox" value="1" className="rounded" /> 服务流程规范</label>
                <label className="flex items-center gap-2"><input type="checkbox" value="2" className="rounded" /> 服务质量</label>
                <label className="flex items-center gap-2"><input type="checkbox" value="3" className="rounded" /> 客户满意度</label>
                <label className="flex items-center gap-2"><input type="checkbox" value="4" className="rounded" /> 服务环境</label>
              </div>
            </div>
            <div className="space-y-2">
              <Label>检查评分</Label>
              <Input type="number" min={0} max={100} step={0.1} />
            </div>
            <div className="space-y-2">
              <Label>检查结果</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="选择检查结果" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">通过</SelectItem>
                  <SelectItem value="2">不通过</SelectItem>
                  <SelectItem value="3">待复查</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>发现问题</Label>
              <textarea rows={3} className="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400" placeholder="请输入发现的问题" />
            </div>
            <div className="space-y-2">
              <Label>改进建议</Label>
              <textarea rows={3} className="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400" placeholder="请输入改进建议" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogVisible(false)}>取消</Button>
            <Button>提交</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ServiceQualityPage
