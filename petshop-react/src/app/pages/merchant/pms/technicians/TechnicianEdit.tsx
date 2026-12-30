import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface TechnicianForm {
  employeeNo: string
  name: string
  gender: string
  technicianType: string
  phone: string
  email: string
  hireDate: string
  level: string
  commissionRate: number
  baseSalary: number
  workStatus: string
  specialization: string[]
  certificates: string[]
  bio: string
  avatar: string
}

export default function TechnicianEdit() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [submitting, setSubmitting] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState('')
  const [portfolioFiles, setPortfolioFiles] = useState<{ file: File; preview: string }[]>([])

  const rawId = searchParams.get('id')
  const technicianId = rawId ? Number(rawId) : null
  const hasValidTechnicianId = technicianId !== null && Number.isFinite(technicianId) && technicianId > 0
  const isEdit = !!rawId

  const [form, setForm] = useState<TechnicianForm>({
    employeeNo: '',
    name: '',
    gender: 'male',
    technicianType: 'technician',
    phone: '',
    email: '',
    hireDate: '',
    level: 'junior',
    commissionRate: 10,
    baseSalary: 3000,
    workStatus: 'active',
    specialization: [],
    certificates: [],
    bio: '',
    avatar: ''
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (isEdit && !hasValidTechnicianId) {
      toast.error('技师ID无效')
      navigate('/merchant/pms/technicians')
    }
  }, [isEdit, hasValidTechnicianId, navigate])

  const specializationOptions = [
    { value: 'grooming', label: '宠物美容' },
    { value: 'medical', label: '宠物医疗' },
    { value: 'care', label: '宠物护理' },
    { value: 'training', label: '宠物训练' },
    { value: 'nutrition', label: '宠物营养' },
    { value: 'surgery', label: '外科手术' },
    { value: 'tcm', label: '中兽医' },
    { value: 'dermatology', label: '皮肤病' }
  ]

  const certificateOptions = [
    { value: 'groomer_cert', label: '宠物美容师资格证' },
    { value: 'vet_license', label: '执业兽医资格证' },
    { value: 'care_cert', label: '宠物护理师证' },
    { value: 'trainer_cert', label: '宠物训练师证' },
    { value: 'nutritionist_cert', label: '动物营养师证' }
  ]

  const toggleSpecialization = (value: string) => {
    setForm(prev => ({
      ...prev,
      specialization: prev.specialization.includes(value)
        ? prev.specialization.filter(s => s !== value)
        : [...prev.specialization, value]
    }))
  }

  const toggleCertificate = (value: string) => {
    setForm(prev => ({
      ...prev,
      certificates: prev.certificates.includes(value)
        ? prev.certificates.filter(c => c !== value)
        : [...prev.certificates, value]
    }))
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    if (file.size > 2 * 1024 * 1024) {
      toast.error('图片大小不能超过 2MB')
      return
    }
    
    const reader = new FileReader()
    reader.onload = (event) => {
      const result = event.target?.result as string
      setAvatarUrl(result)
      setForm(prev => ({ ...prev, avatar: result }))
    }
    reader.readAsDataURL(file)
  }

  const handlePortfolioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    
    const remaining = 9 - portfolioFiles.length
    const filesToAdd = Array.from(files).slice(0, remaining)
    
    filesToAdd.forEach(file => {
      const reader = new FileReader()
      reader.onload = (event) => {
        setPortfolioFiles(prev => [...prev, {
          file,
          preview: event.target?.result as string
        }])
      }
      reader.readAsDataURL(file)
    })
    
    e.target.value = ''
  }

  const removePortfolio = (index: number) => {
    setPortfolioFiles(prev => prev.filter((_, i) => i !== index))
  }

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    
    if (!form.employeeNo || form.employeeNo.length < 3 || form.employeeNo.length > 20) {
      newErrors.employeeNo = '长度在 3 到 20 个字符'
    }
    if (!form.name || form.name.length < 2 || form.name.length > 50) {
      newErrors.name = '长度在 2 到 50 个字符'
    }
    if (!form.phone || !/^1[3-9]\d{9}$/.test(form.phone)) {
      newErrors.phone = '请输入正确的手机号'
    }
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = '请输入正确的邮箱格式'
    }
    if (!form.hireDate) {
      newErrors.hireDate = '请选择入职日期'
    }
    if (!form.level) {
      newErrors.level = '请选择技能等级'
    }
    if (form.commissionRate === null || form.commissionRate === undefined) {
      newErrors.commissionRate = '请输入佣金比例'
    }
    if (form.baseSalary === null || form.baseSalary === undefined) {
      newErrors.baseSalary = '请输入基本工资'
    }
    if (!form.workStatus) {
      newErrors.workStatus = '请选择状态'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return

    setSubmitting(true)
    try {
      toast.success(isEdit ? '更新成功' : '创建成功')
      navigate('/merchant/pms/technicians')
    } catch (error: any) {
      toast.error(error.message || '操作失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleBack = () => {
    navigate(-1)
  }

  useEffect(() => {
    if (isEdit) {
      // Load technician detail
      setForm(prev => ({
        ...prev,
        employeeNo: 'E001',
        name: '张师傅',
        phone: '13800138000',
        email: 'zhang@example.com'
      }))
    }
  }, [isEdit])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>{isEdit ? '编辑技师' : '添加技师'}</CardTitle>
            <Button variant="outline" onClick={handleBack}>返回</Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label className="mb-2 block">技师类型 <span className="text-red-500">*</span></Label>
              <div className="flex gap-2">
                {['technician', 'veterinarian', 'nurse'].map(type => (
                  <Button
                    key={type}
                    type="button"
                    variant={form.technicianType === type ? 'default' : 'outline'}
                    onClick={() => setForm(prev => ({ ...prev, technicianType: type }))}
                  >
                    {{ technician: '技师', veterinarian: '兽医', nurse: '护士' }[type]}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="employeeNo" className="mb-2 block">工号 <span className="text-red-500">*</span></Label>
                <Input
                  id="employeeNo"
                  value={form.employeeNo}
                  onChange={(e) => setForm(prev => ({ ...prev, employeeNo: e.target.value }))}
                  placeholder="请输入工号"
                  className={errors.employeeNo ? 'border-red-500' : ''}
                />
                {errors.employeeNo && <p className="text-red-500 text-sm mt-1">{errors.employeeNo}</p>}
              </div>
              <div>
                <Label htmlFor="name" className="mb-2 block">姓名 <span className="text-red-500">*</span></Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="请输入姓名"
                  className={errors.name ? 'border-red-500' : ''}
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="mb-2 block">性别 <span className="text-red-500">*</span></Label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value="male"
                      checked={form.gender === 'male'}
                      onChange={(e) => setForm(prev => ({ ...prev, gender: e.target.value }))}
                      className="w-4 h-4"
                    />
                    <span>男</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      value="female"
                      checked={form.gender === 'female'}
                      onChange={(e) => setForm(prev => ({ ...prev, gender: e.target.value }))}
                      className="w-4 h-4"
                    />
                    <span>女</span>
                  </label>
                </div>
              </div>
              <div>
                <Label htmlFor="phone" className="mb-2 block">联系电话 <span className="text-red-500">*</span></Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="请输入联系电话"
                  className={errors.phone ? 'border-red-500' : ''}
                />
                {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email" className="mb-2 block">邮箱 <span className="text-red-500">*</span></Label>
                <Input
                  id="email"
                  value={form.email}
                  onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="请输入邮箱"
                  className={errors.email ? 'border-red-500' : ''}
                />
                {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
              </div>
              <div>
                <Label htmlFor="hireDate" className="mb-2 block">入职日期 <span className="text-red-500">*</span></Label>
                <Input
                  id="hireDate"
                  type="date"
                  value={form.hireDate}
                  onChange={(e) => setForm(prev => ({ ...prev, hireDate: e.target.value }))}
                  className={errors.hireDate ? 'border-red-500' : ''}
                />
                {errors.hireDate && <p className="text-red-500 text-sm mt-1">{errors.hireDate}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="level" className="mb-2 block">技能等级 <span className="text-red-500">*</span></Label>
                <Select value={form.level} onValueChange={(value) => setForm(prev => ({ ...prev, level: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择技能等级" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="junior">初级</SelectItem>
                    <SelectItem value="intermediate">中级</SelectItem>
                    <SelectItem value="senior">高级</SelectItem>
                    <SelectItem value="expert">专家</SelectItem>
                  </SelectContent>
                </Select>
                {errors.level && <p className="text-red-500 text-sm mt-1">{errors.level}</p>}
              </div>
              <div>
                <Label htmlFor="commissionRate" className="mb-2 block">佣金比例 (%) <span className="text-red-500">*</span></Label>
                <Input
                  id="commissionRate"
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={form.commissionRate}
                  onChange={(e) => setForm(prev => ({ ...prev, commissionRate: Number(e.target.value) }))}
                  className={errors.commissionRate ? 'border-red-500' : ''}
                />
                {errors.commissionRate && <p className="text-red-500 text-sm mt-1">{errors.commissionRate}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="baseSalary" className="mb-2 block">基本工资 <span className="text-red-500">*</span></Label>
                <Input
                  id="baseSalary"
                  type="number"
                  min="0"
                  step="100"
                  value={form.baseSalary}
                  onChange={(e) => setForm(prev => ({ ...prev, baseSalary: Number(e.target.value) }))}
                  className={errors.baseSalary ? 'border-red-500' : ''}
                />
                {errors.baseSalary && <p className="text-red-500 text-sm mt-1">{errors.baseSalary}</p>}
              </div>
              <div>
                <Label htmlFor="workStatus" className="mb-2 block">状态 <span className="text-red-500">*</span></Label>
                <Select value={form.workStatus} onValueChange={(value) => setForm(prev => ({ ...prev, workStatus: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="请选择状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">在职</SelectItem>
                    <SelectItem value="on_leave">休假</SelectItem>
                    <SelectItem value="resigned">离职</SelectItem>
                  </SelectContent>
                </Select>
                {errors.workStatus && <p className="text-red-500 text-sm mt-1">{errors.workStatus}</p>}
              </div>
            </div>

            <div>
              <Label className="mb-2 block">擅长领域</Label>
              <div className="flex flex-wrap gap-2">
                {specializationOptions.map(option => (
                  <label
                    key={option.value}
                    className={`flex items-center gap-2 px-3 py-2 border rounded-md cursor-pointer hover:bg-gray-50 ${
                      form.specialization.includes(option.value) ? 'border-blue-500 bg-blue-50' : ''
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={form.specialization.includes(option.value)}
                      onChange={() => toggleSpecialization(option.value)}
                      className="w-4 h-4"
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <Label className="mb-2 block">资质证书</Label>
              <div className="flex flex-wrap gap-2">
                {certificateOptions.map(option => (
                  <label
                    key={option.value}
                    className={`flex items-center gap-2 px-3 py-2 border rounded-md cursor-pointer hover:bg-gray-50 ${
                      form.certificates.includes(option.value) ? 'border-blue-500 bg-blue-50' : ''
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={form.certificates.includes(option.value)}
                      onChange={() => toggleCertificate(option.value)}
                      className="w-4 h-4"
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="bio" className="mb-2 block">个人简介</Label>
              <textarea
                id="bio"
                value={form.bio}
                onChange={(e) => setForm(prev => ({ ...prev, bio: e.target.value }))}
                rows={4}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入个人简介"
              />
            </div>

            <div>
              <Label className="mb-2 block">头像</Label>
              <div className="flex items-center gap-4">
                <div
                  className="w-40 h-40 border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer hover:border-blue-500 transition-colors"
                  onClick={() => document.getElementById('avatarInput')?.click()}
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} className="w-full h-full object-cover rounded-lg" alt="avatar" />
                  ) : (
                    <Plus className="w-8 h-8 text-gray-400" />
                  )}
                </div>
                <input
                  id="avatarInput"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </div>
              <p className="text-sm text-gray-500 mt-2">支持 JPG/PNG 格式，大小不超过 2MB</p>
            </div>

            <div>
              <Label className="mb-2 block">作品展示</Label>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                {portfolioFiles.map((file, index) => (
                  <div key={index} className="relative group w-24 h-24 border rounded-lg overflow-hidden">
                    <img src={file.preview} className="w-full h-full object-cover" alt={`portfolio-${index}`} />
                    <button
                      type="button"
                      className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                      onClick={() => removePortfolio(index)}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ))}
                {portfolioFiles.length < 9 && (
                  <div
                    className="w-24 h-24 border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer hover:border-blue-500 transition-colors"
                    onClick={() => document.getElementById('portfolioInput')?.click()}
                  >
                    <Plus className="w-6 h-6 text-gray-400" />
                  </div>
                )}
                <input
                  id="portfolioInput"
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handlePortfolioChange}
                />
              </div>
              <p className="text-sm text-gray-500 mt-2">支持 JPG/PNG 格式，最多上传 9 张</p>
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={submitting}>
                {submitting ? '保存中...' : '保存'}
              </Button>
              <Button type="button" variant="outline" onClick={handleBack}>取消</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
