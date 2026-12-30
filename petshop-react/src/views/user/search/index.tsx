import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  AlertCircle,
  Clock,
  Package,
  Search,
  ShoppingCart,
  Store,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import { getTokenForPath } from '@/auth'
import { getHotKeywords } from '@/api/search'
import {
  searchMerchants,
  searchProducts,
  searchServices,
  type MerchantInfo,
  type Product,
  type Service,
} from '@/api/user'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { cn } from '@/lib/utils'

type SearchTab = 'products' | 'services' | 'merchants'

const LOCAL_HISTORY_KEY = 'searchHistory'
const HISTORY_API = '/api/user/search-history'

const readLocalHistory = (): string[] => {
  try {
    const stored = localStorage.getItem(LOCAL_HISTORY_KEY)
    if (!stored) return []
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is string => typeof item === 'string').slice(0, 10)
  } catch {
    return []
  }
}

const writeLocalHistory = (list: string[]) => {
  try {
    localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(list))
  } catch {
    // 忽略本地存储不可用
  }
}

const getAuthHeaders = (): Record<string, string> => {
  const token = typeof window !== 'undefined' ? getTokenForPath(window.location.pathname) : null
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  return headers
}

const toArray = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : [])

const SearchPage = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [keyword, setKeyword] = useState('')
  const [searchedKeyword, setSearchedKeyword] = useState('')
  const [hasSearched, setHasSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<SearchTab>('products')

  const [products, setProducts] = useState<Product[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [merchants, setMerchants] = useState<MerchantInfo[]>([])

  const [history, setHistory] = useState<string[]>([])
  const [hotKeywords, setHotKeywords] = useState<string[]>([])

  const loadHotKeywords = useCallback(async () => {
    try {
      const res: unknown = await getHotKeywords(10)
      const list = toArray<{ keyword?: string }>(res)
        .map((item) => item?.keyword)
        .filter((item): item is string => Boolean(item))
      setHotKeywords(list)
    } catch (error) {
      console.error('获取热门搜索失败:', error)
      setHotKeywords([])
    }
  }, [])

  const loadHistory = useCallback(async () => {
    const local = readLocalHistory()
    try {
      const res = await fetch(`${HISTORY_API}?limit=10`, { headers: getAuthHeaders() })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data: unknown = await res.json()
      const remote = toArray<string>(data).filter((item) => typeof item === 'string')
      if (remote.length > 0) {
        const merged = Array.from(new Set([...remote, ...local])).slice(0, 10)
        setHistory(merged)
        writeLocalHistory(merged)
        return
      }
    } catch {
      // 后端会话不可用时回退本地历史
    }
    setHistory(local)
  }, [])

  const persistSearchKeyword = useCallback((kw: string) => {
    setHistory((prev) => {
      const next = [kw, ...prev.filter((item) => item !== kw)].slice(0, 10)
      writeLocalHistory(next)
      return next
    })
    void fetch(HISTORY_API, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ keyword: kw }),
    }).catch(() => undefined)
  }, [])

  const runSearch = useCallback(
    async (rawKeyword: string) => {
      const kw = rawKeyword.trim()
      if (!kw) {
        toast.warning('请输入搜索关键词')
        return
      }
      setKeyword(kw)
      setSearchedKeyword(kw)
      setHasSearched(true)
      setLoading(true)
      persistSearchKeyword(kw)

      const safeSearch = async <T,>(request: Promise<unknown>): Promise<T[]> => {
        try {
          const res = await request
          return toArray<T>(res)
        } catch (error) {
          console.error('搜索请求失败:', error)
          return []
        }
      }

      try {
        const [productResult, serviceResult, merchantResult] = await Promise.all([
          safeSearch<Product>(searchProducts(kw)),
          safeSearch<Service>(searchServices(kw)),
          safeSearch<MerchantInfo>(searchMerchants(kw)),
        ])
        setProducts(productResult)
        setServices(serviceResult)
        setMerchants(merchantResult)
      } finally {
        setLoading(false)
      }
    },
    [persistSearchKeyword]
  )

  useEffect(() => {
    void loadHotKeywords()
    void loadHistory()
    const queryKeyword = searchParams.get('keyword') || searchParams.get('q') || ''
    if (queryKeyword.trim()) {
      void runSearch(queryKeyword)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSearch = () => {
    const kw = keyword.trim()
    if (!kw) {
      toast.warning('请输入搜索关键词')
      return
    }
    if (searchParams.get('keyword') !== kw) {
      setSearchParams({ keyword: kw }, { replace: true })
    }
    void runSearch(kw)
  }

  const handleHistoryClick = (item: string) => {
    setSearchParams({ keyword: item }, { replace: true })
    void runSearch(item)
  }

  const handleClearHistory = async () => {
    setHistory([])
    try {
      localStorage.removeItem(LOCAL_HISTORY_KEY)
    } catch {
      // 忽略本地存储不可用
    }
    try {
      await fetch(HISTORY_API, { method: 'DELETE', headers: getAuthHeaders() })
    } catch {
      // 后端会话不可用时仅清理本地历史
    }
  }

  const hasResults = useMemo(() => products.length + services.length + merchants.length > 0, [products, services, merchants])

  const tabs = [
    { key: 'products' as const, label: '商品', count: products.length, icon: ShoppingCart },
    { key: 'services' as const, label: '服务', count: services.length, icon: Package },
    { key: 'merchants' as const, label: '商家', count: merchants.length, icon: Store },
  ]

  return (
    <div className="search-page mx-auto max-w-[1200px] p-6">
      <div className="mb-6">
        <h1 className="m-0 text-2xl font-bold text-gray-800">搜索</h1>
      </div>

      <div className="mb-6">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Input
              className="pr-4"
              placeholder="请输入关键词搜索商品、服务和商家"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <Button onClick={handleSearch} disabled={loading}>
            <Search className="mr-2 h-4 w-4" />
            搜索
          </Button>
        </div>
      </div>

      {!hasSearched && (
        <div className="mb-6 rounded-lg bg-white p-5">
          {history.length > 0 && (
            <div className="mb-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-medium text-gray-800">
                  <Clock className="h-4 w-4" />
                  搜索历史
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-500 hover:bg-red-50 hover:text-red-600"
                  onClick={handleClearHistory}
                >
                  <Trash2 className="mr-1 h-4 w-4" />
                  清空
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {history.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="cursor-pointer rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-600 transition-all hover:-translate-y-0.5 hover:shadow"
                    onClick={() => handleHistoryClick(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {hotKeywords.length > 0 && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-medium text-gray-800">
                  <TrendingUp className="h-4 w-4" />
                  热门搜索
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {hotKeywords.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="cursor-pointer rounded-full bg-orange-50 px-3 py-1.5 text-sm text-orange-600 transition-all hover:-translate-y-0.5 hover:shadow"
                    onClick={() => handleHistoryClick(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {history.length === 0 && hotKeywords.length === 0 && (
            <div className="py-8 text-center">
              <AlertCircle className="mx-auto mb-4 h-16 w-16 text-gray-300" />
              <p className="mb-4 text-gray-500">请输入关键词进行搜索</p>
            </div>
          )}
        </div>
      )}

      {hasSearched && (
        <div className="rounded-lg bg-white p-4">
          <div className="mb-5 flex border-b border-gray-200">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'relative flex items-center gap-1 px-6 py-3 text-sm font-medium transition-colors',
                  activeTab === tab.key
                    ? 'border-b-2 border-primary text-primary'
                    : 'text-gray-500 hover:text-gray-700'
                )}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex items-center gap-2 text-gray-500">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                加载中...
              </div>
            </div>
          ) : !hasResults ? (
            <div className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="mb-2 h-12 w-12 text-gray-300" />
              <span className="text-gray-500">未找到与「{searchedKeyword}」相关的结果</span>
            </div>
          ) : activeTab === 'products' ? (
            products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <AlertCircle className="mb-2 h-12 w-12 text-gray-300" />
                <span className="text-gray-500">暂无商品结果</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {products.map((product) => (
                  <Card
                    key={product.id}
                    className="mb-4 cursor-pointer overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg"
                    onClick={() => navigate(`/user/product/detail/${product.id}`)}
                  >
                    <div className="flex h-[120px] items-center justify-center overflow-hidden bg-gray-100">
                      {product.image ? (
                        <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                      ) : (
                        <ShoppingCart className="h-12 w-12 text-gray-400" />
                      )}
                    </div>
                    <CardContent className="p-3">
                      <h3 className="m-0 mb-2 truncate text-sm font-medium text-gray-800">{product.name}</h3>
                      {product.description && (
                        <p className="m-0 mb-2 truncate text-xs text-gray-400">{product.description}</p>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-base font-bold text-red-500">¥{product.price}</span>
                        {product.stock !== undefined && (
                          <span className="text-xs text-gray-400">库存: {product.stock}</span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )
          ) : activeTab === 'services' ? (
            services.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <AlertCircle className="mb-2 h-12 w-12 text-gray-300" />
                <span className="text-gray-500">暂无服务结果</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {services.map((service) => (
                  <Card
                    key={service.id}
                    className="mb-4 cursor-pointer overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg"
                    onClick={() => navigate(`/user/services/detail/${service.id}`)}
                  >
                    <div className="flex h-[120px] items-center justify-center overflow-hidden bg-blue-50">
                      {service.image ? (
                        <img src={service.image} alt={service.name} className="h-full w-full object-cover" />
                      ) : (
                        <Package className="h-12 w-12 text-blue-400" />
                      )}
                    </div>
                    <CardContent className="p-3">
                      <h3 className="m-0 mb-1 truncate text-sm font-medium text-gray-800">{service.name}</h3>
                      {service.merchantName && (
                        <p className="m-0 mb-2 truncate text-xs text-gray-400">{service.merchantName}</p>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-base font-bold text-red-500">¥{service.price}</span>
                        {service.duration !== undefined && (
                          <span className="text-xs text-gray-400">{service.duration} 分钟</span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )
          ) : merchants.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="mb-2 h-12 w-12 text-gray-300" />
              <span className="text-gray-500">暂无商家结果</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {merchants.map((merchant) => (
                <Card
                  key={merchant.id}
                  className="mb-4 cursor-pointer overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg"
                  onClick={() => navigate(`/user/shop/${merchant.id}`)}
                >
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <div className="flex h-[80px] w-[80px] flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                        {merchant.logo ? (
                          <img src={merchant.logo} alt={merchant.name} className="h-full w-full object-cover" />
                        ) : (
                          <Store className="h-10 w-10 text-gray-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="m-0 mb-2 text-base font-medium text-gray-800">{merchant.name}</h3>
                        {merchant.address && (
                          <p className="m-0 mb-2 truncate text-xs text-gray-400">{merchant.address}</p>
                        )}
                        <div className="flex flex-col gap-1">
                          <div className="flex gap-0.5" aria-label={`评分 ${merchant.rating ?? 0}`}>
                            {Array.from({ length: 5 }, (_, i) => (
                              <span
                                key={i}
                                className={cn(
                                  'text-xs',
                                  i < Math.round(merchant.rating || 0) ? 'text-yellow-400' : 'text-gray-300'
                                )}
                              >
                                ★
                              </span>
                            ))}
                          </div>
                          {merchant.phone && <span className="text-xs text-gray-600">{merchant.phone}</span>}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default SearchPage
