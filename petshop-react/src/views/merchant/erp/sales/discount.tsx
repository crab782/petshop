import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Percent, Plus, Edit, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

interface DiscountRule {
  id: number
  name: string
  type: 'percentage' | 'fixed' | 'tiered'
  value: number
  minAmount: number
  maxAmount?: number
  applicableProducts: string
  startTime: string
  endTime: string
  status: 'active' | 'inactive'
}

const SalesDiscount = () => {
  const [rules, setRules] = useState<DiscountRule[]>([])

  const fetchRules = async () => {
    const mockData: DiscountRule[] = Array.from({ length: 8 }, (_, i) => ({
      id: i + 1,
      name: `折扣规则${i + 1}`,
      type: ['percentage', 'fixed', 'tiered'][Math.floor(Math.random() * 3)] as any,
      value: Math.floor(Math.random() * 50) + 5,
      minAmount: Math.floor(Math.random() * 1000) + 100,
      maxAmount: Math.floor(Math.random() * 5000) + 2000,
      applicableProducts: ['全部商品', '指定分类', '指定商品'][Math.floor(Math.random() * 3)],
      startTime: `2026-05-0${Math.floor(Math.random() * 9) + 1}`,
      endTime: `2026-06-0${Math.floor(Math.random() * 9) + 1}`,
      status: Math.random() > 0.3 ? 'active' : 'inactive'
    }))
    setRules(mockData)
  }
  const fetchRulesRef = useRef(fetchRules)
  fetchRulesRef.current = fetchRules

  const getTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      percentage: '百分比折扣',
      fixed: '固定金额',
      tiered: '阶梯折扣'
    }
    return map[type] || type
  }

  const getStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      active: '启用',
      inactive: '停用'
    }
    return map[status] || status
  }

  const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-800'
    }
    return map[status] || 'bg-gray-100 text-gray-800'
  }

  const formatValue = (rule: DiscountRule) => {
    if (rule.type === 'percentage') {
      return `${rule.value}%`
    }
    return `¥${rule.value}`
  }

  useEffect(() => {
    fetchRulesRef.current()
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Percent className="w-5 h-5 text-blue-500" />
              折扣管理
            </CardTitle>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              新增折扣
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">ID</TableHead>
                <TableHead>规则名称</TableHead>
                <TableHead className="w-32">折扣类型</TableHead>
                <TableHead className="w-24">折扣值</TableHead>
                <TableHead className="w-32">最低金额</TableHead>
                <TableHead>适用商品</TableHead>
                <TableHead className="w-44">有效期</TableHead>
                <TableHead className="w-24">状态</TableHead>
                <TableHead className="w-40">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rules.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="text-sm text-gray-500">{row.id}</TableCell>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{getTypeLabel(row.type)}</Badge>
                  </TableCell>
                  <TableCell className="font-medium text-red-600">{formatValue(row)}</TableCell>
                  <TableCell className="text-sm">¥{row.minAmount}</TableCell>
                  <TableCell>{row.applicableProducts}</TableCell>
                  <TableCell className="text-sm">
                    {row.startTime} 至 {row.endTime}
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(row.status)}>
                      {getStatusLabel(row.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-1" />
                        编辑
                      </Button>
                      <Button variant="destructive" size="sm">
                        <Trash2 className="h-4 w-4 mr-1" />
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default SalesDiscount
