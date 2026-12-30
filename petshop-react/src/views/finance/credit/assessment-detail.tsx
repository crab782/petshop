import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Check, Loader2 } from 'lucide-react'
import {
  CREDIT_LEVELS,
  getAssessmentById,
  getCreditLevelColor,
  getRiskLevelColor,
  getRiskLevelText,
  type CreditAssessment,
} from '@/api/finance/credit'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'

const formatDateTime = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('zh-CN', { hour12: false })
}

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('zh-CN')
}

const formatAssessmentData = (data?: string) => {
  if (!data) return '暂无数据'
  try {
    return JSON.stringify(JSON.parse(data), null, 2)
  } catch {
    return data
  }
}

export function CreditAssessmentDetail() {
  const navigate = useNavigate()
  const params = useParams<{ id: string }>()
  const assessmentId = Number(params.id)
  const validId = Number.isFinite(assessmentId) && assessmentId > 0
  const [loading, setLoading] = useState(false)
  const [assessment, setAssessment] = useState<CreditAssessment | null>(null)

  const loadAssessment = useCallback(async () => {
    if (!validId) {
      setAssessment(null)
      return
    }
    setLoading(true)
    try {
      const data = await getAssessmentById(assessmentId)
      setAssessment(data || null)
    } catch {
      setAssessment(null)
      toast.error('加载评估详情失败')
    } finally {
      setLoading(false)
    }
  }, [assessmentId, validId])

  useEffect(() => {
    void loadAssessment()
  }, [loadAssessment])

  const scorePercentage = assessment
    ? Math.min(100, Math.max(0, ((assessment.creditScore - 300) / 600) * 100))
    : 0
  const isValid = assessment?.validUntil ? new Date(assessment.validUntil) >= new Date() : false

  return (
    <div className="p-5">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>信用评估详情</CardTitle>
            <Button variant="outline" onClick={() => navigate('/user/finance/credit')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              返回
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : assessment ? (
            <div className="space-y-6 py-3">
              <div className="flex flex-col items-center gap-8 py-4 md:flex-row md:justify-center">
                <div className="relative h-[200px] w-[200px]">
                  <svg className="h-[200px] w-[200px] -rotate-90">
                    <circle cx="100" cy="100" r="90" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-muted" />
                    <circle
                      cx="100"
                      cy="100"
                      r="90"
                      stroke={getCreditLevelColor(assessment.creditLevel)}
                      strokeWidth="10"
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 90}
                      strokeDashoffset={2 * Math.PI * 90 * (1 - scorePercentage / 100)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <div
                      className="text-5xl font-bold"
                      style={{ color: getCreditLevelColor(assessment.creditLevel) }}
                    >
                      {assessment.creditScore}
                    </div>
                    <div className="mt-1 text-sm text-muted-foreground">信用评分</div>
                  </div>
                </div>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-muted-foreground">信用等级：</span>
                    <Badge style={{ backgroundColor: getCreditLevelColor(assessment.creditLevel), color: '#fff' }}>
                      {assessment.creditLevel}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-muted-foreground">风险等级：</span>
                    <Badge style={{ backgroundColor: getRiskLevelColor(assessment.riskLevel), color: '#fff' }}>
                      {getRiskLevelText(assessment.riskLevel)}
                    </Badge>
                  </div>
                </div>
              </div>

              <hr className="border-border" />
              <div>
                <h3 className="mb-4 text-base font-medium">基本信息</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex rounded-md border">
                    <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">评估ID</div>
                    <div className="flex-1 px-4 py-3 text-sm">{assessment.id}</div>
                  </div>
                  <div className="flex rounded-md border">
                    <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">用户ID</div>
                    <div className="flex-1 px-4 py-3 text-sm">{assessment.userId || '-'}</div>
                  </div>
                  <div className="flex rounded-md border">
                    <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">商家ID</div>
                    <div className="flex-1 px-4 py-3 text-sm">{assessment.merchantId || '-'}</div>
                  </div>
                  <div className="flex rounded-md border">
                    <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">评估状态</div>
                    <div className="flex-1 px-4 py-3 text-sm">
                      <Badge variant={isValid ? 'default' : 'destructive'}>{isValid ? '有效' : '已过期'}</Badge>
                    </div>
                  </div>
                  <div className="flex rounded-md border">
                    <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">评估时间</div>
                    <div className="flex-1 px-4 py-3 text-sm">{formatDateTime(assessment.assessedAt)}</div>
                  </div>
                  <div className="flex rounded-md border">
                    <div className="w-32 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">有效期至</div>
                    <div className="flex-1 px-4 py-3 text-sm">{formatDate(assessment.validUntil)}</div>
                  </div>
                </div>
              </div>

              <hr className="border-border" />
              <div>
                <h3 className="mb-4 text-base font-medium">评估数据</h3>
                <div className="overflow-x-auto rounded-md bg-muted p-4">
                  <pre className="m-0 text-xs leading-relaxed">{formatAssessmentData(assessment.assessmentData)}</pre>
                </div>
              </div>

              <hr className="border-border" />
              <div>
                <h3 className="mb-4 text-base font-medium">信用等级参考</h3>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="w-20 p-3 text-center text-sm font-medium">等级</th>
                        <th className="p-3 text-left text-sm font-medium">描述</th>
                        <th className="w-28 p-3 text-center text-sm font-medium">分数范围</th>
                        <th className="w-20 p-3 text-center text-sm font-medium">当前</th>
                      </tr>
                    </thead>
                    <tbody>
                      {CREDIT_LEVELS.map((level) => (
                        <tr key={level.level} className="border-b hover:bg-muted/50">
                          <td className="p-3 text-center">
                            <Badge style={{ backgroundColor: getCreditLevelColor(level.level), color: '#fff' }}>
                              {level.level}
                            </Badge>
                          </td>
                          <td className="p-3 text-sm">{level.description}</td>
                          <td className="p-3 text-center text-sm">
                            {level.min} - {level.max}
                          </td>
                          <td className="p-3 text-center">
                            {assessment.creditLevel === level.level ? (
                              <Check className="mx-auto h-5 w-5 text-green-500" />
                            ) : null}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center text-muted-foreground">评估记录不存在</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default CreditAssessmentDetail
