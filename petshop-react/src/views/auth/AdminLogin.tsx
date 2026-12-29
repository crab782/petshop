import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Phone, Lock, PawPrint } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { loginByRole, resolveSafeRedirect } from '@/auth'

/** 对应 Vue views/admin/Login.vue：平台端管理员登录 */
const AdminLogin: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ phone?: string; password?: string }>({})
  const [loading, setLoading] = useState(false)

  const validateForm = (): boolean => {
    const next: { phone?: string; password?: string } = {}
    if (!identifier) next.phone = '请输入用户名或手机号'
    if (!password) next.password = '请输入密码'
    else if (password.length < 6) next.password = '密码至少6个字符'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!validateForm()) return
    setLoading(true)
    try {
      await loginByRole('admin', { loginIdentifier: identifier, password })
      toast.success('登录成功')
      navigate(resolveSafeRedirect(location.search, 'admin'), { replace: true })
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || '登录失败，请检查手机号和密码')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-300 p-5">
      <Card className="w-full max-w-[450px] relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-green-600" />

        <CardHeader className="text-center pb-6">
          <div className="flex items-center justify-center mb-5">
            <PawPrint className="h-9 w-9 mr-2.5 text-green-600" />
            <h1 className="text-xl font-semibold text-foreground">宠物服务平台</h1>
          </div>
          <CardTitle className="text-2xl font-bold">平台端登录</CardTitle>
          <p className="text-sm text-muted-foreground mt-2">欢迎回来，管理员</p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">用户名 / 手机号</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder="请输入用户名或手机号"
                  className={`pl-10 ${errors.phone ? 'border-red-500' : ''}`}
                />
              </div>
              {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80">密码</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  type="password"
                  placeholder="请输入密码"
                  className={`pl-10 ${errors.password ? 'border-red-500' : ''}`}
                />
              </div>
              {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
            </div>

            <Button
              type="submit"
              loading={loading}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3.5"
            >
              {loading ? '登录中...' : '登录'}
            </Button>

            <div className="flex items-center justify-center gap-2 mt-5">
              <span className="text-sm text-muted-foreground">还没有账号？</span>
              <Link to="/admin/register" className="text-sm text-green-600 hover:text-green-700 font-medium hover:underline">
                立即注册
              </Link>
            </div>

            <div className="flex items-center my-5">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="px-3 text-xs text-muted-foreground">或</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <div className="flex items-center justify-center">
              <Link to="/login" className="text-sm text-green-600 hover:text-green-700 font-medium hover:underline">
                用户登录
              </Link>
            </div>
          </form>

          <div className="flex justify-around mt-8 pt-5 border-t">
            {[
              { icon: '👥', label: '用户管理' },
              { icon: '🏪', label: '商家管理' },
              { icon: '⚙️', label: '系统设置' },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-1">
                <span className="text-xl">{item.icon}</span>
                <span className="text-xs text-muted-foreground">{item.label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default AdminLogin
