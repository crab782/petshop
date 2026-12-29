import { useEffect, useState , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import {
  applyExit,
  checkExitEligibility,
  type ExitEligibilityCheck,
  type MerchantExitRequest,
} from '@/api/merchant-exit'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/AlertDialog'
import styles from './apply.module.css'

const exitReasons = [
  '经营不善，主动退出',
  '业务转型，退出平台',
  '个人原因，无法继续经营',
  '其他原因',
]

const initialForm: MerchantExitRequest = {
  merchantId: 1,
  exitType: 'voluntary',
  exitReason: '',
  exitDescription: '',
}

/** 对应 Vue views/merchant/exit/apply.vue：申请退出表单 */
const MerchantExitApply = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState<MerchantExitRequest>(initialForm)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [eligibilityCheck, setEligibilityCheck] = useState<ExitEligibilityCheck | null>(null)
  const [eligibilityMessage, setEligibilityMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const checkEligibility = async () => {
    try {
      const res = await checkExitEligibility(formData.merchantId)
      setEligibilityCheck(res)
      setEligibilityMessage(
        res.eligible ? '恭喜！您符合退出条件，可以提交退出申请' : res.message
      )
    } catch {
      toast.error('检查退出条件失败')
    }
  }
  const checkEligibilityRef = useRef(checkEligibility)
  checkEligibilityRef.current = checkEligibility

  useEffect(() => {
    void checkEligibilityRef.current()
  }, [])

  const validate = (): boolean => {
    const next: Record<string, string> = {}
    if (!formData.exitType) next.exitType = '请选择退出类型'
    if (!formData.exitReason) next.exitReason = '请选择退出原因'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    setConfirmOpen(true)
  }

  const confirmSubmit = async () => {
    setConfirmOpen(false)
    setLoading(true)
    try {
      await applyExit(formData)
      toast.success('退出申请提交成功')
      navigate('/merchant/exit/status')
    } catch (error: any) {
      toast.error(error?.response?.data?.message || '提交失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    navigate(-1)
  }

  const badgeClass = (ok: boolean) =>
    ok
      ? 'bg-green-100 text-green-700 hover:bg-green-100'
      : 'bg-red-100 text-red-700 hover:bg-red-100'

  return (
    <div className={styles.container}>
      <Card>
        <CardHeader className="border-b px-5 py-4">
          <div className={styles.cardHeader}>
            <span className="text-base font-semibold">申请退出</span>
          </div>
        </CardHeader>
        <CardContent className="p-5">
          {eligibilityMessage && (
            <div
              role="alert"
              className={`mb-5 flex items-center gap-2 rounded-md border p-3 text-sm ${
                eligibilityCheck?.eligible
                  ? 'border-green-200 bg-green-50 text-green-700'
                  : 'border-yellow-200 bg-yellow-50 text-yellow-700'
              }`}
            >
              {eligibilityCheck?.eligible ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              <span>{eligibilityMessage}</span>
            </div>
          )}

          <div className={styles.formRow}>
            <label className={styles.formLabel}>退出类型</label>
            <div className={styles.formContent}>
              <div className="flex items-center gap-4 pt-2">
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="exitType"
                    value="voluntary"
                    checked={formData.exitType === 'voluntary'}
                    onChange={() => {
                      setFormData((prev) => ({ ...prev, exitType: 'voluntary' }))
                      setErrors((prev) => ({ ...prev, exitType: '' }))
                    }}
                  />
                  主动退出
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                  <input type="radio" name="exitType" value="forced" disabled />
                  强制清退（平台操作）
                </label>
              </div>
              {errors.exitType && <p className={styles.fieldError}>{errors.exitType}</p>}
            </div>
          </div>

          <div className={styles.formRow}>
            <label className={styles.formLabel}>退出原因</label>
            <div className={styles.formContent}>
              <Select
                value={formData.exitReason}
                onValueChange={(value) => {
                  setFormData((prev) => ({ ...prev, exitReason: value }))
                  setErrors((prev) => ({ ...prev, exitReason: '' }))
                }}
              >
                <SelectTrigger aria-label="退出原因">
                  <SelectValue placeholder="请选择退出原因" />
                </SelectTrigger>
                <SelectContent>
                  {exitReasons.map((reason) => (
                    <SelectItem key={reason} value={reason}>
                      {reason}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.exitReason && <p className={styles.fieldError}>{errors.exitReason}</p>}
            </div>
          </div>

          <div className={styles.formRow}>
            <label className={styles.formLabel}>退出说明</label>
            <div className={styles.formContent}>
              <textarea
                aria-label="退出说明"
                rows={4}
                maxLength={500}
                placeholder="请填写退出说明（选填）"
                value={formData.exitDescription}
                onChange={(event) =>
                  setFormData((prev) => ({ ...prev, exitDescription: event.target.value }))
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <p className="text-right text-xs text-muted-foreground">
                {formData.exitDescription.length}/500
              </p>
            </div>
          </div>

          <div className={styles.divider}>退出条件检查</div>

          <div className={styles.detailGrid}>
            <div className={styles.detailCell}>
              <div className={styles.detailLabel}>未完成订单数</div>
              <div className={styles.detailValue}>
                <Badge className={badgeClass(eligibilityCheck?.pendingOrderCount === 0)}>
                  {eligibilityCheck?.pendingOrderCount ?? '-'}
                </Badge>
              </div>
            </div>
            <div className={styles.detailCell}>
              <div className={styles.detailLabel}>待结算金额</div>
              <div className={styles.detailValue}>
                ¥{eligibilityCheck?.pendingSettlementAmount ?? '0.00'}
              </div>
            </div>
            <div className={styles.detailCell}>
              <div className={styles.detailLabel}>待退款金额</div>
              <div className={styles.detailValue}>
                ¥{eligibilityCheck?.pendingRefundAmount ?? '0.00'}
              </div>
            </div>
            <div className={styles.detailCell}>
              <div className={styles.detailLabel}>退出资格</div>
              <div className={styles.detailValue}>
                <Badge className={badgeClass(!!eligibilityCheck?.eligible)}>
                  {eligibilityCheck?.eligible ? '符合' : '不符合'}
                </Badge>
              </div>
            </div>
          </div>

          <div className={styles.actions}>
            <Button
              type="button"
              disabled={!eligibilityCheck?.eligible || loading}
              onClick={handleSubmit}
            >
              提交申请
            </Button>
            <Button type="button" variant="outline" onClick={handleCancel}>
              取消
            </Button>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认退出</AlertDialogTitle>
            <AlertDialogDescription>
              提交退出申请后，平台将进行审核，审核通过后将进入结算流程。确认提交吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>再想想</AlertDialogCancel>
            <AlertDialogAction onClick={() => void confirmSubmit()}>确认提交</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default MerchantExitApply
