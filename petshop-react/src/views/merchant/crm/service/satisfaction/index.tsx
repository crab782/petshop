import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Star, TrendingUp, Users, ThumbsUp } from 'lucide-react'
import { getServiceSurveys, getSurveyStats, ServiceSurvey, SurveyStats } from '@/api/crm'
import { toast } from 'sonner'

const SatisfactionPage = () => {
  const [surveys, setSurveys] = useState<ServiceSurvey[]>([])
  const [selectedId, setSelectedId] = useState<number>(0)
  const [stats, setStats] = useState<SurveyStats | null>(null)
  const [loading, setLoading] = useState(false)

  const fetchSurveys = async () => {
    try {
      const res: any = await getServiceSurveys({ page: 1, pageSize: 50 })
      const list: ServiceSurvey[] = Array.isArray(res) ? res : (res?.data ?? [])
      setSurveys(list)
      if (list.length > 0) {
        setSelectedId(list[0].id)
      } else {
        setSelectedId(0)
      }
    } catch (error) {
      console.error('获取问卷列表失败:', error)
      toast.error('获取问卷列表失败')
    }
  }

  const fetchStats = async (id: number) => {
    if (!id) {
      setStats(null)
      return
    }
    setLoading(true)
    try {
      const res = await getSurveyStats(id)
      setStats(res || null)
    } catch (error) {
      console.error('获取问卷统计失败:', error)
      toast.error('获取问卷统计失败')
      setStats(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSurveys()
  }, [])

  useEffect(() => {
    if (selectedId > 0) {
      fetchStats(selectedId)
    } else {
      setStats(null)
    }
  }, [selectedId])

  const distribution = stats?.satisfactionDistribution ?? []
  const maxCount = distribution.length > 0 ? Math.max(...distribution.map(d => d.count)) : 1
  const satisfactionRate = stats && stats.totalResponses > 0
    ? Math.round((stats.satisfactionDistribution || [])
        .filter(d => d.rating >= 4)
        .reduce((sum, d) => sum + d.count, 0) / stats.totalResponses * 1000) / 10
    : 0

  return (
    <div className="p-6">
      <Card className="mb-6">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>满意度调查</CardTitle>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(Number(e.target.value))}
              className="px-3 py-2 border rounded-md text-sm"
            >
              {surveys.length === 0 && <option value={0}>暂无问卷</option>}
              {surveys.map((s) => (
                <option key={s.id} value={s.id}>{s.title}</option>
              ))}
            </select>
          </div>
        </CardHeader>
      </Card>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : !stats ? (
        <Card>
          <CardContent className="p-6 text-center text-gray-500 py-12">
            暂无满意度调查数据
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-yellow-500 flex items-center justify-center">
                  <Star className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="text-sm text-gray-500">平均满意度</div>
                  <div className="text-2xl font-bold">{(stats.avgSatisfaction || 0).toFixed(1)}分</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="text-sm text-gray-500">总评价数</div>
                  <div className="text-2xl font-bold">{stats.totalResponses || 0}</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
                  <ThumbsUp className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="text-sm text-gray-500">满意率</div>
                  <div className="text-2xl font-bold text-green-600">{satisfactionRate}%</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
                <div>
                  <div className="text-sm text-gray-500">问卷数量</div>
                  <div className="text-2xl font-bold text-purple-600">{surveys.length}</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>满意度分布</CardTitle>
            </CardHeader>
            <CardContent>
              {distribution.length === 0 ? (
                <div className="text-center text-gray-500 py-8">暂无分布数据</div>
              ) : (
                <div className="space-y-4">
                  {distribution.map((item) => (
                    <div key={item.rating} className="flex items-center gap-4">
                      <div className="flex items-center gap-1 w-20">
                        <span className="text-yellow-500">{'★'.repeat(item.rating)}</span>
                        <span className="text-sm text-gray-500">{item.rating}分</span>
                      </div>
                      <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full transition-all"
                          style={{ width: `${maxCount > 0 ? (item.count / maxCount) * 100 : 0}%` }}
                        />
                      </div>
                      <div className="w-24 text-right text-sm text-gray-600">
                        {item.count}人 ({item.percentage}%)
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

export default SatisfactionPage
