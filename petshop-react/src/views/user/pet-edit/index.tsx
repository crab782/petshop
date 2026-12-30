import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Upload, Loader2, PawPrint } from 'lucide-react'
import { addPet, getPetById, updatePet, type Pet } from '@/api/user'
import { uploadFile } from '@/api/upload'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'

const PET_TYPES = ['猫', '狗', '鸟', '鱼', '仓鼠', '兔', '其他']

export default function PetEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    type: '',
    breed: '',
    age: '',
    gender: '',
    weight: '',
    avatar: '',
    description: '',
    healthCondition: '',
  })

  useEffect(() => {
    if (!id) return
    const loadPet = async () => {
      setLoading(true)
      try {
        const pet = await getPetById(Number(id))
        if (!pet) {
          toast.error('宠物信息不存在')
          return
        }
        setForm({
          name: pet.name || '',
          type: pet.type || '',
          breed: pet.breed || '',
          age: pet.age != null ? String(pet.age) : '',
          gender: pet.gender || '',
          weight: pet.weight != null ? String(pet.weight) : '',
          avatar: pet.avatar || '',
          description: pet.description || '',
          healthCondition: pet.healthCondition || '',
        })
      } catch {
        toast.error('宠物信息加载失败')
      } finally {
        setLoading(false)
      }
    }
    void loadPet()
  }, [id])

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleUpload = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('请选择图片文件')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('图片大小不能超过 5MB')
      return
    }
    setUploading(true)
    try {
      const res = await uploadFile(file, 'pets')
      const url = res?.url
      if (!url) {
        toast.error('上传失败，未返回图片地址')
        return
      }
      updateField('avatar', url)
      toast.success('头像上传成功')
    } catch {
      toast.error('头像上传失败')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.warning('请输入宠物名称')
      return
    }
    if (!form.type) {
      toast.warning('请选择宠物类型')
      return
    }
    const payload: Omit<Pet, 'id'> = {
      name: form.name.trim(),
      type: form.type,
      breed: form.breed.trim() || undefined,
      age: form.age ? Number(form.age) : undefined,
      gender: form.gender || undefined,
      weight: form.weight ? Number(form.weight) : undefined,
      avatar: form.avatar || undefined,
      description: form.description.trim() || undefined,
      healthCondition: form.healthCondition.trim() || undefined,
    }
    if (form.age && (Number.isNaN(Number(form.age)) || Number(form.age) < 0)) {
      toast.warning('请输入有效的年龄')
      return
    }
    if (form.weight && (Number.isNaN(Number(form.weight)) || Number(form.weight) < 0)) {
      toast.warning('请输入有效的体重')
      return
    }
    setSaving(true)
    try {
      if (isEdit) {
        await updatePet(Number(id), payload)
        toast.success('宠物信息已更新')
      } else {
        await addPet(payload)
        toast.success('宠物添加成功')
      }
      navigate('/user/pets')
    } catch {
      toast.error(isEdit ? '更新宠物失败' : '添加宠物失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-[760px] mx-auto space-y-4">
      <Button variant="ghost" size="sm" onClick={() => navigate('/user/pets')}>
        <ArrowLeft className="w-4 h-4 mr-1" />返回我的宠物
      </Button>

      <Card>
        <CardContent className="p-6">
          <h1 className="text-xl font-bold text-gray-800 mb-5">{isEdit ? '编辑宠物' : '添加宠物'}</h1>
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-gray-100 overflow-hidden flex items-center justify-center shrink-0">
                  {form.avatar ? (
                    <img src={form.avatar} alt="avatar" className="w-full h-full object-cover" />
                  ) : (
                    <PawPrint className="w-8 h-8 text-gray-400" />
                  )}
                </div>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void handleUpload(e.target.files?.[0])}
                  />
                  <Button variant="outline" size="sm" disabled={uploading} onClick={() => fileInputRef.current?.click()}>
                    {uploading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Upload className="w-4 h-4 mr-1" />}
                    {uploading ? '上传中...' : '上传头像'}
                  </Button>
                  <div className="text-xs text-gray-400 mt-1">支持 jpg/png，不超过 5MB</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    宠物名称 <span className="text-red-500">*</span>
                  </label>
                  <Input value={form.name} onChange={(e) => updateField('name', e.target.value)} placeholder="请输入宠物名称" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    宠物类型 <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.type}
                    onChange={(e) => updateField('type', e.target.value)}
                    className="w-full border rounded-md h-10 px-3 text-sm bg-white"
                  >
                    <option value="">请选择类型</option>
                    {PET_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">品种</label>
                  <Input value={form.breed} onChange={(e) => updateField('breed', e.target.value)} placeholder="如 英短、金毛" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">性别</label>
                  <select
                    value={form.gender}
                    onChange={(e) => updateField('gender', e.target.value)}
                    className="w-full border rounded-md h-10 px-3 text-sm bg-white"
                  >
                    <option value="">请选择</option>
                    <option value="male">公</option>
                    <option value="female">母</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">年龄（岁）</label>
                  <Input type="number" min={0} value={form.age} onChange={(e) => updateField('age', e.target.value)} placeholder="如 2" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">体重（kg）</label>
                  <Input type="number" min={0} step="0.1" value={form.weight} onChange={(e) => updateField('weight', e.target.value)} placeholder="如 4.5" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">健康状况</label>
                <Input
                  value={form.healthCondition}
                  onChange={(e) => updateField('healthCondition', e.target.value)}
                  placeholder="如 已绝育、有过敏史等"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">备注描述</label>
                <Textarea value={form.description} onChange={(e) => updateField('description', e.target.value)} rows={3} placeholder="其他需要说明的信息" />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => navigate('/user/pets')}>
                  取消
                </Button>
                <Button onClick={handleSubmit} disabled={saving}>
                  {saving ? '保存中...' : isEdit ? '保存修改' : '添加宠物'}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
