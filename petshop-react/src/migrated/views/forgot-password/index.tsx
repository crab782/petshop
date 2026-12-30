// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/forgot-password/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted, onUnmounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { KeyRound, Lock, SendHorizontal, ArrowLeft } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog'
import { sendVerifyCode, resetPassword } from '@/api/auth'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface ResetForm {
  email: string
  code: string
  newPassword: string
  confirmPassword: string
}

const router = useRouter()
const loading = ref(false)
const sending = ref(false)
const countdown = ref(0)
const dialogVisible = ref(false)
const resetForm = ref<ResetForm>({
  email: '',
  code: '',
  newPassword: '',
  confirmPassword: ''
})

let timer: number | null = null

const isEmailValid = computed(() => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetForm.value.email)
})

const isCodeValid = computed(() => {
  return /^\d{6}$/.test(resetForm.value.code)
})

const isPasswordValid = computed(() => {
  return resetForm.value.newPassword.length >= 6 &&
         resetForm.value.newPassword === resetForm.value.confirmPassword
})

const canSendCode = computed(() => {
  return countdown.value <= 0 && isEmailValid.value
})

const canReset = computed(() => {
  return isCodeValid.value && isPasswordValid.value
})

const handleSendCode = async () => {
  if (!canSendCode.value) return

  sending.value = true
  try {
    await sendVerifyCode(resetForm.value.email)
    toast.success('验证码已发送')
    countdown.value = 60
    timer = window.setInterval(() => {
      countdown.value--
      if (countdown.value <= 0 && timer) {
        clearInterval(timer)
      }
    }, 1000)
  } catch (error: any) {
    toast.error(error?.response?.data?.message || '验证码发送失败')
  } finally {
    sending.value = false
  }
}

const handleReset = async () => {
  if (!canReset.value) {
    toast.warning('请检查输入信息')
    return
  }

  loading.value = true
  try {
    await resetPassword({
      email: resetForm.value.email,
      verifyCode: resetForm.value.code,
      password: resetForm.value.newPassword
    })
    toast.success('密码重置成功')
    dialogVisible.value = true
  } catch (error: any) {
    toast.error(error?.response?.data?.message || '密码重置失败')
  } finally {
    loading.value = false
  }
}

const handleBackToLogin = () => {
  router.push('/login')
}

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})

    return { __jsx: () => (
<div className={"vs-vezqeg min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center px-4"}><Card className={"w-full max-w-md"}><CardHeader className={"text-center"}><div className={"w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4"}><KeyRound className={"w-8 h-8 text-primary"} /></div>
<CardTitle className={"text-2xl"}>忘记密码</CardTitle>
<CardDescription >通过邮箱验证码重置密码</CardDescription></CardHeader>
<CardContent className={"space-y-6"}><div className={"space-y-2"}><Label htmlFor={"email"}>邮箱地址</Label>
<Input id={"email"} value={resetForm.value?.email ?? ''} onChange={(e) => { resetForm.value.email = e.target?.value ?? e }} type={"email"} placeholder={"请输入注册邮箱"} /></div>
<Button block={true} disabled={!canSendCode.value} loading={sending.value} onClick={handleSendCode}><SendHorizontal className={"w-4 h-4 mr-2"} />
 
{countdown.value > 0 ? `${countdown}秒后重发` : '发送验证码'}</Button>
<div className={"space-y-2"}><Label htmlFor={"code"}>验证码</Label>
<Input id={"code"} value={resetForm.value?.code ?? ''} onChange={(e) => { resetForm.value.code = e.target?.value ?? e }} type={"text"} placeholder={"请输入6位验证码"} maxLength={"6"} /></div>
<div className={"space-y-2"}><Label htmlFor={"newPassword"}>新密码</Label>
<div className={"relative"}><Lock className={"absolute left-3 top-3 w-4 h-4 text-gray-400"} />
<Input className={"pl-10"} id={"newPassword"} value={resetForm.value?.newPassword ?? ''} onChange={(e) => { resetForm.value.newPassword = e.target?.value ?? e }} type={"password"} placeholder={"请输入新密码（至少6位）"} /></div></div>
<div className={"space-y-2"}><Label htmlFor={"confirmPassword"}>确认密码</Label>
<Input id={"confirmPassword"} value={resetForm.value?.confirmPassword ?? ''} onChange={(e) => { resetForm.value.confirmPassword = e.target?.value ?? e }} type={"password"} placeholder={"请再次输入新密码"} />
{resetForm.value?.confirmPassword && resetForm.value?.newPassword !== resetForm.value?.confirmPassword ? (<p className={"text-sm text-red-500"}> 两次输入的密码不一致 </p>) : null}</div>
<Button block={true} size={"lg"} loading={loading.value} disabled={!canReset.value} onClick={handleReset}><KeyRound className={"w-4 h-4 mr-2"} />
 重置密码 </Button></CardContent>
<CardFooter className={"flex justify-center border-t pt-6"}><Button variant={"ghost"} onClick={handleBackToLogin}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回登录 </Button></CardFooter></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"sm:max-w-md"}><DialogHeader ><DialogTitle >重置成功</DialogTitle>
<DialogDescription > 您的密码已重置成功，请使用新密码登录。 </DialogDescription></DialogHeader>
<DialogFooter ><Button onClick={(e) => { router.push('/login') }}>去登录</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
