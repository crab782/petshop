import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Package, Edit, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

interface WarehouseListItem {
  id: number
  name: string
  code: string
  type: 'general' | 'cold_chain' | 'hazardous'
  area: number
  capacity: number
  currentStock: number
  manager: string
  status: 'active' | 'inactive'
}

const WarehouseListMain = () => {
  const [warehouses, setWarehouses] = useState<WarehouseListItem[]>([])

  const fetchWarehouses = async () => {
    const mockData: WarehouseListItem[] = Array.from({ length: 10 }, (_, i) => ({
      id: i + 1,
      name: `仓库${i + 1}`,
      code: `WH${String(i + 1).padStart(4, '0')}`,
      type: ['general', 'cold_chain', 'hazardous'][Math.floor(Math.random() * 3)] as any,
      area: Math.floor(Math.random() * 5000) + 500,
      capacity: Math.floor(Math.random() * 10000) + 1000,
      currentStock: Math.floor(Math.random() * 8000) + 500,
      manager: ['张三', '李四', '王五'][Math.floor(Math.random() * 3)],
      status: Math.random() > 0.2 ? 'active' : 'inactive'
    }))
    setWarehouses(mockData)
  }
  const fetchWarehousesRef = useRef(fetchWarehouses)
  fetchWarehousesRef.current = fetchWarehouses

  const getTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      general: '普通仓库',
      cold_chain: '冷链仓库',
      hazardous: '危险品仓库'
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

  const getUsageRate = (warehouse: WarehouseListItem) => {
    return Math.round((warehouse.currentStock / warehouse.capacity) * 100)
  }

  useEffect(() => {
    fetchWarehousesRef.current()
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-500" />
              仓库主列表
            </CardTitle>
            <Button>
              新增仓库
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">ID</TableHead>
                <TableHead>仓库名称</TableHead>
                <TableHead className="w-32">仓库编码</TableHead>
                <TableHead className="w-24">类型</TableHead>
                <TableHead className="text-right">面积 (㎡)</TableHead>
                <TableHead className="text-right">容量</TableHead>
                <TableHead className="text-right">当前库存</TableHead>
                <TableHead className="w-44">使用率</TableHead>
                <TableHead>管理员</TableHead>
                <TableHead className="w-24">状态</TableHead>
                <TableHead className="w-40">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {warehouses.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="text-sm text-gray-500">{row.id}</TableCell>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell className="text-sm text-gray-600">{row.code}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{getTypeLabel(row.type)}</Badge>
                  </TableCell>
                  <TableCell className="text-right">{row.area.toLocaleString()}</TableCell>
                  <TableCell className="text-right">{row.capacity.toLocaleString()}</TableCell>
                  <TableCell className="text-right font-medium">{row.currentStock.toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${getUsageRate(row) > 80 ? 'bg-red-500' : 'bg-blue-500'}`}
                          style={{ width: `${getUsageRate(row)}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 w-10">{getUsageRate(row)}%</span>
                    </div>
                  </TableCell>
                  <TableCell>{row.manager}</TableCell>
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

export default WarehouseListMain
