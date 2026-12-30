import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Box,
  Edit,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Star,
  Ticket,
  Upload,
  User,
} from 'lucide-react'
import { changePassword, getUserInfo, logout as logoutApi, updateUserInfo } from '@/api/auth'
import { getHomeStats, type HomeStats } from '@/api/user'
import { uploadFile } from '@/api/upload'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { useUserStore } from '@/stores/user'

interface ProfileState {
  id: number
  username: string
  email: string
  phone: string
  avatar: string
  role: string
}

const quickActions = [
  { title: '编辑个人资料', icon: Edit, route: '/user/profile/edit' },
  { title: '管理宠物', icon: Box, route: '/user/pets' },
  { title: '查看订单', icon: Ticket, route: '/user/orders' },
  { title: '查看评价', icon: Star, route: '/user/reviews/my' },
]

const securitySettings = [
  { title: '修改密码', description: '定期修改密码，保障账户安全' },
  { title: '绑定手机号', description: '绑定手机号，增强账户安全性' },
  { title: '绑定邮箱', description: '绑定邮箱，用于找回密码' },
]

const UserProfilePage = () => {
  const navigate = useNavigate()
  const userStore = useUserStore()

  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [profile, setProfile] = useState<ProfileState>({
    id: 0,
    username: '',
    email: '',
    phone: '',
    avatar: '',
    role: '',
  })
  const [stats, setStats] = useState<HomeStats | null>(null)

  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showOldPassword, setShowOldPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordSubmitting, setPasswordSubmitting] = useState(false)

  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const fetchUserInfo = useCallback(async () => {
    setLoading(true)
    try {
      const userData = await getUserInfo()
      if (userData) {
        setProfile({
          id: userData.id,
          username: userData.username || '',
          email: userData.email || '',
          phone: userData.phone || '',
          avatar: userData.avatar || '',
          role: userData.role || '',
        })
        userStore.setUserInfo(userData)
      }
    } catch (error) {
      const err = error as Error
      toast.error(err?.message || '获取用户信息失败')
    } finally {
      setLoading(false)
    }
  }, [userStore])

  const fetchStats = useCallback(async () => {
    try {
      const res = await getHomeStats()
      if (res) setStats(res)
    } catch (error) {
      console.error('获取统计信息失败:', error)
    }
  }, [])

  useEffect(() => {
    void fetchUserInfo()
    void fetchStats()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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
      await updateUserInfo({ avatar: result.url })
      setProfile((prev) => ({ ...prev, avatar: result.url }))
      userStore.updateUserInfo({ avatar: result.url })
      toast.success('头像更新成功')
      await fetchUserInfo()
    } catch (error) {
      console.error('头像上传失败:', error)
      toast.error('头像上传失败，请稍后重试')
    } finally {
      setUploading(false)
    }
  }

  const handlePasswordSubmit = async () => {
    if (!oldPassword) {
      toast.warning('请输入原密码')
      return
    }
    if (oldPassword.length < 6) {
      toast.warning('密码长度至少 6 位')
      return
    }
    if (!newPassword) {
      toast.warning('请输入新密码')
      return
    }
    if (newPassword.length < 6) {
      toast.warning('新密码长度至少 6 位')
      return
    }
    if (confirmPassword !== newPassword) {
      toast.warning('两次输入的密码不一致')
      return
    }
    setPasswordSubmitting(true)
    try {
      await changePassword({ oldPassword, newPassword })
      toast.success('密码修改成功')
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (error) {
      const err = error as Error
      toast.error(err?.message || '密码修改失败')
    } finally {
      setPasswordSubmitting(false)
    }
  }

  const handleLogoutConfirm = async () => {
    setLoggingOut(true)
    try {
      await logoutApi()
    } catch (error) {
      console.error('退出登录接口调用失败:', error)
    } finally {
      userStore.logout()
      setLoggingOut(false)
      setLogoutDialogOpen(false)
      toast.success('已退出登录')
      navigate('/login')
    }
  }

  return (
    <div className="user-profile min-h-screen p-5">
      <div className="mb-10 pt-5 text-center">
        <h1 className="mb-3 text-3xl font-bold text-gray-800">个人中心</h1>
        <p className="text-base text-gray-600">管理您的个人信息和设置</p>
      </div>
      <div className="container mx-auto max-w-[1200px]">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
          <div className="flex flex-col gap-6">
            <Card className="rounded-lg shadow-sm transition-shadow hover:shadow-md">
              <CardHeader className="border-b bg-gray-50 px-5 py-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-bold text-gray-800">个人资料</CardTitle>
                  <Button className="rounded-full" size="sm" onClick={() => navigate('/user/profile/edit')}>
                    编辑
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {loading ? (
                  <div className="py-6 text-center text-sm text-gray-500">加载中...</div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <Label>用户名</Label>
                      <Input value={profile.username} disabled placeholder="暂无用户名" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label>邮箱</Label>
                      <Input value={profile.email} disabled placeholder="暂无邮箱" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label>手机号</Label>
                      <Input value={profile.phone} disabled placeholder="暂无手机号" />
                    </div>
                    {stats && (
                      <div className="grid grid-cols-3 gap-3 pt-2 text-center">
                        <div className="rounded-lg bg-gray-50 p-3">
                          <div className="text-xl font-bold text-gray-800">{stats.petCount ?? 0}</div>
                          <div className="text-xs text-gray-500">我的宠物</div>
                        </div>
                        <div className="rounded-lg bg-gray-50 p-3">
                          <div className="text-xl font-bold text-gray-800">{stats.pendingAppointments ?? 0}</div>
                          <div className="text-xs text-gray-500">待处理预约</div>
                        </div>
                        <div className="rounded-lg bg-gray-50 p-3">
                          <div className="text-xl font-bold text-gray-800">{stats.reviewCount ?? 0}</div>
                          <div className="text-xs text-gray-500">我的评价</div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-lg shadow-sm transition-shadow hover:shadow-md">
              <CardHeader className="border-b bg-gray-50 px-5 py-4">
                <CardTitle className="text-lg font-bold text-gray-800">快捷操作</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {quickActions.map((action) => (
                    <div
                      key={action.title}
                      className="flex cursor-pointer flex-col items-center gap-3 rounded-lg bg-gray-50 p-5 transition-all hover:-translate-y-1 hover:bg-blue-50"
                      onClick={() => navigate(action.route)}
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500 text-white">
                        <action.icon className="h-6 w-6" />
                      </div>
                      <div className="text-center text-sm font-medium text-gray-800">{action.title}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-lg shadow-sm transition-shadow hover:shadow-md">
              <CardHeader className="border-b bg-gray-50 px-5 py-4">
                <CardTitle className="text-lg font-bold text-gray-800">安全设置</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex flex-col">
                  {securitySettings.map((setting, index) => (
                    <div
                      key={setting.title}
                      className={`flex items-center justify-between py-4 ${
                        index < securitySettings.length - 1 ? 'border-b border-gray-100' : ''
                      }`}
                    >
                      <div className="flex-1">
                        <h4 className="mb-1 text-base font-medium text-gray-800">{setting.title}</h4>
                        <p className="text-sm text-gray-600">{setting.description}</p>
                      </div>
                      <Button
                        className="rounded-full"
                        variant="outline"
                        size="sm"
                        onClick={() => navigate('/user/profile/edit')}
                      >
                        前往设置
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-lg shadow-sm transition-shadow hover:shadow-md">
              <CardHeader className="border-b bg-gray-50 px-5 py-4">
                <div className="flex items-center gap-2">
                  <Lock className="h-5 w-5 text-gray-600" />
                  <CardTitle className="text-lg font-bold text-gray-800">修改密码</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label>
                      原密码 <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        type={showOldPassword ? 'text' : 'password'}
                        placeholder="请输入原密码"
                        className="rounded-lg pr-10"
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                      />
                      <button
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        type="button"
                        onClick={() => setShowOldPassword((v) => !v)}
                      >
                        {showOldPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>
                      新密码 <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        type={showNewPassword ? 'text' : 'password'}
                        placeholder="请输入新密码"
                        className="rounded-lg pr-10"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                      <button
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        type="button"
                        onClick={() => setShowNewPassword((v) => !v)}
                      >
                        {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>
                      确认密码 <span className="text-red-500">*</span>
                    </Label>
                    <div className="relative">
                      <Input
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="请再次输入新密码"
                        className="rounded-lg pr-10"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                      <button
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        type="button"
                        onClick={() => setShowConfirmPassword((v) => !v)}
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Button className="rounded-full" loading={passwordSubmitting} onClick={handlePasswordSubmit}>
                      确认修改
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col gap-6">
            <Card className="rounded-lg shadow-sm transition-shadow hover:shadow-md">
              <CardHeader className="border-b bg-gray-50 px-5 py-4">
                <CardTitle className="text-lg font-bold text-gray-800">头像设置</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex flex-col items-center gap-6 py-4">
                  <Avatar className="h-[140px] w-[140px] text-4xl shadow-lg">
                    <AvatarImage src={profile.avatar} alt={profile.username} />
                    <AvatarFallback>
                      <User className="h-16 w-16 text-gray-400" />
                    </AvatarFallback>
                  </Avatar>
                  <input
                    ref={fileInputRef}
                    className="hidden"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                  />
                  <Button className="rounded-full" loading={uploading} onClick={triggerAvatarSelect}>
                    <Upload className="mr-2 h-4 w-4" />
                    上传头像
                  </Button>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-lg shadow-sm transition-shadow hover:shadow-md">
              <CardContent className="p-6">
                <Button
                  className="w-full rounded-full"
                  variant="destructive"
                  size="lg"
                  onClick={() => setLogoutDialogOpen(true)}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  退出登录
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader>
            <DialogTitle>退出登录</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">确定要退出当前账号吗？</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLogoutDialogOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" loading={loggingOut} onClick={handleLogoutConfirm}>
              确定退出
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default UserProfilePage
