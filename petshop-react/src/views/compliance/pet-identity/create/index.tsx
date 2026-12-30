import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Save, Upload } from 'lucide-react'
import {
  getPetIdentityDetail,
  createPetIdentity,
  updatePetIdentity,
} from '@/api/compliance/pet-identity'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'

const defaultForm = {
  name: '',
  type: '',
  breed: '',
  age: 0,
  gender: 'male',
  color: '',
  weight: 0,
  healthStatus: 'healthy',
  sterilizationStatus: false,
  description: '',
  avatar: '',
}

export default function PetIdentityCreatePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const id = searchParams.get('id')
  const isEdit = Boolean(id)

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<any>({ ...defaultForm })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!id) return
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const res: any = await getPetIdentityDetail(id)
        if (!active || !res) return
        setForm({
          name: res.name || '',
          type: res.type || '',
          breed: res.breed || '',
          age: Number(res.age ?? 0),
          gender: res.gender || 'male',
          color: res.color || '',
          weight: Number(res.weight ?? 0),
          healthStatus: res.healthStatus || 'healthy',
          sterilizationStatus: Boolean(res.sterilizationStatus ?? res.neutered),
          description: res.description || '',
          avatar: res.avatar || '',
        })
      } catch {
        toast.error('加载宠物身份详情失败')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [id])

  const validate = () => {
    const next: Record<string, string> = {}
    if (!form.name || form.name.length > 50) next.name = '请输入宠物名称（1-50个字符）'
    if (!form.type) next.type = '请选择宠物类型'
    if (!form.breed) next.breed = '请输入宠物品种'
    else if (form.breed.length > 50) next.breed = '品种长度不能超过50个字符'
    if (form.age === '' || Number.isNaN(Number(form.age)) || Number(form.age) < 0) next.age = '请输入合法的年龄（月）'
    if (!form.gender) next.gender = '请选择宠物性别'
    if (!form.color) next.color = '请输入宠物颜色'
    else if (form.color.length > 50) next.color = '颜色长度不能超过50个字符'
    if (form.weight === '' || Number.isNaN(Number(form.weight)) || Number(form.weight) < 0) next.weight = '请输入合法的体重（kg）'
    if (!form.healthStatus) next.healthStatus = '请选择健康状态'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.warning('请选择图片文件')
      return
    }
    if (file.size / 1024 / 1024 > 2) {
      toast.warning('图片大小不能超过 2MB')
      return
    }
    const reader = new FileReader()
    reader.onload = () => setForm((prev: any) => ({ ...prev, avatar: String(reader.result || '') }))
    reader.readAsDataURL(file)
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        type: form.type,
        breed: form.breed.trim(),
        age: Number(form.age) || 0,
        gender: form.gender,
        color: form.color.trim(),
        weight: Number(form.weight) || 0,
        healthStatus: form.healthStatus,
        sterilizationStatus: Boolean(form.sterilizationStatus),
        description: form.description,
        avatar: form.avatar,
      }
      if (isEdit && id) {
        await updatePetIdentity(id, payload)
        toast.success('保存成功')
      } else {
        await createPetIdentity(payload)
        toast.success('创建成功')
      }
      navigate('/admin/compliance/pet-identity')
    } catch {
      toast.error(isEdit ? '保存失败' : '创建失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{isEdit ? '编辑宠物身份' : '录入宠物身份'}</CardTitle>
            <Button variant="outline" onClick={() => navigate('/admin/compliance/pet-identity')}><ArrowLeft className="mr-2 h-4 w-4" /> 返回列表</Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-muted-foreground">加载中...</div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>宠物名称</Label>
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="请输入宠物名称" />
                  {errors.name && <div className="text-sm text-destructive">{errors.name}</div>}
                </div>
                <div className="space-y-2">
                  <Label>宠物类型</Label>
                  <Select value={form.type || 'none'} onValueChange={(v) => setForm({ ...form, type: v === 'none' ? '' : v })}>
                    <SelectTrigger><SelectValue placeholder="请选择宠物类型" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">请选择</SelectItem>
                      <SelectItem value="猫">猫</SelectItem>
                      <SelectItem value="狗">狗</SelectItem>
                      <SelectItem value="其他">其他</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.type && <div className="text-sm text-destructive">{errors.type}</div>}
                </div>
                <div className="space-y-2">
                  <Label>品种</Label>
                  <Input value={form.breed} onChange={(e) => setForm({ ...form, breed: e.target.value })} maxLength={50} placeholder="请输入宠物品种" />
                  {errors.breed && <div className="text-sm text-destructive">{errors.breed}</div>}
                </div>
                <div className="space-y-2">
                  <Label>年龄（月）</Label>
                  <Input type="number" min={0} value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
                  {errors.age && <div className="text-sm text-destructive">{errors.age}</div>}
                </div>
                <div className="space-y-2">
                  <Label>性别</Label>
                  <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">公</SelectItem>
                      <SelectItem value="female">母</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.gender && <div className="text-sm text-destructive">{errors.gender}</div>}
                </div>
                <div className="space-y-2">
                  <Label>毛色</Label>
                  <Input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} maxLength={50} placeholder="请输入毛色" />
                  {errors.color && <div className="text-sm text-destructive">{errors.color}</div>}
                </div>
                <div className="space-y-2">
                  <Label>体重（kg）</Label>
                  <Input type="number" min={0} step="0.1" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
                  {errors.weight && <div className="text-sm text-destructive">{errors.weight}</div>}
                </div>
                <div className="space-y-2">
                  <Label>健康状态</Label>
                  <Select value={form.healthStatus} onValueChange={(v) => setForm({ ...form, healthStatus: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="healthy">健康</SelectItem>
                      <SelectItem value="sick">患病</SelectItem>
                      <SelectItem value="recovering">康复中</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.healthStatus && <div className="text-sm text-destructive">{errors.healthStatus}</div>}
                </div>
                <div className="space-y-2">
                  <Label>绝育状态</Label>
                  <Select value={form.sterilizationStatus ? 'true' : 'false'} onValueChange={(v) => setForm({ ...form, sterilizationStatus: v === 'true' })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="false">未绝育</SelectItem>
                      <SelectItem value="true">已绝育</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>宠物描述</Label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={500} className="min-h-[100px] w-full rounded-md border p-2 text-sm" placeholder="请输入宠物描述（可选）" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>宠物头像</Label>
                <div className="flex items-center gap-4">
                  {form.avatar ? (
                    <img src={form.avatar} alt="宠物头像" className="h-20 w-20 rounded-lg border object-cover" />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-lg border bg-muted text-xs text-muted-foreground">暂无图片</div>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm">
                    <Upload className="h-4 w-4" /> 上传头像
                    <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                  </label>
                  {form.avatar && <Button variant="outline" onClick={() => setForm({ ...form, avatar: '' })}>移除</Button>}
                </div>
                <div className="text-xs text-muted-foreground">支持常见图片格式，大小不超过 2MB；头像以本地数据保存。</div>
              </div>

              <div className="flex gap-4 border-t pt-6">
                <Button onClick={handleSubmit} disabled={saving}><Save className="mr-2 h-4 w-4" /> {saving ? '保存中...' : isEdit ? '保存修改' : '立即创建'}</Button>
                <Button variant="outline" onClick={() => navigate('/admin/compliance/pet-identity')}>取消</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
