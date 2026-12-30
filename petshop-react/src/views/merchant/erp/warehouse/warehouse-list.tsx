import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Search, Plus, Edit, Trash2, Package } from 'lucide-react'
import { toast } from 'sonner'

interface Warehouse {
  id: number
  name: string
  code: string
  type: 'main' | 'sub' | 'temporary'
  address: string
  manager: string
  phone: string
  capacity: number
  usedCapacity: number
  status: 'active' | 'inactive'
}

const WarehouseList = () => {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const fetchWarehouses = async () => {
    setLoading(true)
    try {
      const mockData: Warehouse[] = Array.from({ length: 10 }, (_, i) => ({
        id: i + 1,
        name: `仓库${i + 1}`,
        code: `WH${String(i + 1).padStart(4, '0')}`,
        type: ['main', 'sub', 'temporary'][Math.floor(Math.random() * 3)] as any,
        address: `地址${i + 1}`,
        manager: ['张三', '李四', '王五'][Math.floor(Math.random() * 3)],
        phone: `138${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
        capacity: Math.floor(Math.random() * 10000) + 1000,
        usedCapacity: Math.floor(Math.random() * 8000) + 500,
        status: Math.random() > 0.2 ? 'active' : 'inactive'
      }))
      setWarehouses(mockData)
    } catch (error) {
      toast.error('获取仓库列表失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchWarehousesRef = useRef(fetchWarehouses)
  fetchWarehousesRef.current = fetchWarehouses

  const filteredList = warehouses.filter(item => {
    const matchSearch = !searchQuery || 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.manager.toLowerCase().includes(searchQuery.toLowerCase())
    const matchType = typeFilter === 'all' || item.type === typeFilter
    const matchStatus = statusFilter === 'all' || item.status === statusFilter
    return matchSearch && matchType && matchStatus
  })

  const getTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      main: '主仓库',
      sub: '分仓库',
      temporary: '临时仓库'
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

  const getUsageRate = (warehouse: Warehouse) => {
    return Math.round((warehouse.usedCapacity / warehouse.capacity) * 100)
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
              仓库列表
            </CardTitle>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              新增仓库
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
                placeholder="搜索仓库名称、编码、管理员..."
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类型</SelectItem>
                <SelectItem value="main">主仓库</SelectItem>
                <SelectItem value="sub">分仓库</SelectItem>
                <SelectItem value="temporary">临时仓库</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="active">启用</SelectItem>
                <SelectItem value="inactive">停用</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={() => {}}>
              <Search className="h-4 w-4 mr-2" />
              搜索
            </Button>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">ID</TableHead>
                <TableHead>仓库名称</TableHead>
                <TableHead className="w-32">仓库编码</TableHead>
                <TableHead className="w-24">类型</TableHead>
                <TableHead>地址</TableHead>
                <TableHead className="w-24">管理员</TableHead>
                <TableHead className="w-32">联系电话</TableHead>
                <TableHead className="w-44">容量使用率</TableHead>
                <TableHead className="w-24">状态</TableHead>
                <TableHead className="w-40">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredList.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="text-sm text-gray-500">{row.id}</TableCell>
                  <TableCell>
                    <div className="font-medium">{row.name}</div>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">{row.code}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{getTypeLabel(row.type)}</Badge>
                  </TableCell>
                  <TableCell className="text-sm">{row.address}</TableCell>
                  <TableCell className="text-sm">{row.manager}</TableCell>
                  <TableCell className="text-sm">{row.phone}</TableCell>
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
              {filteredList.length === 0 && !loading && (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8 text-gray-500">暂无仓库数据</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default WarehouseList
