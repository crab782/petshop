import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Box, Plus, Edit, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

interface Shelf {
  id: number
  code: string
  warehouseName: string
  location: string
  type: 'standard' | 'heavy' | 'light' | 'special'
  layers: number
  capacity: number
  usedCapacity: number
  status: 'available' | 'occupied' | 'maintenance'
}

const ShelfList = () => {
  const [shelves, setShelves] = useState<Shelf[]>([])

  const fetchShelves = async () => {
    const mockData: Shelf[] = Array.from({ length: 15 }, (_, i) => ({
      id: i + 1,
      code: `SH${String(i + 1).padStart(4, '0')}`,
      warehouseName: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
      location: `库区${String.fromCharCode(65 + Math.floor(Math.random() * 6))}-${Math.floor(Math.random() * 100)}`,
      type: ['standard', 'heavy', 'light', 'special'][Math.floor(Math.random() * 4)] as any,
      layers: Math.floor(Math.random() * 5) + 3,
      capacity: Math.floor(Math.random() * 1000) + 200,
      usedCapacity: Math.floor(Math.random() * 800) + 100,
      status: ['available', 'occupied', 'maintenance'][Math.floor(Math.random() * 3)] as any
    }))
    setShelves(mockData)
  }
  const fetchShelvesRef = useRef(fetchShelves)
  fetchShelvesRef.current = fetchShelves

  const getTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      standard: '标准货架',
      heavy: '重型货架',
      light: '轻型货架',
      special: '特殊货架'
    }
    return map[type] || type
  }

  const getStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      available: '空闲',
      occupied: '使用中',
      maintenance: '维护中'
    }
    return map[status] || status
  }

  const getStatusColor = (status: string) => {
    const map: Record<string, string> = {
      available: 'bg-green-100 text-green-800',
      occupied: 'bg-blue-100 text-blue-800',
      maintenance: 'bg-yellow-100 text-yellow-800'
    }
    return map[status] || 'bg-gray-100 text-gray-800'
  }

  const getUsageRate = (shelf: Shelf) => {
    return Math.round((shelf.usedCapacity / shelf.capacity) * 100)
  }

  useEffect(() => {
    fetchShelvesRef.current()
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Box className="w-5 h-5 text-blue-500" />
              货架列表
            </CardTitle>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              新增货架
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">ID</TableHead>
                <TableHead>货架编码</TableHead>
                <TableHead>所属仓库</TableHead>
                <TableHead>库位</TableHead>
                <TableHead className="w-24">类型</TableHead>
                <TableHead className="w-20">层数</TableHead>
                <TableHead className="w-32">容量</TableHead>
                <TableHead className="w-44">使用率</TableHead>
                <TableHead className="w-24">状态</TableHead>
                <TableHead className="w-40">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shelves.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="text-sm text-gray-500">{row.id}</TableCell>
                  <TableCell className="font-medium">{row.code}</TableCell>
                  <TableCell>{row.warehouseName}</TableCell>
                  <TableCell>{row.location}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{getTypeLabel(row.type)}</Badge>
                  </TableCell>
                  <TableCell className="text-center">{row.layers}</TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{row.usedCapacity} / {row.capacity}</div>
                    </div>
                  </TableCell>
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

export default ShelfList
