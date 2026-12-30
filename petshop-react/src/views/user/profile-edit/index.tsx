import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Camera, ChevronLeft, Mail, Phone, User as UserIcon } from 'lucide-react'
import { getUserInfo, updateUserInfo } from '@/api/auth'
import { uploadFile } from '@/api/upload'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { cn } from '@/lib/utils'
import { useUserStore } from '@/stores/user'

interface ProfileForm {
  username: string
  email: string
  phone: string
  avatar: string
}

type FormErrors = Partial<Record<'username' | 'email' | 'phone', string>>

const ProfileEditPage = () => {
  const navigate = useNavigate()
  const userStore = useUserStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [form, setForm] = useState<ProfileForm>({
    username: '',
    email: '',
    phone: '',
    avatar: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})

  const fetchUserInfo = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getUserInfo()
      if (res) {
        setForm({
          username: res.username || '',
          email: res.email || '',
          phone: res.phone || '',
          avatar: res.avatar || '',
        })
      }
    } catch (error) {
      const err = error as Error
      toast.error(err?.message || '获取用户信息失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchUserInfo()
  }, [fetchUserInfo])

  const validateField = (field: 'username' | 'email' | 'phone', value: string): string => {
    if (field === 'username') {
      if (!value.trim()) return '请输入用户名'
      if (value.trim().length < 2 || value.trim().length > 20) return '用户名长度为 2-20 个字符'
    }
    if (field === 'email') {
      if (!value.trim()) return '请输入邮箱'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return '请输入正确的邮箱格式'
    }
    if (field === 'phone') {
      if (!value.trim()) return '请输入手机号'
      if (!/^1[3-9]\d{9}$/.test(value.trim())) return '请输入正确的手机号'
    }
    return ''
  }

  const handleBlur = (field: 'username' | 'email' | 'phone') => {
    const message = validateField(field, form[field])
    setErrors((prev) => ({ ...prev, [field]: message || undefined }))
  }

  const validateForm = () => {
    const nextErrors: FormErrors = {
      username: validateField('username', form.username) || undefined,
      email: validateField('email', form.email) || undefined,
      phone: validateField('phone', form.phone) || undefined,
    }
    setErrors(nextErrors)
    return !nextErrors.username && !nextErrors.email && !nextErrors.phone
  }

  const triggerAvatarSelect = () => {
    fileInputRef.current?.click()
  }

  const handleAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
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
      const result = await uploadFile(file, 'avatars')
      if (!result?.url) {
        toast.error('头像上传失败，请稍后重试')
        return
      }
      setForm((prev) => ({ ...prev, avatar: result.url }))
      toast.success('头像上传成功，保存后生效')
    } catch (error) {
      console.error('头像上传失败:', error)
      toast.error('头像上传失败，请稍后重试')
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async () => {
    if (!validateForm()) {
      toast.warning('请完善表单信息')
      return
    }
    setSaving(true)
    try {
      await updateUserInfo({
        username: form.username.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        avatar: form.avatar,
      })
      userStore.updateUserInfo({
        username: form.username.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        avatar: form.avatar,
      })
      toast.success('保存成功')
      navigate('/user/profile')
    } catch (error) {
      const err = error as Error
      toast.error(err?.message || '保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate('/user/profile')
  }

  return (
    <div className="profile-edit mx-auto max-w-[600px] p-5">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={handleCancel} aria-label="返回个人中心">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h1 className="m-0 text-2xl font-bold text-gray-800">编辑资料</h1>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <span className="font-semibold">头像上传</span>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-5 py-5">
            <Avatar className="h-[120px] w-[120px] border-2 border-gray-200 text-4xl">
              <AvatarImage src={form.avatar} alt="头像" />
              <AvatarFallback>
                <UserIcon className="h-12 w-12 text-gray-400" />
              </AvatarFallback>
            </Avatar>
            <input
              ref={fileInputRef}
              className="hidden"
              id="avatar-upload"
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
            />
            <Button className="flex items-center gap-2" variant="outline" loading={uploading} onClick={triggerAvatarSelect}>
              <Camera className="h-4 w-4" />
              选择图片
            </Button>
            <p className="m-0 text-xs text-gray-400">支持 jpg、png 格式，建议尺寸 200x200 像素</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <span className="font-semibold">个人资料</span>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-sm text-gray-500">加载中...</div>
          ) : (
            <div className="profile-form max-w-[400px] space-y-5">
              <div className="form-item">
                <Label className="mb-2">
                  用户名 <span className="text-red-500">*</span>
                </Label>
                <Input
                  placeholder="请输入用户名"
                  maxLength={20}
                  value={form.username}
                  className={cn(errors.username && 'border-red-500')}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  onBlur={() => handleBlur('username')}
                />
                {errors.username && <p className="mt-1 text-xs text-red-500">{errors.username}</p>}
              </div>

              <div className="form-item">
                <Label className="mb-2">
                  手机号 <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="请输入手机号"
                    maxLength={11}
                    value={form.phone}
                    className={cn('pl-9', errors.phone && 'border-red-500')}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    onBlur={() => handleBlur('phone')}
                  />
                </div>
                {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
              </div>

              <div className="form-item">
                <Label className="mb-2">
                  邮箱 <span className="text-red-500">*</span>
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="请输入邮箱"
                    maxLength={100}
                    value={form.email}
                    className={cn('pl-9', errors.email && 'border-red-500')}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    onBlur={() => handleBlur('email')}
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
              </div>

              <div className="flex gap-3 pt-4">
                <Button loading={saving} onClick={handleSave}>
                  保存
                </Button>
                <Button variant="outline" onClick={handleCancel}>
                  取消
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ProfileEditPage
