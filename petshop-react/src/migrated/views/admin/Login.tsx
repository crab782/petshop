// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/Login.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Phone, Lock, PawPrint } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import request from '@/api/request'

export const Login = LoginPage
export default function LoginPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loginForm = ref({
  phone: '',
  password: ''
})
const loginLoading = ref(false)
const formErrors = ref<Record<string, string>>({})

const validateForm = (): boolean => {
  formErrors.value = {}
  
  if (!loginForm.value.phone) {
    formErrors.value.phone = '请输入用户名或手机号'
  }
  
  if (!loginForm.value.password) {
    formErrors.value.password = '请输入密码'
  } else if (loginForm.value.password.length < 6) {
    formErrors.value.password = '密码至少6个字符'
  }
  
  return Object.keys(formErrors.value).length === 0
}

const handleLogin = async () => {
  if (!validateForm()) return

  loginLoading.value = true

  try {
    const response = await request.post('/api/auth/admin/login', {
      loginIdentifier: loginForm.value.phone,
      password: loginForm.value.password
    })

    if (response.token) {
      localStorage.setItem('admin_token', response.token)
    }
    if (response.user) {
      localStorage.setItem('adminInfo', JSON.stringify(response.user))
    }
    toast.success('登录成功')
    router.push('/admin/dashboard')
  } catch (error: any) {
    toast.error(error.response?.data?.message || '登录失败，请检查手机号和密码')
  } finally {
    loginLoading.value = false
  }
}

const goToRegister = () => {
  router.push('/admin/register')
}

const goToUserLogin = () => {
  router.push('/login')
}

    return { __jsx: () => (
<div className={"vs-x397dz min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-300 p-5"}><Card className={"w-full max-w-[450px] relative overflow-hidden"}><div className={"absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-green-600"} />
<CardHeader className={"text-center pb-6"}><div className={"flex items-center justify-center mb-5"}><PawPrint className={"h-9 w-9 mr-2.5 text-green-600"} />
<h1 className={"text-xl font-semibold text-foreground"}>宠物服务平台</h1></div>
<CardTitle className={"text-2xl font-bold"}>平台端登录</CardTitle>
<p className={"text-sm text-muted-foreground mt-2"}>欢迎回来，管理员</p></CardHeader>
<CardContent ><form className={"space-y-5"} onSubmit={(e) => { e.preventDefault(); return (handleLogin)(e) }}><div className={"space-y-2"}><label className={"text-sm font-medium text-foreground/80"}>用户名 / 手机号</label>
<div className={"relative"}><Phone className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input value={loginForm.value?.phone ?? ''} onChange={(e) => { loginForm.value.phone = e.target?.value ?? e }} placeholder={"请输入用户名或手机号"} className={cn("pl-10", formErrors.value?.phone ? 'border-red-500' : '')} /></div>
{formErrors.value?.phone ? (<p className={"text-xs text-red-500"}>{formErrors.value?.phone}</p>) : null}</div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-foreground/80"}>密码</label>
<div className={"relative"}><Lock className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input value={loginForm.value?.password ?? ''} onChange={(e) => { loginForm.value.password = e.target?.value ?? e }} type={"password"} placeholder={"请输入密码"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleLogin)(e) }} className={cn("pl-10", formErrors.value?.password ? 'border-red-500' : '')} /></div>
{formErrors.value?.password ? (<p className={"text-xs text-red-500"}>{formErrors.value?.password}</p>) : null}</div>
<Button className={"w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3.5"} type={"button"} loading={loginLoading.value} disabled={loginLoading.value} onClick={handleLogin}>{loginLoading.value ? '登录中...' : '登录'}</Button>
<div className={"flex items-center justify-center gap-2 mt-5"}><span className={"text-sm text-muted-foreground"}>还没有账号？</span>
<button className={"text-sm text-green-600 hover:text-green-700 font-medium hover:underline"} type={"button"} onClick={goToRegister}> 立即注册 </button></div>
<div className={"flex items-center my-5"}><div className={"flex-1 h-px bg-gray-200"} />
<span className={"px-3 text-xs text-muted-foreground"}>或</span>
<div className={"flex-1 h-px bg-gray-200"} /></div>
<div className={"flex items-center justify-center"}><button className={"text-sm text-green-600 hover:text-green-700 font-medium hover:underline"} type={"button"} onClick={goToUserLogin}> 用户登录 </button></div></form>
<div className={"flex justify-around mt-8 pt-5 border-t"}><div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>👥</span>
<span className={"text-xs text-muted-foreground"}>用户管理</span></div>
<div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>🏪</span>
<span className={"text-xs text-muted-foreground"}>商家管理</span></div>
<div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>⚙️</span>
<span className={"text-xs text-muted-foreground"}>系统设置</span></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
