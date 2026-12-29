import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Phone, Lock } from 'lucide-react'
import { loginByRole, resolveSafeRedirect } from '@/auth'

/** 对应 Vue views/merchant/Login.vue：商家端手机号登录 */
const MerchantLogin: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ phone?: string; password?: string }>({})
  const [loading, setLoading] = useState(false)

  const validatePhone = (): boolean => {
    if (!phone) {
      setErrors((prev) => ({ ...prev, phone: '请输入手机号' }))
      return false
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setErrors((prev) => ({ ...prev, phone: '请输入正确的手机号格式' }))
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
      setErrors((prev) => ({ ...prev, password: '密码至少6个字符' }))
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
      await loginByRole('merchant', { loginIdentifier: phone, password })
      toast.success('登录成功')
      navigate(resolveSafeRedirect(location.search, 'merchant'), { replace: true })
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || '登录失败，请检查手机号和密码')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-300 p-5 font-sans">
      <div className="w-full max-w-[450px] bg-white rounded-xl shadow-[0_20px_40px_rgba(0,0,0,0.1)] p-10 relative overflow-hidden before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-1 before:bg-gradient-to-r before:from-green-500 before:to-green-600">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-5">
            <div className="text-4xl mr-2.5">🐶</div>
            <h1 className="text-xl font-semibold">宠物服务平台</h1>
          </div>
          <h2 className="text-2xl font-bold mb-2">商家端登录</h2>
          <p className="text-sm text-gray-600 mb-5">欢迎回来，商家朋友</p>
        </div>

        <form className="mb-5" onSubmit={handleSubmit} noValidate>
          <div className="mb-5">
            <label className="text-sm font-medium text-gray-700 mb-2 block">手机号</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                onBlur={validatePhone}
                type="text"
                placeholder="请输入手机号"
                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all ${errors.phone ? 'border-red-500' : ''}`}
              />
            </div>
            {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
          </div>

          <div className="mb-5">
            <label className="text-sm font-medium text-gray-700 mb-2 block">密码</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                onBlur={validatePassword}
                type="password"
                placeholder="请输入密码"
                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all ${errors.password ? 'border-red-500' : ''}`}
              />
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg text-base font-semibold cursor-pointer transition-all hover:from-green-600 hover:to-green-700 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed mt-2.5"
          >
            {loading ? '登录中...' : '登录'}
          </button>

          <div className="flex items-center justify-center mt-5 gap-2">
            <span className="text-sm text-gray-600">还没有账号？</span>
            <Link to="/merchant/register" className="text-sm text-green-500 font-medium hover:underline">
              立即注册
            </Link>
          </div>

          <div className="flex items-center my-5">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="px-3 text-xs text-gray-400">或</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <div className="flex items-center justify-center">
            <Link to="/login" className="text-sm text-green-500 font-medium hover:underline">
              用户登录
            </Link>
          </div>
        </form>

        <div className="flex justify-around mt-8 pt-5 border-t border-gray-100">
          {[
            { icon: '📊', label: '数据分析' },
            { icon: '🛠️', label: '服务管理' },
            { icon: '💳', label: '订单处理' },
          ].map((item) => (
            <div key={item.label} className="flex flex-col items-center gap-1">
              <span className="text-xl">{item.icon}</span>
              <span className="text-xs text-gray-600">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default MerchantLogin
