import { useEffect, useState, type KeyboardEvent , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Search, Loader2, Inbox } from 'lucide-react'
import { getUserPurchasedServices, type UserPurchasedService } from '@/api/user'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import { DataPagination } from '@/components/business/DataPagination'
import styles from './index.module.css'

const statusOptions = [
  { label: '全部', value: 'all' },
  { label: '待使用', value: 'active' },
  { label: '已使用', value: 'used' },
  { label: '已过期', value: 'expired' },
]

const statusLabels: Record<string, string> = {
  active: '待使用',
  used: '已使用',
  expired: '已过期',
}

const statusBadgeClass: Record<string, string> = {
  active: 'bg-green-100 text-green-700 hover:bg-green-100',
  used: 'bg-gray-100 text-gray-700 hover:bg-gray-100',
  expired: 'bg-red-100 text-red-700 hover:bg-red-100',
}

const getStatusLabel = (status: string) => statusLabels[status] || status
const getStatusClass = (status: string) =>
  statusBadgeClass[status] || 'bg-gray-100 text-gray-700 hover:bg-gray-100'

/** 对应 Vue views/user/user-services/index.vue：我的服务列表 */
const UserServices = () => {
  const navigate = useNavigate()
  const [searchKeyword, setSearchKeyword] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [services, setServices] = useState<UserPurchasedService[]>([])
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [total, setTotal] = useState(0)
  const pageSize = 8

  const loadServices = async (
    page = currentPage,
    keyword = searchKeyword,
    status = selectedStatus
  ) => {
    setLoading(true)
    try {
      const response = await getUserPurchasedServices({
        keyword,
        status: status === 'all' ? '' : status,
        page: page - 1,
        pageSize,
      })
      if (response) {
        const list = response.data || []
        setServices(list)
        setTotal(response.total || 0)
      }
    } catch (error) {
      console.error('加载服务列表失败:', error)
      toast.error('加载服务列表失败')
    } finally {
      setLoading(false)
    }
  }
  const loadServicesRef = useRef(loadServices)
  loadServicesRef.current = loadServices

  useEffect(() => {
    void loadServicesRef.current()
  }, [])

  const handleSearch = () => {
    setCurrentPage(1)
    void loadServicesRef.current(1, searchKeyword, selectedStatus)
  }

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') handleSearch()
  }

  const handleStatusChange = (value: string) => {
    setSelectedStatus(value)
    setCurrentPage(1)
    void loadServicesRef.current(1, searchKeyword, value)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    void loadServicesRef.current(page, searchKeyword, selectedStatus)
  }

  const handleDetail = (service: UserPurchasedService) => {
    navigate(`/user/services/detail/${service.serviceId}`)
  }

  return (
    <div className={styles.servicesPage}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>我的服务</h1>
        <p className={styles.pageDescription}>管理您已购买的宠物服务</p>
      </div>

      <div className={styles.searchSection}>
        <div className={styles.searchRow}>
          <div className={styles.searchCol}>
            <div className={styles.searchInput}>
              <div className="flex">
                <input
                  aria-label="搜索服务名称"
                  value={searchKeyword}
                  onChange={(event) => setSearchKeyword(event.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="搜索服务名称"
                  className="h-10 flex-1 rounded-l-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <Button
                  type="button"
                  aria-label="搜索"
                  className="rounded-l-none"
                  onClick={handleSearch}
                >
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
          <div className={styles.statusCol}>
            <Select value={selectedStatus} onValueChange={handleStatusChange}>
              <SelectTrigger className={styles.statusSelect} aria-label="服务状态">
                <SelectValue placeholder="服务状态" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className={styles.servicesContent}>
        {loading && (
          <div className={styles.loadingOverlay} data-testid="loading">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {services.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <Inbox className="h-12 w-12 mb-3 opacity-40" />
            <p>暂无已购买的服务</p>
          </div>
        ) : (
          <div className={styles.container}>
            <Table className={styles.servicesTable}>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[180px]">服务名称</TableHead>
                  <TableHead className="min-w-[120px]">商家</TableHead>
                  <TableHead className="w-[100px]">价格</TableHead>
                  <TableHead className="w-[150px]">购买日期</TableHead>
                  <TableHead className="w-[150px]">有效期至</TableHead>
                  <TableHead className="w-[100px]">状态</TableHead>
                  <TableHead className="w-[120px] text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {services.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.name}</TableCell>
                    <TableCell>{row.merchant}</TableCell>
                    <TableCell>¥{row.price}</TableCell>
                    <TableCell>{row.purchaseDate}</TableCell>
                    <TableCell>{row.expiryDate}</TableCell>
                    <TableCell>
                      <Badge className={getStatusClass(row.status)}>
                        {getStatusLabel(row.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleDetail(row)}
                      >
                        查看详情
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className={styles.paginationContainer}>
              <DataPagination
                currentPage={currentPage}
                pageSize={pageSize}
                total={total}
                showSizeChanger={false}
                showTotal
                onPageChange={handlePageChange}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default UserServices
