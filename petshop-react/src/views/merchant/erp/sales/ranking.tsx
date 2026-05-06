import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Trophy, TrendingUp } from 'lucide-react'

interface RankingItem {
  rank: number
  productName: string
  category: string
  salesCount: number
  salesAmount: number
  profitAmount: number
}

const SalesRanking = () => {
  const [rankings, setRankings] = useState<RankingItem[]>([])
  const [rankType, setRankType] = useState<'sales' | 'profit'>('sales')

  const fetchRankings = async () => {
    const mockData: RankingItem[] = Array.from({ length: 20 }, (_, i) => ({
      rank: i + 1,
      productName: `商品${i + 1}`,
      category: ['主粮', '零食', '用品', '药品', '玩具'][Math.floor(Math.random() * 5)],
      salesCount: Math.floor(Math.random() * 1000) + 100,
      salesAmount: Math.floor(Math.random() * 100000) + 10000,
      profitAmount: Math.floor(Math.random() * 50000) + 5000
    }))
    setRankings(mockData)
  }

  const formatCurrency = (value: number) => `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`

  useEffect(() => {
    fetchRankings()
  }, [rankType])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              销售排行榜
            </CardTitle>
            <div className="flex gap-2">
              <Button 
                variant={rankType === 'sales' ? 'default' : 'outline'} 
                onClick={() => setRankType('sales')}
              >
                按销量
              </Button>
              <Button 
                variant={rankType === 'profit' ? 'default' : 'outline'} 
                onClick={() => setRankType('profit')}
              >
                按利润
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {rankings.slice(0, 3).map((item, index) => (
              <Card key={item.rank}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xl
                      ${index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : 'bg-orange-500'}`}>
                      {item.rank}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{item.productName}</div>
                      <div className="text-sm text-muted-foreground">{item.category}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold text-red-600">
                        {rankType === 'sales' ? item.salesCount : formatCurrency(item.profitAmount)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {rankType === 'sales' ? '件' : '利润'}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">排名</TableHead>
                <TableHead>商品名称</TableHead>
                <TableHead className="w-24">分类</TableHead>
                <TableHead className="text-right">销售数量</TableHead>
                <TableHead className="text-right">销售金额</TableHead>
                <TableHead className="text-right">利润金额</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rankings.map((item) => (
                <TableRow key={item.rank}>
                  <TableCell>
                    <Badge className={item.rank <= 3 ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}>
                      {item.rank}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{item.productName}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{item.category}</Badge>
                  </TableCell>
                  <TableCell className="text-right">{item.salesCount}</TableCell>
                  <TableCell className="text-right font-medium text-red-600">{formatCurrency(item.salesAmount)}</TableCell>
                  <TableCell className="text-right font-medium text-green-600">{formatCurrency(item.profitAmount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default SalesRanking
