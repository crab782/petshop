import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { TrendingUp, TrendingDown, DollarSign, Percent } from 'lucide-react'

const ProfitPage = () => {
  const profitData = [
    { month: '1月', revenue: 98500, cost: 42000, profit: 56500 },
    { month: '2月', revenue: 105000, cost: 38500, profit: 66500 },
    { month: '3月', revenue: 112000, cost: 41000, profit: 71000 },
    { month: '4月', revenue: 108000, cost: 39800, profit: 68200 },
    { month: '5月', revenue: 118000, cost: 43200, profit: 74800 },
    { month: '6月', revenue: 125000, cost: 44500, profit: 80500 },
  ]

  const maxProfit = Math.max(...profitData.map(d => d.profit))

  return (
    <div className="p-6">
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">本月利润</div>
              <div className="text-2xl font-bold text-green-600">¥83,300</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">本月营收</div>
              <div className="text-2xl font-bold">¥128,500</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-red-500 flex items-center justify-center">
              <TrendingDown className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">本月成本</div>
              <div className="text-2xl font-bold text-red-600">¥45,200</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center">
              <Percent className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">利润率</div>
              <div className="text-2xl font-bold text-purple-600">64.8%</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>利润趋势</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-around h-48 pt-4">
            {profitData.map((item, index) => (
              <div key={index} className="flex flex-col items-center gap-1">
                <div className="text-sm font-medium text-green-600">¥{(item.profit / 1000).toFixed(0)}k</div>
                <div
                  className="w-10 bg-gradient-to-t from-green-400 to-green-600 rounded-t transition-all"
                  style={{ height: `${(item.profit / maxProfit) * 150}px` }}
                />
                <span className="text-xs text-gray-500">{item.month}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ProfitPage
