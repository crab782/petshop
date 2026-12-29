import { useEffect, useMemo, useState , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Search, Truck, MapPin, Star, Clock, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  getServices,
  getServicesByKeyword,
  getProducts,
  type Service,
  type Product,
} from '@/api/user'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'

type ServiceType =
  | 'all'
  | 'grooming'
  | 'medical'
  | 'boarding'
  | 'training'
  | 'transportation'
  | 'funeral'
  | 'other'

const serviceTabs: Record<string, string> = {
  all: '全部',
  grooming: '美容洗护',
  medical: '医疗服务',
  boarding: '寄养服务',
  training: '训练服务',
  transportation: '出行服务',
  funeral: '殡葬服务',
  other: '其他服务',
}

const serviceTypeColors: Record<string, string> = {
  grooming: 'bg-green-100 text-green-700 border-green-200',
  medical: 'bg-blue-100 text-blue-700 border-blue-200',
  boarding: 'bg-amber-100 text-amber-700 border-amber-200',
  training: 'bg-gray-100 text-gray-700 border-gray-200',
  transportation: 'bg-red-100 text-red-700 border-red-200',
  funeral: 'bg-slate-100 text-slate-700 border-slate-200',
  other: 'bg-gray-100 text-gray-500 border-gray-200',
}

const categories = [
  { label: '全部', value: 'all' },
  { label: '宠物美容', value: 'beauty' },
  { label: '宠物寄养', value: 'boarding' },
  { label: '健康体检', value: 'health' },
  { label: '宠物饮食', value: 'food' },
  { label: '宠物训练', value: 'training' },
]

const sortOptions = [
  { label: '默认排序', value: 'default' },
  { label: '价格从低到高', value: 'price_asc' },
  { label: '价格从高到低', value: 'price_desc' },
  { label: '评分从高到低', value: 'rating_desc' },
  { label: '时长从短到长', value: 'duration_asc' },
  { label: '时长从长到短', value: 'duration_desc' },
]

const getServiceTypeLabel = (type?: string) => (type ? serviceTypeLabels[type] || '其他服务' : '其他服务')
const serviceTypeLabels: Record<string, string> = serviceTabs

const getServiceTypeColor = (type?: string) =>
  type ? serviceTypeColors[type] || serviceTypeColors.other : serviceTypeColors.other

const formatDuration = (minutes: number) => {
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }
  return `${minutes}分钟`
}

const isProduct = (item: Service | Product): item is Product => 'stock' in item
const getStarArray = (rating: number) => Array.from({ length: 5 }, (_, index) => index < rating)
const hasRequirements = (service: Service) =>
  !!service.requirements && service.requirements.trim().length > 0

