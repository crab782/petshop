import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Users, Edit, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

interface WarehouseStaff {
  id: number
  name: string
  employeeNo: string
  warehouseName: string
  position: 'manager' | 'supervisor' | 'worker'
  phone: string
  entryDate: string
  status: 'active' | 'inactive'
}

const WarehouseStaff = () => {
  const [staff, setStaff] = useState<WarehouseStaff[]>([])

  const fetchStaff = async () => {
    const mockData: WarehouseStaff[] = Array.from({ length: 12 }, (_, i) => ({
      id: i + 1,
      name: `员工${i + 1}`,
      employeeNo: `EMP${String(i + 1).padStart(5, '0')}`,
      warehouseName: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
      position: ['manager', 'supervisor', 'worker'][Math.floor(Math.random() * 3)] as any,
      phone: `138${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
      entryDate: `202${Math.floor(Math.random() * 4) + 1}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
      status: Math.random() > 0.2 ? 'active' : 'inactive'
    }))
    setStaff(mockData)
  }
  const fetchStaffRef = useRef(fetchStaff)
  fetchStaffRef.current = fetchStaff

  const getPositionLabel = (position: string) => {
    const map: Record<string, string> = {
      manager: '仓库经理',
      supervisor: '主管',
      worker: '仓管员'
    }
    return map[position] || position
  }

  const getStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      active: '在职',
      inactive: '离职'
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

  useEffect(() => {
    fetchStaffRef.current()
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-500" />
              仓库人员管理
            </CardTitle>
            <Button>
              新增人员
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">ID</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead className="w-32">员工编号</TableHead>
                <TableHead>所属仓库</TableHead>
                <TableHead className="w-24">职位</TableHead>
                <TableHead className="w-32">联系电话</TableHead>
                <TableHead className="w-32">入职日期</TableHead>
                <TableHead className="w-24">状态</TableHead>
                <TableHead className="w-40">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staff.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="text-sm text-gray-500">{row.id}</TableCell>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell className="text-sm text-gray-600">{row.employeeNo}</TableCell>
                  <TableCell>{row.warehouseName}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{getPositionLabel(row.position)}</Badge>
                  </TableCell>
                  <TableCell>{row.phone}</TableCell>
                  <TableCell className="text-sm">{row.entryDate}</TableCell>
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

export default WarehouseStaff
