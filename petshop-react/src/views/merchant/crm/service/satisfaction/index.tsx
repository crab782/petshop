import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Star, TrendingUp, Users, ThumbsUp } from 'lucide-react'

const SatisfactionPage = () => {
  const [loading] = useState(false)

  const stats = {
    avgSatisfaction: 4.5,
    totalResponses: 1256,
    satisfactionRate: 92.3,
    recommendRate: 88.5
  }

  const distribution = [
    { rating: 5, count: 680, percentage: 54.1 },
    { rating: 4, count: 320, percentage: 25.5 },
    { rating: 3, count: 156, percentage: 12.4 },
    { rating: 2, count: 60, percentage: 4.8 },
    { rating: 1, count: 40, percentage: 3.2 }
  ]

  const maxCount = Math.max(...distribution.map(d => d.count))

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-yellow-500 flex items-center justify-center">
              <Star className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">平均满意度</div>
              <div className="text-2xl font-bold">{stats.avgSatisfaction}分</div>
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
              <div className="text-2xl font-bold">{stats.totalResponses}</div>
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
              <div className="text-2xl font-bold text-green-600">{stats.satisfactionRate}%</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">推荐率</div>
              <div className="text-2xl font-bold text-purple-600">{stats.recommendRate}%</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>满意度分布</CardTitle>
        </CardHeader>
        <CardContent>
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
                    style={{ width: `${(item.count / maxCount) * 100}%` }}
                  />
                </div>
                <div className="w-24 text-right text-sm text-gray-600">
                  {item.count}人 ({item.percentage}%)
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default SatisfactionPage
