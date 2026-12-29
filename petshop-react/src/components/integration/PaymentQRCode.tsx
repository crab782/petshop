import * as React from 'react'
import { toast } from 'sonner'
import QRCode from 'qrcode'
import { RefreshCw, Clock, CheckCircle, ScanLine } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'

export interface PaymentQRCodeProps {
  qrCode: string
  orderId: string
  amount: number
  subject: string
  expireTime?: Date
  title?: string
  paymentStatus?: 'pending' | 'success' | 'failed'
  onRefresh?: () => void
  onCancel?: () => void
  onSuccess?: () => void
  onFailed?: () => void
}

const formatExpireTime = (expireTime?: Date): string => {
  if (!expireTime) return ''
  const diff = expireTime.getTime() - Date.now()
  const minutes = Math.floor(diff / 60000)
  const seconds = Math.floor((diff % 60000) / 1000)
  return `${minutes}分${seconds}秒`
}

/** 对应 Vue PaymentQRCode.vue：Canvas 二维码、支付状态轮询、倒计时、步骤条 */
export const PaymentQRCode: React.FC<PaymentQRCodeProps> = ({
  qrCode,
  orderId,
  amount,
  subject,
  expireTime,
  title = '扫码支付',
  paymentStatus = 'pending',
  onRefresh,
  onCancel,
  onSuccess,
  onFailed,
}) => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [querying, setQuerying] = React.useState(false)
  const [statusStep, setStatusStep] = React.useState(0)
  const [countdown, setCountdown] = React.useState('')
  const statusRef = React.useRef(paymentStatus)
  statusRef.current = paymentStatus
  const callbacksRef = React.useRef({ onSuccess, onFailed })
  callbacksRef.current = { onSuccess, onFailed }
  const mountedRef = React.useRef(true)
  const delayTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const queryingRef = React.useRef(false)

  React.useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (delayTimerRef.current) clearTimeout(delayTimerRef.current)
    }
  }, [])

  const queryStatus = React.useCallback(async () => {
    if (queryingRef.current) return
    queryingRef.current = true
    if (mountedRef.current) setQuerying(true)
    try {
      await new Promise<void>((resolve) => {
        delayTimerRef.current = setTimeout(resolve, 1000)
      })
      if (!mountedRef.current) return
      if (statusRef.current === 'success') {
        setStatusStep(3)
        callbacksRef.current.onSuccess?.()
      } else if (statusRef.current === 'failed') {
        callbacksRef.current.onFailed?.()
      }
    } catch {
      if (mountedRef.current) toast.error('查询支付状态失败')
    } finally {
      queryingRef.current = false
      if (mountedRef.current) setQuerying(false)
    }
  }, [])

  React.useEffect(() => {
    if (!canvasRef.current || !qrCode) return
    QRCode.toCanvas(canvasRef.current, qrCode, {
      width: 256,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' },
    }).catch(() => toast.error('二维码生成失败'))
  }, [qrCode])

  React.useEffect(() => {
    if (!expireTime) return
    const update = () => setCountdown(formatExpireTime(expireTime))
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [expireTime])

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      void queryStatus()
    }, 5000)
    return () => window.clearInterval(timer)
  }, [queryStatus])

  const handleCancel = () => {
    onCancel?.()
  }

  return (
    <div className="p-5">
      <Card className="max-w-md mx-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{title}</CardTitle>
          <Button variant="ghost" size="sm" onClick={onRefresh}>
            <RefreshCw className="h-4 w-4 mr-1" />
            刷新
          </Button>
        </CardHeader>

        <CardContent className="flex flex-col items-center space-y-6">
          <div className="p-4 border rounded-lg bg-white">
            <canvas ref={canvasRef} />
          </div>

          <div className="w-full max-w-sm space-y-4">
            <div className="text-center">
              <span className="text-sm text-muted-foreground">支付金额：</span>
              <span className="text-3xl font-bold text-red-500">¥{amount.toFixed(2)}</span>
            </div>

            <div className="bg-muted/50 rounded-lg p-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">订单号：</span>
                <span className="text-foreground">{orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">商品名称：</span>
                <span className="text-foreground">{subject}</span>
              </div>
            </div>

            {expireTime && (
              <div className="flex items-center justify-center gap-2 p-3 bg-red-50 rounded-lg text-red-500 text-sm">
                <Clock className="h-4 w-4" />
                <span>请在 {countdown || formatExpireTime(expireTime)} 内完成支付</span>
              </div>
            )}
          </div>

          <div className="w-full max-w-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs bg-primary">
                  <ScanLine className="h-4 w-4" />
                </div>
                <span className="text-xs">扫码</span>
              </div>
              <div className={`flex-1 h-0.5 mx-2 ${statusStep >= 1 ? 'bg-primary' : 'bg-muted'}`} />
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs ${statusStep >= 1 ? 'bg-primary' : 'bg-muted'}`}>
                  2
                </div>
                <span className="text-xs">支付</span>
              </div>
              <div className={`flex-1 h-0.5 mx-2 ${statusStep >= 2 ? 'bg-primary' : 'bg-muted'}`} />
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs ${statusStep >= 2 ? 'bg-green-500' : 'bg-muted'}`}>
                  <CheckCircle className="h-4 w-4" />
                </div>
                <span className="text-xs">完成</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" loading={querying} onClick={() => void queryStatus()}>
              查询支付状态
            </Button>
            <Button onClick={handleCancel}>取消支付</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
