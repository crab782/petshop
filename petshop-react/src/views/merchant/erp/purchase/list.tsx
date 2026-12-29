import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Input } from '@/components/ui/Input'
import { Search, Plus, Edit, Trash2, Package } from 'lucide-react'
import { toast } from 'sonner'

interface PurchaseItem {
  id: number
  orderNo: string
  productName: string
  category: string
  quantity: number
  price: number
  amount: number
  supplier: string
  purchaseDate: string
  status: 'pending' | 'ordered' | 'arrived' | 'completed'
}

const PurchaseList = () => {
  const [purchases, setPurchases] = useState<PurchaseItem[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  const fetchPurchases = async () => {
    const mockData: PurchaseItem[] = Array.from({ length: 15 }, (_, i) => ({
      id: i + 1,
      orderNo: `PO202605${String(i + 1).padStart(3, '0')}`,
      productName: `商品${i + 1}`,
      category: ['主粮', '零食', '用品', '药品', '玩具'][Math.floor(Math.random() * 5)],
      quantity: Math.floor(Math.random() * 100) + 10,
      price: Math.floor(Math.random() * 500) + 50,
      amount: Math.floor(Math.random() * 50000) + 5000,
      supplier: `供应商${Math.floor(Math.random() * 5) + 1}`,
      purchaseDate: `2026-05-${String(i + 1).padStart(2, '0')}`,
      status: ['pending', 'ordered', 'arrived', 'completed'][Math.floor(Math.random() * 4)] as any
    }))
    setPurchases(mockData)
  }
  const fetchPurchasesRef = useRef(fetchPurchases)
  fetchPurchasesRef.current = fetchPurchases

  const getStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      pending: '待采购',
      ordered: '已下单',
      arrived: '已到货',
      completed: '已完成'
    }
    return map[status] || status
  }

  const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      ordered: 'bg-blue-100 text-blue-800',
      arrived: 'bg-green-100 text-green-800',
      completed: 'bg-gray-100 text-gray-800'
    }
    return map[status] || 'bg-gray-100 text-gray-800'
  }

  const formatCurrency = (value: number) => `¥${value.toLocaleString()}`

  const filteredList = purchases.filter(item => {
    return !searchQuery || 
      item.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.orderNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.supplier.toLowerCase().includes(searchQuery.toLowerCase())
  })

  useEffect(() => {
    fetchPurchasesRef.current()
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-500" />
              采购列表
            </CardTitle>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              新增采购
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索商品名称、订单号、供应商..."
                className="pl-10"
              />
            </div>
            <Button onClick={fetchPurchases}>
              <Search className="h-4 w-4 mr-2" />
              搜索
            </Button>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">ID</TableHead>
                <TableHead>订单号</TableHead>
                <TableHead>商品名称</TableHead>
                <TableHead className="w-24">分类</TableHead>
                <TableHead className="text-right">数量</TableHead>
                <TableHead className="text-right">单价</TableHead>
                <TableHead className="text-right">金额</TableHead>
                <TableHead>供应商</TableHead>
                <TableHead className="w-32">采购日期</TableHead>
                <TableHead className="w-24">状态</TableHead>
                <TableHead className="w-40">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredList.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="text-sm text-gray-500">{row.id}</TableCell>
                  <TableCell className="font-medium">{row.orderNo}</TableCell>
                  <TableCell>{row.productName}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{row.category}</Badge>
                  </TableCell>
                  <TableCell className="text-right">{row.quantity}</TableCell>
                  <TableCell className="text-right">{formatCurrency(row.price)}</TableCell>
                  <TableCell className="text-right font-medium text-red-600">{formatCurrency(row.amount)}</TableCell>
                  <TableCell>{row.supplier}</TableCell>
                  <TableCell className="text-sm">{row.purchaseDate}</TableCell>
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

export default PurchaseList
