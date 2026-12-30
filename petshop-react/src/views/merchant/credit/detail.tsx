import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Star, AlertCircle, Clock, FileText } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import {
  getCreditScoreDetail,
  getCreditLogs,
  getCreditLevelColor,
  getCreditLevelName,
  getCreditLevelTagType,
  type MerchantCredit,
  type CreditScoreLog
} from '@/api/merchantCredit'
import styles from './detail.module.css'

const LEVEL_ROWS = [
  { level: 'EXCELLENT', name: '优秀', range: '90 - 100', desc: '信用极好，享受最高权益' },
  { level: 'GOOD', name: '良好', range: '80 - 89', desc: '信用良好，享受较多权益' },
  { level: 'AVERAGE', name: '一般', range: '70 - 79', desc: '信用一般，基础权益' },
  { level: 'POOR', name: '较差', range: '60 - 69', desc: '信用较差，部分功能受限' },
  { level: 'BAD', name: '差', range: '0 - 59', desc: '信用差，功能严重受限' }
]

const getLevelBadgeVariant = (level: string): 'success' | 'default' | 'warning' | 'destructive' | 'secondary' => {
  const type = getCreditLevelTagType(level)
  if (type === 'success') return 'success'
  if (type === 'warning') return 'warning'
  if (type === 'danger') return 'destructive'
  if (type === '') return 'default'
  return 'secondary'
}

const formatDateTime = (dateStr?: string) => (dateStr ? new Date(dateStr).toLocaleString('zh-CN') : '-')

