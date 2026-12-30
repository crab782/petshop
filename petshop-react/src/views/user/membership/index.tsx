import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, CheckCircle2, Crown, Loader2, Sparkles, Star } from 'lucide-react'
import {
  getUserMembership,
  getUserMembershipLevels,
  purchaseMembership,
  type UserMembership,
  type UserMembershipLevel,
} from '@/api/user-medical'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'

const parseList = (raw: unknown): UserMembershipLevel[] => {
  if (Array.isArray(raw)) return raw as UserMembershipLevel[]
  const data = (raw as { data?: unknown } | null)?.data
  if (Array.isArray(data)) return data as UserMembershipLevel[]
  return []
}

const parseMembership = (raw: unknown): UserMembership | null => {
  if (!raw || typeof raw !== 'object') return null
  return raw as UserMembership
}

const parseBenefits = (value?: string | null): string[] => {
  if (!value) return []
  const text = String(value).trim()
  if (!text) return []
  if (text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text)
      if (Array.isArray(parsed)) return parsed.map((item) => String(item))
    } catch {
      return [text]
    }
  }
  return text
    .split(/[,，;；\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

const formatMoney = (value?: number | string) => {
  const num = Number(value ?? 0)
  return Number.isFinite(num) ? `¥${num.toFixed(2)}` : `¥${value}`
}

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('zh-CN')
}

const MembershipPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [membership, setMembership] = useState<UserMembership | null>(null)
  const [levels, setLevels] = useState<UserMembershipLevel[]>([])
  const [purchaseTarget, setPurchaseTarget] = useState<UserMembershipLevel | null>(null)
  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [membershipRes, levelsRes] = await Promise.all([
        getUserMembership().catch(() => null),
        getUserMembershipLevels().catch(() => []),
      ])
      setMembership(parseMembership(membershipRes))
      setLevels(parseList(levelsRes))
    } catch {
      toast.error('加载会员信息失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
  }, [loadData])

  const currentLevel = membership?.level || levels.find((item) => item.id === membership?.levelId) || null

  const openPurchase = (level: UserMembershipLevel) => {
    setPurchaseTarget(level)
    setPurchaseOpen(true)
  }

  const handlePurchase = async () => {
    if (!purchaseTarget) return
    setSubmitting(true)
    try {
      await purchaseMembership({ levelId: purchaseTarget.id })
      toast.success('会员购买成功')
      setPurchaseOpen(false)
      setPurchaseTarget(null)
      await loadData()
    } catch {
      toast.error('会员购买失败')
    } finally {
      setSubmitting(false)
    }
  }

  const benefits = parseBenefits(currentLevel?.benefits)

  return (
    <div className="min-h-screen bg-muted/30 px-4 py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="返回"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold">
                <Crown className="h-6 w-6 text-amber-500" />
                会员中心
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">查看会员等级与专属权益</p>
            </div>
          </div>
          <Button type="button" variant="outline" onClick={() => navigate('/user')}>
            返回个人中心
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            加载中...
          </div>
        ) : (
          <>
            <Card className="bg-gradient-to-r from-amber-50 to-orange-50">
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Crown className="h-5 w-5 text-amber-500" />
                  当前会员
                </CardTitle>
                <Badge variant={membership ? 'success' : 'secondary'}>
                  {membership ? membership.status || '生效中' : '未开通'}
                </Badge>
              </CardHeader>
              <CardContent>
                {membership ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <div className="text-sm text-muted-foreground">会员等级</div>
                      <div className="mt-1 text-lg font-semibold">
                        {currentLevel?.name || `等级 #${membership.levelId}`}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">折扣率</div>
                      <div className="mt-1 flex items-center gap-1 text-lg font-semibold">
                        <Star className="h-4 w-4 text-amber-500" />
                        {currentLevel ? `${Number(currentLevel.discountRate ?? 1)}` : '-'}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">生效日期</div>
                      <div className="mt-1 font-medium">{formatDate(membership.startDate)}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">到期日期</div>
                      <div className="mt-1 font-medium">{formatDate(membership.endDate)}</div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    您当前尚未开通会员，可在下方选择会员等级开通。
                  </p>
                )}
              </CardContent>
            </Card>

            {benefits.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Sparkles className="h-5 w-5 text-amber-500" />
                    当前权益
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2 sm:grid-cols-2">
                  {benefits.map((benefit) => (
                    <div key={benefit} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <div>
              <h2 className="mb-3 text-lg font-semibold">会员等级</h2>
              {levels.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                    <Crown className="mb-3 h-12 w-12 opacity-30" />
                    <p>暂无可购买会员等级</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {levels.map((level) => {
                    const levelBenefits = parseBenefits(level.benefits)
                    const isCurrent = membership?.levelId === level.id
                    return (
                      <Card
                        key={level.id}
                        className={isCurrent ? 'border-amber-400 ring-1 ring-amber-400' : ''}
                      >
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">{level.name}</CardTitle>
                            {isCurrent && <Badge variant="success">当前等级</Badge>}
                          </div>
                          <div className="text-2xl font-bold text-amber-600">
                            {formatMoney(level.price)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            有效期 {level.durationDays ?? '-'} 天 · 折扣 {String(level.discountRate ?? '-')}
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {levelBenefits.length > 0 ? (
                            <ul className="space-y-1 text-sm text-muted-foreground">
                              {levelBenefits.map((benefit) => (
                                <li key={benefit} className="flex items-start gap-2">
                                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                                  <span>{benefit}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-sm text-muted-foreground">暂无权益说明</p>
                          )}
                          <Button
                            type="button"
                            className="w-full"
                            onClick={() => openPurchase(level)}
                          >
                            {isCurrent ? '续费会员' : '开通会员'}
                          </Button>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <Dialog open={purchaseOpen} onOpenChange={setPurchaseOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>确认开通会员</DialogTitle>
          </DialogHeader>
          {purchaseTarget && (
            <div className="space-y-2 text-sm">
              <p>
                会员等级：<span className="font-medium">{purchaseTarget.name}</span>
              </p>
              <p>
                价格：<span className="font-medium">{formatMoney(purchaseTarget.price)}</span>
              </p>
              <p>
                有效期：<span className="font-medium">{purchaseTarget.durationDays ?? '-'} 天</span>
              </p>
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => setPurchaseOpen(false)}
            >
              取消
            </Button>
            <Button type="button" disabled={submitting} onClick={() => void handlePurchase()}>
              {submitting ? '提交中...' : '确认开通'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default MembershipPage
