import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Loader2, RefreshCw } from 'lucide-react'
import {
  CREDIT_LEVELS,
  assessCredit,
  getCreditLevelColor,
  getMyCreditScore,
  getRiskLevelColor,
  getRiskLevelText,
  getUserAssessments,
  type CreditAssessment,
} from '@/api/finance/credit'
import { loadUserProfile } from '@/auth'
import { useUserStore } from '@/stores/useUserStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'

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

const resolveUserId = async (fallback?: number | null): Promise<number | null> => {
  const candidate = Number(fallback || useUserStore.getState().userInfo?.id)
  if (Number.isFinite(candidate) && candidate > 0) return candidate
  try {
    const info = await loadUserProfile()
    const id = Number(info?.id)
    return Number.isFinite(id) && id > 0 ? id : null
  } catch {
    return null
  }
}

export function CreditMyScore() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(false)
  const [assessment, setAssessment] = useState<CreditAssessment | null>(null)
  const [historyList, setHistoryList] = useState<CreditAssessment[]>([])
  const [detailOpen, setDetailOpen] = useState(false)
  const [currentDetail, setCurrentDetail] = useState<CreditAssessment | null>(null)

  const loadHistory = useCallback(async (userId?: number | null) => {
    const resolvedId = await resolveUserId(userId)
    if (!resolvedId) {
      setHistoryList([])
      return
    }
    setHistoryLoading(true)
    try {
      const list = await getUserAssessments(resolvedId)
      setHistoryList(Array.isArray(list) ? list : [])
    } catch {
      toast.error('加载评估历史失败')
      setHistoryList([])
    } finally {
      setHistoryLoading(false)
    }
  }, [])

  const loadMyScore = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getMyCreditScore()
      if (!data) {
        setAssessment(null)
        return
      }
      setAssessment(data)
      await loadHistory(data.userId)
    } catch {
      setAssessment(null)
    } finally {
      setLoading(false)
    }
  }, [loadHistory])

  useEffect(() => {
    void loadMyScore()
  }, [loadMyScore])

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      const userId = await resolveUserId(assessment?.userId)
      if (!userId) {
        toast.error('无法获取当前用户信息')
        return
      }
      const data = await assessCredit(userId)
      setAssessment(data)
      toast.success('信用评估完成')
      await loadHistory(userId)
    } catch {
      toast.error('重新评估失败')
    } finally {
      setRefreshing(false)
    }
  }

  const isValid = assessment?.validUntil ? new Date(assessment.validUntil) >= new Date() : false

  return (
    <div className="p-5 space-y-5">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>我的信用评分</CardTitle>
            <Button loading={refreshing} onClick={handleRefresh}>
              <RefreshCw className="mr-2 h-4 w-4" />
              重新评估
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : assessment ? (
            <div>
              <div className="py-5 text-center">
                <div
                  className="mb-2 text-7xl font-bold"
                  style={{ color: getCreditLevelColor(assessment.creditLevel) }}
                >
                  {assessment.creditScore}
                </div>
                <div className="text-lg text-muted-foreground">信用评分</div>
              </div>
              <hr className="my-4 border-border" />
              <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-3">
                <div className="text-center">
                  <div className="mb-2 text-sm text-muted-foreground">信用等级</div>
                  <Badge style={{ backgroundColor: getCreditLevelColor(assessment.creditLevel), color: '#fff' }}>
                    {assessment.creditLevel}
                  </Badge>
                </div>
                <div className="text-center">
                  <div className="mb-2 text-sm text-muted-foreground">风险等级</div>
                  <Badge style={{ backgroundColor: getRiskLevelColor(assessment.riskLevel), color: '#fff' }}>
                    {getRiskLevelText(assessment.riskLevel)}
                  </Badge>
                </div>
                <div className="text-center">
                  <div className="mb-2 text-sm text-muted-foreground">评估状态</div>
                  <Badge variant={isValid ? 'default' : 'destructive'}>{isValid ? '有效' : '已过期'}</Badge>
                </div>
              </div>
              <hr className="my-4 border-border" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <span className="font-medium text-muted-foreground">评估时间：</span>
                  <span>{formatDateTime(assessment.assessedAt)}</span>
                </div>
                <div>
                  <span className="font-medium text-muted-foreground">有效期至：</span>
                  <span>{formatDate(assessment.validUntil)}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center text-muted-foreground">暂无信用评估记录</div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>信用等级说明</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="w-28 p-3 text-center text-sm font-medium">信用等级</th>
                  <th className="p-3 text-left text-sm font-medium">等级描述</th>
                  <th className="w-36 p-3 text-center text-sm font-medium">分数范围</th>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>评估历史</CardTitle>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-8 w-8 animate-spin text-green-500" />
            </div>
          ) : historyList.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">暂无评估历史</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="w-20 p-3 text-left text-sm font-medium">ID</th>
                    <th className="w-28 p-3 text-center text-sm font-medium">信用评分</th>
                    <th className="w-28 p-3 text-center text-sm font-medium">信用等级</th>
                    <th className="w-28 p-3 text-center text-sm font-medium">风险等级</th>
                    <th className="w-44 p-3 text-left text-sm font-medium">评估时间</th>
                    <th className="w-28 p-3 text-left text-sm font-medium">有效期至</th>
                    <th className="w-28 p-3 text-center text-sm font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {historyList.map((row) => (
                    <tr key={row.id} className="border-b hover:bg-muted/50">
                      <td className="p-3 text-sm">{row.id}</td>
                      <td className="p-3 text-center">
                        <span style={{ color: getCreditLevelColor(row.creditLevel), fontWeight: 'bold' }}>
                          {row.creditScore}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <Badge style={{ backgroundColor: getCreditLevelColor(row.creditLevel), color: '#fff' }}>
                          {row.creditLevel}
                        </Badge>
                      </td>
                      <td className="p-3 text-center">
                        <Badge style={{ backgroundColor: getRiskLevelColor(row.riskLevel), color: '#fff' }}>
                          {getRiskLevelText(row.riskLevel)}
                        </Badge>
                      </td>
                      <td className="p-3 text-sm">{formatDateTime(row.assessedAt)}</td>
                      <td className="p-3 text-sm">{formatDate(row.validUntil)}</td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            variant="link"
                            className="h-auto p-0"
                            onClick={() => {
                              setCurrentDetail(row)
                              setDetailOpen(true)
                            }}
                          >
                            查看详情
                          </Button>
                          <Button
                            variant="link"
                            className="h-auto p-0"
                            onClick={() => navigate(`/user/finance/credit/detail/${row.id}`)}
                          >
                            完整报告
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>评估详情</DialogTitle>
          </DialogHeader>
          {currentDetail ? (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex rounded-md border">
                  <div className="w-28 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">评估ID</div>
                  <div className="flex-1 px-4 py-3 text-sm">{currentDetail.id}</div>
                </div>
                <div className="flex rounded-md border">
                  <div className="w-28 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">信用评分</div>
                  <div className="flex-1 px-4 py-3 text-sm" style={{ color: getCreditLevelColor(currentDetail.creditLevel) }}>
                    {currentDetail.creditScore}
                  </div>
                </div>
                <div className="flex rounded-md border">
                  <div className="w-28 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">信用等级</div>
                  <div className="flex-1 px-4 py-3 text-sm">{currentDetail.creditLevel}</div>
                </div>
                <div className="flex rounded-md border">
                  <div className="w-28 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">风险等级</div>
                  <div className="flex-1 px-4 py-3 text-sm">{getRiskLevelText(currentDetail.riskLevel)}</div>
                </div>
                <div className="flex rounded-md border">
                  <div className="w-28 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">评估时间</div>
                  <div className="flex-1 px-4 py-3 text-sm">{formatDateTime(currentDetail.assessedAt)}</div>
                </div>
                <div className="flex rounded-md border">
                  <div className="w-28 border-r bg-muted px-4 py-3 text-sm text-muted-foreground">有效期至</div>
                  <div className="flex-1 px-4 py-3 text-sm">{formatDate(currentDetail.validUntil)}</div>
                </div>
              </div>
              <div>
                <h4 className="mb-2 text-sm font-medium">评估数据</h4>
                <pre className="overflow-x-auto rounded-md bg-muted p-4 text-xs leading-relaxed">
                  {formatAssessmentData(currentDetail.assessmentData)}
                </pre>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CreditMyScore