const MerchantCreditDetail = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const creditId = Number(id)
  const [loading, setLoading] = useState(false)
  const [credit, setCredit] = useState<MerchantCredit | null>(null)
  const [logs, setLogs] = useState<CreditScoreLog[]>([])

  useEffect(() => {
    if (!Number.isFinite(creditId) || creditId <= 0) {
      setCredit(null)
      setLogs([])
      return
    }
    let active = true
    setLoading(true)
    getCreditScoreDetail(creditId)
      .then((res: any) => {
        if (active) setCredit(res?.code === 200 ? res.data : res)
      })
      .catch(() => {
        if (active) toast.error('获取信用详情失败')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    getCreditLogs(creditId)
      .then((res: any) => {
        if (active) setLogs(res?.code === 200 ? res.data : res || [])
      })
      .catch(() => {
        if (active) toast.error('获取信用日志失败')
      })

    return () => {
      active = false
    }
  }, [creditId])

  const goBack = () => navigate(-1)

  const indicators = credit
    ? [
        { name: '履约率', value: credit.completionRate, weight: '30%', color: getCreditLevelColor('EXCELLENT'), icon: '✓' },
        { name: '投诉率', value: credit.complaintRate, weight: '25%', color: getCreditLevelColor('GOOD'), icon: '!' },
        { name: '服务质量', value: credit.serviceQualityScore, weight: '25%', color: getCreditLevelColor('AVERAGE'), icon: '★' },
        { name: '合规经营', value: credit.complianceScore, weight: '20%', color: getCreditLevelColor('POOR'), icon: '⚖' }
      ]
    : []

  return (
    <div className={styles.creditDetail}>
      <div className={styles.pageHeader}>
        <Button variant="outline" size="sm" onClick={goBack}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          返回
        </Button>
        <h2 className={styles.pageTitle}>信用分数详情</h2>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : (
        credit && (
          <>
            <div className="rounded-lg border bg-card text-card-foreground shadow-sm mb-6">
              <div className="flex items-center gap-2 p-6 pb-2">
                <Star className="w-5 h-5" />
                <h3 className="text-lg font-semibold">信用总览</h3>
              </div>
              <div className="p-6 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className={styles.scoreSection}>
                    <div
                      className={styles.scoreCircle}
                      style={{ borderColor: getCreditLevelColor(credit.creditLevel) }}
                    >
                      <div className={styles.scoreValue}>{credit.creditScore}</div>
                      <div className={styles.scoreLabel}>信用分</div>
                    </div>
                    <div className="mt-3 text-center">
                      <Badge variant={getLevelBadgeVariant(credit.creditLevel)}>
                        {getCreditLevelName(credit.creditLevel)}
                      </Badge>
                    </div>
                    <p className="score-description mt-2 text-sm text-gray-500 text-center">
                      信用分数范围：0-100 分
                    </p>
                  </div>

                  <div className={`col-span-2 ${styles.detailSection}`}>
                    <h3 className={styles.sectionTitle}>评分构成</h3>
                    <div className={styles.indicatorGrid}>
                      {indicators.map((indicator) => (
                        <div key={indicator.name} className={styles.indicatorCard}>
                          <div className={styles.indicatorHeader}>
                            <span className={styles.indicatorIcon} style={{ color: indicator.color }}>
                              {indicator.icon}
                            </span>
                            <span className={styles.indicatorName}>{indicator.name}</span>
                            <span className={styles.indicatorWeight}>权重 {indicator.weight}</span>
                          </div>
                          <div className={styles.indicatorValue}>{indicator.value}%</div>
                          <Progress color={indicator.color} value={indicator.value || 0} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                <div className="flex items-center gap-2 p-6 pb-2">
                  <Clock className="w-5 h-5" />
                  <h3 className="text-lg font-semibold">计算信息</h3>
                </div>
                <div className="p-6 pt-2">
                  <div className={styles.infoGrid}>
                    <div className={styles.infoRow}>
                      <span className={styles.label}>上次计算时间</span>
                      <span className={styles.value}>{formatDateTime(credit.lastCalculationTime)}</span>
                    </div>
                    <div className={styles.infoRow}>
                      <span className={styles.label}>手动调整分数</span>
                      <span className={styles.value}>{credit.manualAdjustScore || 0} 分</span>
                    </div>
                    <div className={styles.infoRow}>
                      <span className={styles.label}>调整原因</span>
                      <span className={styles.value}>{credit.adjustReason || '无'}</span>
                    </div>
                    <div className={styles.infoRow}>
                      <span className={styles.label}>调整时间</span>
                      <span className={styles.value}>{formatDateTime(credit.adjustTime)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
                <div className="flex items-center gap-2 p-6 pb-2">
                  <AlertCircle className="w-5 h-5" />
                  <h3 className="text-lg font-semibold">信用等级说明</h3>
                </div>
                <div className="p-6 pt-2">
                  <div className={styles.levelTable}>
                    {LEVEL_ROWS.map((row) => (
                      <div
                        key={row.level}
                        className={`${styles.levelRow} ${credit.creditLevel === row.level ? styles.active : ''}`}
                      >
                        <span className={styles.levelName}>{row.name}</span>
                        <span className={styles.levelRange}>{row.range}</span>
                        <span className={styles.levelDesc}>{row.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
              <div className="flex items-center gap-2 p-6 pb-2">
                <FileText className="w-5 h-5" />
                <h3 className="text-lg font-semibold">信用变更日志</h3>
              </div>
              <div className="p-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="p-3 text-left">事件描述</th>
                        <th className="p-3 text-left w-24">变更前</th>
                        <th className="p-3 text-left w-24">变更后</th>
                        <th className="p-3 text-left w-40">等级变化</th>
                        <th className="p-3 text-left w-24">分数变化</th>
                        <th className="p-3 text-left w-44">时间</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map((row) => (
                        <tr key={row.id} className="border-b last:border-0">
                          <td className="p-3">{row.eventDescription}</td>
                          <td className="p-3">{row.previousScore}</td>
                          <td className="p-3">{row.newScore}</td>
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <Badge variant={getLevelBadgeVariant(row.previousLevel)}>
                                {getCreditLevelName(row.previousLevel)}
                              </Badge>
                              <span className={styles.arrow}>→</span>
                              <Badge variant={getLevelBadgeVariant(row.newLevel)}>
                                {getCreditLevelName(row.newLevel)}
                              </Badge>
                            </div>
                          </td>
                          <td className="p-3">
                            <span
                              className={
                                row.scoreChange > 0
                                  ? styles.textPositive
                                  : row.scoreChange < 0
                                    ? styles.textNegative
                                    : ''
                              }
                            >
                              {row.scoreChange > 0 ? '+' : ''}
                              {row.scoreChange}
                            </span>
                          </td>
                          <td className="p-3">{formatDateTime(row.createdTime)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )
      )}
    </div>
  )
}

export default MerchantCreditDetail
