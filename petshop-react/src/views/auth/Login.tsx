import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Lock, Phone, Store, Settings, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { loginByRole, resolveSafeRedirect } from '@/auth'

/** 对应 Vue views/login/Login.vue：用户端手机号登录 */
const Login: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ phone?: string; password?: string }>({})
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const validatePhone = (): boolean => {
    if (!phone) {
      setErrors((prev) => ({ ...prev, phone: '请输入手机号' }))
      return false
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setErrors((prev) => ({ ...prev, phone: '请输入正确的11位手机号格式' }))
      return false
    }
    setErrors((prev) => ({ ...prev, phone: undefined }))
    return true
  }

  const validatePassword = (): boolean => {
    if (!password) {
      setErrors((prev) => ({ ...prev, password: '请输入密码' }))
      return false
    }
    if (password.length < 6) {
      setErrors((prev) => ({ ...prev, password: '密码长度至少6位' }))
      return false
    }
    setErrors((prev) => ({ ...prev, password: undefined }))
    return true
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const isPhoneValid = validatePhone()
    const isPasswordValid = validatePassword()
    if (!isPhoneValid || !isPasswordValid) return
    setLoading(true)
    try {
      await loginByRole('user', { loginIdentifier: phone, password })
      toast.success('登录成功')
      navigate(resolveSafeRedirect(location.search, 'user'), { replace: true })
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || '登录失败，请检查手机号和密码')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-200 p-5">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-10 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-green-600" />

        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-5">
            <span className="text-4xl mr-2">🐶</span>
            <h1 className="text-xl font-semibold text-gray-800">宠物服务平台</h1>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">用户登录</h2>
          <p className="text-sm text-gray-500">欢迎回来</p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          <div className="space-y-2">
            <Label htmlFor="phone">手机号</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                onBlur={validatePhone}
                type="text"
                placeholder="请输入11位手机号"
                className="pl-10 h-11"
              />
            </div>
            {errors.phone && <p className="text-sm text-red-500">{errors.phone}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">密码</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                onBlur={validatePassword}
                type={showPassword ? 'text' : 'password'}
                placeholder="请输入密码"
                className="pl-10 pr-10 h-11"
              />
              <button
                type="button"
                aria-label={showPassword ? '隐藏密码' : '显示密码'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="text-sm text-red-500">{errors.password}</p>}
            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-sm font-medium text-green-600 hover:text-green-700 hover:underline">
                忘记密码？
              </Link>
            </div>
          </div>

          <Button
            type="submit"
            loading={loading}
            className="w-full h-11 text-base font-semibold bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
          >
            登录
          </Button>

          <div className="flex items-center justify-center gap-2 mt-4">
            <span className="text-sm text-gray-500">还没有账号？</span>
            <Link to="/register" className="text-sm font-medium text-green-600 hover:text-green-700 hover:underline">
              立即注册
            </Link>
          </div>

          <Link
            to="/merchant/login"
            className="flex items-center justify-center gap-2 mt-4 p-3 rounded-lg border border-dashed border-orange-400 bg-orange-50 cursor-pointer hover:bg-orange-100 hover:border-orange-500 transition-all"
          >
            <Store className="h-5 w-5 text-orange-500" />
            <span className="text-sm font-medium text-orange-600">商家登录</span>
          </Link>

          <Link
            to="/admin/login"
            className="flex items-center justify-center gap-2 mt-3 p-3 rounded-lg border border-dashed border-blue-400 bg-blue-50 cursor-pointer hover:bg-blue-100 hover:border-blue-500 transition-all"
          >
            <Settings className="h-5 w-5 text-blue-500" />
            <span className="text-sm font-medium text-blue-600">平台登录</span>
          </Link>
        </form>

        <div className="flex justify-around mt-8 pt-5 border-t border-gray-100">
          {[
            { icon: '🐾', label: '宠物服务' },
            { icon: '📅', label: '在线预约' },
            { icon: '🛒', label: '宠物商城' },
          ].map((item) => (
            <div key={item.label} className="flex flex-col items-center gap-1">
              <span className="text-xl">{item.icon}</span>
              <span className="text-xs text-gray-500">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Login
