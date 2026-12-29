import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import { Search, RefreshCw, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface Technician {
  id: number
  name: string
}

interface Assessment {
  id: number
  technicianId: number
  technicianName: string
  assessmentType: string
  score: number
  performanceLevel: string
  assessmentDate: string
  assessor: string
  remark: string
}

const getTypeLabel = (type: string): string => {
  const map: Record<string, string> = {
    skill: '技能考核',
    theory: '理论考核',
    practical: '实操考核',
    comprehensive: '综合考核',
    performance: '绩效考核'
  }
  return map[type] || type
}

const getTypeBadgeVariant = (type: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    skill: 'default',
    theory: 'secondary',
    practical: 'outline',
    comprehensive: 'destructive',
    performance: 'outline'
  }
  return map[type] || 'outline'
}

const getLevelBadgeVariant = (level: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    A: 'default',
    B: 'secondary',
    C: 'outline',
    D: 'destructive'
  }
  return map[level] || 'outline'
}

export default function TechnicianAssessment() {
  const [loading, setLoading] = useState(false)
  const [tableData, setTableData] = useState<Assessment[]>([])
  const [technicianList, setTechnicianList] = useState<Technician[]>([])
  const [assessmentDialogVisible, setAssessmentDialogVisible] = useState(false)
  const [detailDialogVisible, setDetailDialogVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [currentAssessment, setCurrentAssessment] = useState<Assessment | null>(null)

  const [stats, setStats] = useState({
    avgScore: 0,
    passRate: 0,
    total: 0
  })

  const [filterForm, setFilterForm] = useState({
    technicianId: null as number | null,
    assessmentType: '',
    startDate: '',
    endDate: ''
  })

  const [assessmentForm, setAssessmentForm] = useState({
    technicianId: null as number | null,
    assessmentType: 'skill',
    score: 80,
    assessmentDate: new Date().toISOString().split('T')[0],
    assessor: '',
    remark: ''
  })

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const mockData: Assessment[] = [
        { id: 1, technicianId: 1, technicianName: '张师傅', assessmentType: 'skill', score: 85, performanceLevel: 'A', assessmentDate: '2024-01-15', assessor: '李经理', remark: '表现优秀' }
      ]
      setTableData(mockData)
      setPagination(prev => ({ ...prev, total: mockData.length }))
      calculateStats(mockData)
    } catch (error) {
      toast.error('获取考核记录失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchDataRef = useRef(fetchData)
  fetchDataRef.current = fetchData

  const calculateStats = (data: Assessment[]) => {
    const total = data.length
    if (total > 0) {
      const totalScore = data.reduce((sum, a) => sum + a.score, 0)
      const passCount = data.filter(a => a.score >= 60).length
      setStats({
        avgScore: Math.round(totalScore / total),
        passRate: Math.round((passCount / total) * 100),
        total
      })
    } else {
      setStats({ avgScore: 0, passRate: 0, total: 0 })
    }
  }

  const fetchTechnicians = async () => {
    try {
      setTechnicianList([
        { id: 1, name: '张师傅' },
        { id: 2, name: '李师傅' }
      ])
    } catch (error) {
      toast.error('获取技师列表失败')
    }
  }
  const fetchTechniciansRef = useRef(fetchTechnicians)
  fetchTechniciansRef.current = fetchTechnicians

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, page: 1 }))
    fetchDataRef.current()
  }

  const handleReset = () => {
    setFilterForm({
      technicianId: null,
      assessmentType: '',
      startDate: '',
      endDate: ''
    })
    setPagination(prev => ({ ...prev, page: 1 }))
    fetchDataRef.current()
  }

  const handleAddAssessment = () => {
    setAssessmentForm({
      technicianId: null,
      assessmentType: 'skill',
      score: 80,
      assessmentDate: new Date().toISOString().split('T')[0],
      assessor: '',
      remark: ''
    })
    setAssessmentDialogVisible(true)
  }

  const handleViewDetail = (row: Assessment) => {
    setCurrentAssessment(row)
    setDetailDialogVisible(true)
  }

  const handleAssessmentSubmit = async () => {
    try {
      setSubmitting(true)
      toast.success('保存成功')
      setAssessmentDialogVisible(false)
      fetchDataRef.current()
    } catch (error: any) {
      toast.error(error.message || '保存失败')
    } finally {
      setSubmitting(false)
    }
  }

  useEffect(() => {
    fetchTechniciansRef.current()
    fetchDataRef.current()
  }, [])

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-800 mb-1">{stats.avgScore}</div>
              <div className="text-sm text-gray-500">平均分数</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-1">{stats.passRate}%</div>
              <div className="text-sm text-gray-500">通过率</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-800 mb-1">{stats.total}</div>
              <div className="text-sm text-gray-500">总考核数</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <Label className="mb-1 block text-sm">技师</Label>
              <Select
                value={filterForm.technicianId?.toString() || ''}
                onValueChange={(value) => setFilterForm(prev => ({ ...prev, technicianId: value ? Number(value) : null }))}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="选择技师" />
                </SelectTrigger>
                <SelectContent>
                  {technicianList.map(tech => (
                    <SelectItem key={tech.id} value={tech.id.toString()}>
                      {tech.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-1 block text-sm">考核类型</Label>
              <Select
                value={filterForm.assessmentType}
                onValueChange={(value) => setFilterForm(prev => ({ ...prev, assessmentType: value }))}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="选择类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="skill">技能考核</SelectItem>
                  <SelectItem value="theory">理论考核</SelectItem>
                  <SelectItem value="practical">实操考核</SelectItem>
                  <SelectItem value="comprehensive">综合考核</SelectItem>
                  <SelectItem value="performance">绩效考核</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-1 block text-sm">日期范围</Label>
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={filterForm.startDate}
                  onChange={(e) => setFilterForm(prev => ({ ...prev, startDate: e.target.value }))}
                  className="w-[140px]"
                />
                <span className="text-gray-400 self-center">至</span>
                <Input
                  type="date"
                  value={filterForm.endDate}
                  onChange={(e) => setFilterForm(prev => ({ ...prev, endDate: e.target.value }))}
                  className="w-[140px]"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSearch}>
                <Search className="w-4 h-4 mr-1" />
                搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="w-4 h-4 mr-1" />
                重置
              </Button>
              <Button onClick={handleAddAssessment}>
                <Plus className="w-4 h-4 mr-1" />
                添加考核
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">ID</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">技师</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">考核类型</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">分数</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">等级</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">考核日期</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">考核人</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">备注</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody>
                {tableData.map(row => (
                  <tr key={row.id} className="border-b hover:bg-gray-50">
                    <td className="px-3 py-3 text-sm border-r">{row.id}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.technicianName}</td>
                    <td className="px-3 py-3 text-sm border-r">
                      <Badge variant={getTypeBadgeVariant(row.assessmentType)}>
                        {getTypeLabel(row.assessmentType)}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-sm border-r">{row.score}</td>
                    <td className="px-3 py-3 text-sm border-r">
                      <Badge variant={getLevelBadgeVariant(row.performanceLevel)}>
                        {row.performanceLevel}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-sm border-r">{row.assessmentDate}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.assessor}</td>
                    <td className="px-3 py-3 text-sm border-r truncate max-w-[200px]" title={row.remark}>{row.remark || '-'}</td>
                    <td className="px-3 py-3">
                      <Button variant="link" className="p-0 h-auto" onClick={() => handleViewDetail(row)}>详情</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end items-center gap-4 mt-4">
            <span className="text-sm text-gray-600">共 {pagination.total} 条</span>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === 1}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
              >
                上一页
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page * pagination.pageSize >= pagination.total}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
              >
                下一页
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={assessmentDialogVisible} onOpenChange={setAssessmentDialogVisible}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>添加考核记录</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="mb-1 block">技师</Label>
              <Select
                value={assessmentForm.technicianId?.toString() || ''}
                onValueChange={(value) => setAssessmentForm(prev => ({ ...prev, technicianId: value ? Number(value) : null }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择技师" />
                </SelectTrigger>
                <SelectContent>
                  {technicianList.map(tech => (
                    <SelectItem key={tech.id} value={tech.id.toString()}>
                      {tech.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-1 block">考核类型</Label>
              <Select
                value={assessmentForm.assessmentType}
                onValueChange={(value) => setAssessmentForm(prev => ({ ...prev, assessmentType: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择考核类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="skill">技能考核</SelectItem>
                  <SelectItem value="theory">理论考核</SelectItem>
                  <SelectItem value="practical">实操考核</SelectItem>
                  <SelectItem value="comprehensive">综合考核</SelectItem>
                  <SelectItem value="performance">绩效考核</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1 block">考核分数</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={assessmentForm.score}
                  onChange={(e) => setAssessmentForm(prev => ({ ...prev, score: Number(e.target.value) }))}
                />
              </div>
              <div>
                <Label className="mb-1 block">考核日期</Label>
                <Input
                  type="date"
                  value={assessmentForm.assessmentDate}
                  onChange={(e) => setAssessmentForm(prev => ({ ...prev, assessmentDate: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <Label className="mb-1 block">考核人</Label>
              <Input
                value={assessmentForm.assessor}
                onChange={(e) => setAssessmentForm(prev => ({ ...prev, assessor: e.target.value }))}
                placeholder="请输入考核人"
              />
            </div>

            <div>
              <Label className="mb-1 block">备注</Label>
              <textarea
                value={assessmentForm.remark}
                onChange={(e) => setAssessmentForm(prev => ({ ...prev, remark: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入备注"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssessmentDialogVisible(false)}>取消</Button>
            <Button disabled={submitting} onClick={handleAssessmentSubmit}>
              {submitting ? '提交中...' : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detailDialogVisible} onOpenChange={setDetailDialogVisible}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>考核详情</DialogTitle>
          </DialogHeader>
          {currentAssessment && (
            <div className="py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">技师</span>
                  <span>{currentAssessment.technicianName}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">考核类型</span>
                  <span>{getTypeLabel(currentAssessment.assessmentType)}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">分数</span>
                  <span>{currentAssessment.score}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">等级</span>
                  <Badge variant={getLevelBadgeVariant(currentAssessment.performanceLevel)}>
                    {currentAssessment.performanceLevel}
                  </Badge>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">考核日期</span>
                  <span>{currentAssessment.assessmentDate}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">考核人</span>
                  <span>{currentAssessment.assessor}</span>
                </div>
                <div className="flex border-b pb-2 col-span-2">
                  <span className="text-gray-500 w-24">备注</span>
                  <span>{currentAssessment.remark || '-'}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