/** 对应 Vue views/user/service-list/index.vue：服务/商品列表（查询、筛选、排序、分页） */
const ServiceList = () => {
  const navigate = useNavigate()
  const [searchKeyword, setSearchKeyword] = useState('')
  const [currentType, setCurrentType] = useState<ServiceType>('all')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [productType, setProductType] = useState('all')
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000])
  const [durationRange, setDurationRange] = useState<[number, number]>([0, 240])
  const [ratingFilter, setRatingFilter] = useState(0)
  const [sortBy, setSortBy] = useState('default')
  const [serviceList, setServiceList] = useState<Service[]>([])
  const [productList, setProductList] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)
  const [showFilterPanel, setShowFilterPanel] = useState(false)
  const [activeView, setActiveView] = useState<'services' | 'products'>('services')

  const fetchServices = async (
    view = activeView,
    keyword = searchKeyword,
    type = currentType
  ) => {
    setLoading(true)
    try {
      if (view === 'services') {
        if (keyword) {
          setServiceList((await getServicesByKeyword(keyword)) || [])
        } else {
          const serviceType = type !== 'all' ? type : undefined
          setServiceList((await getServices({ serviceType })) || [])
        }
      } else {
        setProductList((await getProducts({ page: 1, pageSize: 100 })) || [])
      }
    } catch {
      toast.error('获取列表失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchServicesRef = useRef(fetchServices)
  fetchServicesRef.current = fetchServices

  useEffect(() => {
    void fetchServicesRef.current()
  }, [])

  const filteredAndSortedList = useMemo(() => {
    let list: any[] = activeView === 'services' ? [...serviceList] : [...productList]

    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      list = list.filter(
        (item) =>
          item.name.toLowerCase().includes(keyword) ||
          (item.description && item.description.toLowerCase().includes(keyword)) ||
          (item.merchantName && item.merchantName.toLowerCase().includes(keyword))
      )
    }

    if (activeView === 'products' && productType !== 'all') {
      list = list.filter((item) => item.type === productType)
    }
    if (selectedCategory !== 'all') {
      list = list.filter((item) => item.category === selectedCategory)
    }
    list = list.filter((item) => {
      const price = item.price || 0
      return price >= priceRange[0] && price <= priceRange[1]
    })
    if (activeView === 'services') {
      list = list.filter((item) => {
        const duration = item.duration || 60
        return duration >= durationRange[0] && duration <= durationRange[1]
      })
    }
    if (ratingFilter > 0) {
      list = list.filter((item) => (item.rating || 4.5) >= ratingFilter)
    }

    switch (sortBy) {
      case 'price_asc':
        list.sort((a, b) => (a.price || 0) - (b.price || 0))
        break
      case 'price_desc':
        list.sort((a, b) => (b.price || 0) - (a.price || 0))
        break
      case 'rating_desc':
        list.sort((a, b) => (b.rating || 4.5) - (a.rating || 4.5))
        break
      case 'duration_asc':
        list.sort((a, b) => ((a as Service).duration || 60) - ((b as Service).duration || 60))
        break
      case 'duration_desc':
        list.sort((a, b) => ((b as Service).duration || 60) - ((a as Service).duration || 60))
        break
      default:
        break
    }
    return list
  }, [
    activeView,
    serviceList,
    productList,
    searchKeyword,
    productType,
    selectedCategory,
    priceRange,
    durationRange,
    ratingFilter,
    sortBy,
  ])

  const total = filteredAndSortedList.length
  const totalPages = Math.ceil(total / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const paginatedList = filteredAndSortedList.slice(startIndex, startIndex + pageSize)

  const handleSearch = () => {
    setCurrentPage(1)
    void fetchServicesRef.current(activeView, searchKeyword, currentType)
  }

  const handleTabChange = (type: ServiceType) => {
    setCurrentType(type)
    setCurrentPage(1)
    void fetchServicesRef.current(activeView, searchKeyword, type)
  }

  const handleViewChange = (view: 'services' | 'products') => {
    setActiveView(view)
    setCurrentPage(1)
    void fetchServicesRef.current(view, searchKeyword, currentType)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const resetFilters = () => {
    setSearchKeyword('')
    setSelectedCategory('all')
    setProductType('all')
    setPriceRange([0, 1000])
    setDurationRange([0, 240])
    setRatingFilter(0)
    setSortBy('default')
    setCurrentPage(1)
  }

  const handleBook = (service: Service) => {
    navigate(`/user/appointments/book?serviceId=${service.id}&serviceType=${service.serviceType || 'other'}`)
  }

  const handleViewMerchant = (merchantId: number) => {
    navigate(`/user/shop/${merchantId}`)
  }

  const pageSizeOptions = [8, 16, 24, 32]
  const pageWindowStart = Math.max(1, Math.min(currentPage - 2, totalPages - 4))
  const pageButtons = Array.from({ length: Math.min(5, totalPages) }, (_, index) => pageWindowStart + index)

  return (
    <div className="max-w-[1200px] mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 m-0">服务项目</h1>
        <div className="flex items-center gap-4">
          <div className="flex border rounded-lg overflow-hidden">
            {(['services', 'products'] as const).map((view) => (
              <button
                key={view}
                type="button"
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activeView === view
                    ? 'bg-primary text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
                onClick={() => handleViewChange(view)}
              >
                {view === 'services' ? '服务' : '商品'}
              </button>
            ))}
          </div>
          <Button
            type="button"
            variant={showFilterPanel ? 'default' : 'outline'}
            className="flex items-center gap-2"
            onClick={() => setShowFilterPanel((prev) => !prev)}
          >
            <Search className="w-4 h-4" />
            {showFilterPanel ? '收起筛选' : '高级筛选'}
          </Button>
        </div>
      </div>

      {activeView === 'services' && (
        <div className="mb-5 border-b">
          <div className="flex gap-1 overflow-x-auto pb-px">
            {Object.entries(serviceTabs).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  currentType === key
                    ? 'text-primary border-primary'
                    : 'text-gray-500 border-transparent hover:text-gray-700'
                }`}
                onClick={() => handleTabChange(key as ServiceType)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeView === 'products' && (
        <div className="mb-5">
          <Select
            value={productType}
            onValueChange={(value) => {
              setProductType(value)
              setCurrentPage(1)
              void fetchServicesRef.current(activeView, searchKeyword, currentType)
            }}
          >
            <SelectTrigger className="w-[200px]" aria-label="选择商品类型">
              <SelectValue placeholder="选择商品类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部商品</SelectItem>
              <SelectItem value="live_pet">活体宠物</SelectItem>
              <SelectItem value="pet_supplies">宠物用品</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {showFilterPanel && (
        <Card className="mb-5">
          <CardContent className="p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">关键词</label>
                <div className="flex gap-2">
                  <Input
                    aria-label="关键词"
                    className="flex-1"
                    placeholder="搜索服务名称"
                    value={searchKeyword}
                    onChange={(event) => setSearchKeyword(event.target.value)}
                    onKeyDown={(event) => event.key === 'Enter' && handleSearch()}
                  />
                  <Button type="button" onClick={handleSearch} aria-label="搜索">
                    <Search className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  价格区间: ¥{priceRange[0]} - ¥{priceRange[1]}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    aria-label="最低价格"
                    type="range"
                    value={priceRange[0]}
                    min={0}
                    max={1000}
                    step={10}
                    onChange={(event) => {
                      setPriceRange([Number(event.target.value), priceRange[1]])
                      setCurrentPage(1)
                    }}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <input
                    aria-label="最高价格"
                    type="range"
                    value={priceRange[1]}
                    min={0}
                    max={1000}
                    step={10}
                    onChange={(event) => {
                      setPriceRange([priceRange[0], Number(event.target.value)])
                      setCurrentPage(1)
                    }}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  时长区间: {durationRange[0]}分钟 - {durationRange[1]}分钟
                </label>
                <div className="flex items-center gap-2">
                  <input
                    aria-label="最小时长"
                    type="range"
                    value={durationRange[0]}
                    min={0}
                    max={240}
                    step={15}
                    onChange={(event) => {
                      setDurationRange([Number(event.target.value), durationRange[1]])
                      setCurrentPage(1)
                    }}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <input
                    aria-label="最大时长"
                    type="range"
                    value={durationRange[1]}
                    min={0}
                    max={240}
                    step={15}
                    onChange={(event) => {
                      setDurationRange([durationRange[0], Number(event.target.value)])
                      setCurrentPage(1)
                    }}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">最低评分</label>
                <div className="flex items-center gap-1">
                  {getStarArray(ratingFilter).map((isFilled, index) => (
                    <Star
                      key={index}
                      role="button"
                      aria-label={`${index + 1}星`}
                      className={`w-5 h-5 cursor-pointer ${
                        isFilled ? 'text-amber-400 fill-amber-400' : 'text-gray-300'
                      }`}
                      onClick={() => {
                        setRatingFilter(index + 1)
                        setCurrentPage(1)
                      }}
                    />
                  ))}
                  <span className="text-sm text-gray-500 ml-2">
                    {ratingFilter > 0 ? `${ratingFilter}分以上` : '不限'}
                  </span>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">排序方式</label>
                <Select
                  value={sortBy}
                  onValueChange={(value) => {
                    setSortBy(value)
                    setCurrentPage(1)
                  }}
                >
                  <SelectTrigger className="w-full" aria-label="排序方式">
                    <SelectValue placeholder="请选择排序方式" />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button type="button" variant="outline" onClick={resetFilters}>
                  重置筛选
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-between items-center mb-4">
        <span className="text-sm text-gray-600">
          共找到 <strong className="text-primary">{total}</strong> 个
          {activeView === 'services' ? '服务' : '商品'}
        </span>
        <Select
          value={sortBy}
          onValueChange={(value) => {
            setSortBy(value)
            setCurrentPage(1)
          }}
        >
          <SelectTrigger className="w-[150px]" aria-label="排序">
            <SelectValue placeholder="排序" />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="min-h-[400px]">
        {loading ? (
          <div className="flex items-center justify-center py-20" data-testid="loading">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : paginatedList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <p className="mb-4">{activeView === 'services' ? '暂无服务数据' : '暂无商品数据'}</p>
            <Button type="button" onClick={resetFilters}>
              重置筛选
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {paginatedList.map((item: Service | Product) => (
                <Card
                  key={item.id}
                  className="overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer"
                >
                  <CardContent className="p-0">
                    {isProduct(item) ? (
                      <div className="relative h-[140px] mb-3 rounded-t-lg overflow-hidden">
                        <img
                          src={item.image || 'https://placeholder.com/300x200'}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                        {item.type && (
                          <ProductTypeTag
                            type={item.type || 'live_pet'}
                            className="absolute top-2 right-2"
                          />
                        )}
                      </div>
                    ) : (
                      <div className="relative h-[140px] bg-gray-100 rounded-t-lg mb-3 overflow-hidden">
                        <div className="w-full h-full flex items-center justify-center text-5xl">🐾</div>
                        {item.serviceType && (
                          <Badge
                            className={`absolute top-2 right-2 text-xs ${getServiceTypeColor(item.serviceType)}`}
                          >
                            {getServiceTypeLabel(item.serviceType)}
                          </Badge>
                        )}
                        {hasRequirements(item) && (
                          <Badge className="absolute top-2 right-20 bg-amber-100 text-amber-700 border-amber-200 text-xs">
                            有要求
                          </Badge>
                        )}
                      </div>
                    )}

                    <div className="px-3 pb-3">
                      <h3 className="text-base font-medium text-gray-800 m-0 mb-2 truncate">
                        {item.name}
                      </h3>
                      <p
                        className="text-sm text-blue-500 m-0 mb-3 truncate cursor-pointer hover:underline"
                        onClick={(event) => {
                          event.stopPropagation()
                          handleViewMerchant((item as Service).merchantId)
                        }}
                      >
                        {(item as Service).merchantName}
                      </p>

                      {!isProduct(item) && (
                        <div className="mb-2">
                          {item.serviceType === 'boarding' && (
                            <div className="flex items-center gap-1 text-xs text-amber-600 p-2 bg-gray-50 rounded mb-1">
                              <Truck className="w-3 h-3" />
                              <span>
                                剩余床位：{item.availableCapacity}/{item.maxCapacity}
                              </span>
                            </div>
                          )}
                          {item.serviceType === 'transportation' && (
                            <div className="flex items-center gap-1 text-xs text-blue-600 p-2 bg-gray-50 rounded">
                              <MapPin className="w-3 h-3" />
                              <span>服务距离：{item.distance}km</span>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between mb-2">
                        <span className="text-lg font-bold text-red-500">¥{item.price}</span>
                        {!isProduct(item) ? (
                          <span className="flex items-center gap-1 text-xs text-gray-600">
                            <Clock className="w-3 h-3" />
                            {formatDuration(item.duration || 60)}
                          </span>
                        ) : (
                          <span
                            className={`text-xs ${
                              item.stock < 10 ? 'text-amber-500 font-bold' : 'text-gray-600'
                            }`}
                          >
                            库存：{item.stock}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 mb-3 text-xs">
                        {(item as Service & { rating?: number }).rating && (
                          <Star className="w-3 h-3 text-gray-400" />
                        )}
                        <span className="text-red-500 font-bold">
                          {(item as Service & { rating?: number }).rating?.toFixed(1) || '4.5'}
                        </span>
                        <span className="text-gray-400">({(item as Service).reviewCount || 0})</span>
                      </div>

                      {!isProduct(item) ? (
                        <Button type="button" className="w-full" onClick={() => handleBook(item)}>
                          立即预约
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          className="w-full"
                          onClick={() => navigate(`/user/product/${item.id}`)}
                        >
                          查看详情
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex justify-center items-center gap-2 mt-6">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                aria-label="上一页"
                onClick={() => handlePageChange(currentPage - 1)}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>

              <div className="flex items-center gap-1">
                {pageButtons.map((page) => (
                  <button
                    key={page}
                    type="button"
                    className={`w-8 h-8 rounded text-sm font-medium transition-colors ${
                      currentPage === page
                        ? 'bg-primary text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages}
                aria-label="下一页"
                onClick={() => handlePageChange(currentPage + 1)}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>

              <span className="text-sm text-gray-500 ml-2">共 {total} 条</span>

              <Select
                value={String(pageSize)}
                onValueChange={(value) => {
                  setPageSize(Number(value))
                  setCurrentPage(1)
                }}
              >
                <SelectTrigger className="w-[100px] ml-2" aria-label="每页条数">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pageSizeOptions.map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size}条/页
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default ServiceList
