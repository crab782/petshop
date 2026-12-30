import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, RefreshCw, User, Award, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/Dialog'
import { Label } from '@/components/ui/Label'
import { getTechnicianList, createTechnician, updateTechnician, deleteTechnician, type Technician, type TechnicianCreateRequest } from '@/api/pmsTechnician'

const technicianTypes = [
  { value: 'technician', label: '美容师' },
  { value: 'veterinarian', label: '兽医' },
  { value: 'nurse', label: '护士' }
]

const levelOptions = [
  { value: 'junior', label: '初级' },
  { value: 'intermediate', label: '中级' },
  { value: 'senior', label: '高级' },
  { value: 'expert', label: '专家' }
]

const workStatusOptions = [
  { value: 'active', label: '在职' },
  { value: 'on_leave', label: '休假' },
  { value: 'resigned', label: '离职' }
]

const TechniciansPage: React.FC = () => {
  const [technicians, setTechnicians] = useState<Technician[]>([])
  const [loading, setLoading] = useState(false)
  const [dialogVisible, setDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState('添加技师')
  const [isEdit, setIsEdit] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterLevel, setFilterLevel] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [formData, setFormData] = useState<TechnicianCreateRequest>({
    employeeNo: '',
    name: '',
    gender: 'male',
    technicianType: 'technician',
    phone: '',
    email: '',
    hireDate: new Date().toISOString().split('T')[0],
    level: 'junior',
    commissionRate: 0,
    baseSalary: 0,
    workStatus: 'active',
    specialization: '',
    certificates: '',
    bio: '',
    avatar: ''
  })

  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const updateField = <K extends keyof TechnicianCreateRequest>(field: K, value: TechnicianCreateRequest[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}
    let isValid = true

    if (!formData.employeeNo) {
      errors.employeeNo = '请输入员工编号'
      isValid = false
    }
    if (!formData.name) {
      errors.name = '请输入姓名'
      isValid = false
    }
    if (!formData.phone) {
      errors.phone = '请输入手机号'
      isValid = false
    } else if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
      errors.phone = '请输入正确的手机号'
      isValid = false
    }
    if (!formData.email) {
      errors.email = '请输入邮箱'
      isValid = false
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = '请输入正确的邮箱'
      isValid = false
    }
    if (!formData.hireDate) {
      errors.hireDate = '请选择入职日期'
      isValid = false
    }

    setFormErrors(errors)
    return isValid
  }

  const fetchTechnicians = async () => {
    setLoading(true)
    try {
      const res = await getTechnicianList({
        page: page - 1,
        pageSize,
        name: searchKeyword || undefined,
        technicianType: filterType !== 'all' ? filterType : undefined,
        level: filterLevel !== 'all' ? filterLevel : undefined,
        workStatus: filterStatus !== 'all' ? filterStatus : undefined
      })

      const raw = res as any
      const list = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.data)
          ? raw.data
          : Array.isArray(raw?.data?.data)
            ? raw.data.data
            : []
      const totalCount = typeof raw?.total === 'number'
        ? raw.total
        : typeof raw?.data?.total === 'number'
          ? raw.data.total
          : list.length
      setTechnicians(list)
      setTotal(totalCount)
    } catch (error) {
      toast.error('获取技师列表失败')
      setTechnicians([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }
  const fetchTechniciansRef = useRef(fetchTechnicians)
  fetchTechniciansRef.current = fetchTechnicians

  useEffect(() => {
    fetchTechniciansRef.current()
  }, [page, pageSize, fetchTechniciansRef])

  const handleAdd = () => {
    setIsEdit(false)
    setDialogTitle('添加技师')
    setEditingId(null)
    setFormData({
      employeeNo: '',
      name: '',
      gender: 'male',
      technicianType: 'technician',
      phone: '',
      email: '',
      hireDate: new Date().toISOString().split('T')[0],
      level: 'junior',
      commissionRate: 0,
      baseSalary: 0,
      workStatus: 'active',
      specialization: '',
      certificates: '',
      bio: '',
      avatar: ''
    })
    setFormErrors({})
    setDialogVisible(true)
  }

  const handleEdit = (row: Technician) => {
    setIsEdit(true)
    setDialogTitle('编辑技师')
    setEditingId(row.id)
    setFormData({
      employeeNo: row.employeeNo,
      name: row.name,
      gender: row.gender || 'male',
      technicianType: row.technicianType,
      phone: row.phone,
      email: row.email,
      hireDate: row.hireDate,
      level: row.level,
      commissionRate: row.commissionRate,
      baseSalary: row.baseSalary,
      workStatus: row.workStatus,
      specialization: row.specialization?.join(',') || '',
      certificates: row.certificates?.join(',') || '',
      bio: row.bio || '',
      avatar: row.avatar || ''
    })
    setFormErrors({})
    setDialogVisible(true)
  }

  const handleDelete = async (row: Technician) => {
    if (!confirm(`确定要删除技师"${row.name}"吗？`)) return

    try {
      await deleteTechnician(row.id)
      toast.success('删除成功')
      fetchTechnicians()
    } catch (error) {
      toast.error('删除失败')
    }
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setLoading(true)
    try {
      if (isEdit && editingId) {
        await updateTechnician(editingId, formData)
        toast.success('技师信息更新成功')
      } else {
        await createTechnician(formData)
        toast.success('技师添加成功')
      }

      setDialogVisible(false)
      fetchTechnicians()
    } catch (error) {
      toast.error(isEdit ? '更新技师信息失败' : '添加技师失败')
    } finally {
      setLoading(false)
    }
  }

  const resetFilters = () => {
    setSearchKeyword('')
    setFilterType('all')
    setFilterLevel('all')
    setFilterStatus('all')
    setPage(1)
    fetchTechnicians()
  }

  const handleSearch = () => {
    setPage(1)
    fetchTechnicians()
  }

  const stats = useMemo(() => {
    const total = technicians.length
    const active = technicians.filter(t => t.workStatus === 'active').length
    const avgRating = technicians.length > 0
      ? technicians.reduce((sum, t) => sum + t.avgRating, 0) / technicians.length
      : 0
    const totalServices = technicians.reduce((sum, t) => sum + t.totalServices, 0)
    const totalRevenue = technicians.reduce((sum, t) => sum + t.totalRevenue, 0)

    return { total, active, avgRating: avgRating.toFixed(1), totalServices, totalRevenue }
  }, [technicians])

  const getTechnicianTypeLabel = (type: string) => {
    return technicianTypes.find(t => t.value === type)?.label || type
  }

  const getLevelLabel = (level: string) => {
    return levelOptions.find(l => l.value === level)?.label || level
  }

  const getWorkStatusLabel = (status: string) => {
    return workStatusOptions.find(s => s.value === status)?.label || status
  }

  const getWorkStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      active: 'default',
      on_leave: 'secondary',
      resigned: 'destructive'
    }
    return map[status] || 'secondary'
  }

  const formatDate = (date: string) => {
    if (!date) return '-'
    return new Date(date).toLocaleDateString('zh-CN')
  }

  const formatCurrency = (amount: number) => {
    return `¥${amount.toLocaleString()}`
  }

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-gray-500">总技师数</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <User className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.active}</div>
                <div className="text-sm text-gray-500">在职技师</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                <Award className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.avgRating}</div>
                <div className="text-sm text-gray-500">平均评分</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.totalServices}</div>
                <div className="text-sm text-gray-500">总服务数</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <div className="text-xl font-bold">{formatCurrency(stats.totalRevenue)}</div>
                <div className="text-sm text-gray-500">总收入</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle>技师管理</CardTitle>
            <div className="flex items-center gap-2">
              <Button onClick={handleAdd}>
                <Plus className="w-4 h-4 mr-2" />
                添加技师
              </Button>
              <Button variant="outline" onClick={fetchTechnicians}>
                <RefreshCw className="w-4 h-4 mr-2" />
                刷新
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-6">
            <Input value={searchKeyword} onChange={(e) => setSearchKeyword(e.target.value)} placeholder="搜索姓名/员工编号" className="w-48" onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="技师类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                {technicianTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterLevel} onValueChange={setFilterLevel}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="等级" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部等级</SelectItem>
                {levelOptions.map(level => (
                  <SelectItem key={level.value} value={level.value}>{level.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                {workStatusOptions.map(status => (
                  <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={handleSearch}>搜索</Button>
            <Button variant="outline" onClick={resetFilters}>重置</Button>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">头像</TableHead>
                  <TableHead className="w-24">员工编号</TableHead>
                  <TableHead className="w-24">姓名</TableHead>
                  <TableHead className="w-24">类型</TableHead>
                  <TableHead className="w-20">等级</TableHead>
                  <TableHead className="w-28">手机号</TableHead>
                  <TableHead className="w-20">评分</TableHead>
                  <TableHead className="w-24">服务数</TableHead>
                  <TableHead className="w-28">总收入</TableHead>
                  <TableHead className="w-20">状态</TableHead>
                  <TableHead className="w-28">入职日期</TableHead>
                  <TableHead className="w-32">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {technicians.map(row => (
                  <TableRow key={row.id}>
                    <TableCell>
                      {row.avatar ? (
                        <img src={row.avatar} alt={row.name} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                          <User className="w-5 h-5 text-gray-400" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>{row.employeeNo}</TableCell>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{getTechnicianTypeLabel(row.technicianType)}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{getLevelLabel(row.level)}</Badge>
                    </TableCell>
                    <TableCell>{row.phone}</TableCell>
                    <TableCell>
                      <span className="font-bold text-yellow-600">{row.avgRating.toFixed(1)}</span>
                    </TableCell>
                    <TableCell>{row.totalServices}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(row.totalRevenue)}</TableCell>
                    <TableCell>
                      <Badge variant={getWorkStatusVariant(row.workStatus)}>
                        {getWorkStatusLabel(row.workStatus)}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(row.hireDate)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(row)}>
                          <Edit className="w-4 h-4 mr-1" />
                          编辑
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleDelete(row)}>
                          <Trash2 className="w-4 h-4 mr-1" />
                          删除
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {technicians.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={12} className="text-center py-8 text-gray-500">暂无技师数据</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">共 {total} 条记录</div>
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
              <Button variant="outline" size="sm" disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(prev => prev + 1)}>
                下一页
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogDescription>请填写技师的详细信息</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>员工编号 <span className="text-red-500">*</span></Label>
                <Input value={formData.employeeNo} onChange={(e) => updateField('employeeNo', e.target.value)} placeholder="请输入员工编号" className={formErrors.employeeNo ? 'border-red-500' : ''} />
                {formErrors.employeeNo && <p className="text-xs text-red-500">{formErrors.employeeNo}</p>}
              </div>
              <div className="space-y-2">
                <Label>姓名 <span className="text-red-500">*</span></Label>
                <Input value={formData.name} onChange={(e) => updateField('name', e.target.value)} placeholder="请输入姓名" className={formErrors.name ? 'border-red-500' : ''} />
                {formErrors.name && <p className="text-xs text-red-500">{formErrors.name}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>性别</Label>
                <Select value={formData.gender} onValueChange={(v) => updateField('gender', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">男</SelectItem>
                    <SelectItem value="female">女</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>技师类型 <span className="text-red-500">*</span></Label>
                <Select value={formData.technicianType} onValueChange={(v) => updateField('technicianType', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {technicianTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>手机号 <span className="text-red-500">*</span></Label>
                <Input value={formData.phone} onChange={(e) => updateField('phone', e.target.value)} placeholder="请输入手机号" className={formErrors.phone ? 'border-red-500' : ''} />
                {formErrors.phone && <p className="text-xs text-red-500">{formErrors.phone}</p>}
              </div>
              <div className="space-y-2">
                <Label>邮箱 <span className="text-red-500">*</span></Label>
                <Input value={formData.email} onChange={(e) => updateField('email', e.target.value)} placeholder="请输入邮箱" className={formErrors.email ? 'border-red-500' : ''} />
                {formErrors.email && <p className="text-xs text-red-500">{formErrors.email}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>入职日期 <span className="text-red-500">*</span></Label>
                <Input value={formData.hireDate} onChange={(e) => updateField('hireDate', e.target.value)} type="date" className={formErrors.hireDate ? 'border-red-500' : ''} />
                {formErrors.hireDate && <p className="text-xs text-red-500">{formErrors.hireDate}</p>}
              </div>
              <div className="space-y-2">
                <Label>等级</Label>
                <Select value={formData.level} onValueChange={(v) => updateField('level', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {levelOptions.map(level => (
                      <SelectItem key={level.value} value={level.value}>{level.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>提成比例 (%)</Label>
                <Input value={formData.commissionRate} onChange={(e) => updateField('commissionRate', Number(e.target.value))} type="number" min={0} max={100} step={0.1} />
              </div>
              <div className="space-y-2">
                <Label>基本工资</Label>
                <Input value={formData.baseSalary} onChange={(e) => updateField('baseSalary', Number(e.target.value))} type="number" min={0} step={100} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>工作状态</Label>
                <Select value={formData.workStatus} onValueChange={(v) => updateField('workStatus', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {workStatusOptions.map(status => (
                      <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>头像 URL</Label>
                <Input value={formData.avatar} onChange={(e) => updateField('avatar', e.target.value)} placeholder="请输入头像 URL" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>专业技能 (逗号分隔)</Label>
              <Input value={formData.specialization} onChange={(e) => updateField('specialization', e.target.value)} placeholder="如：宠物美容,宠物护理,宠物训练" />
            </div>

            <div className="space-y-2">
              <Label>资质证书 (逗号分隔)</Label>
              <Input value={formData.certificates} onChange={(e) => updateField('certificates', e.target.value)} placeholder="如：宠物美容师证书,兽医资格证" />
            </div>

            <div className="space-y-2">
              <Label>个人简介</Label>
              <textarea value={formData.bio} onChange={(e) => updateField('bio', e.target.value)} placeholder="请输入个人简介" rows={3} className="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400" />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button disabled={loading} onClick={handleSave}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default TechniciansPage
