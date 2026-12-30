import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { message, Card, Input, Tabs, Row, Col, Tag, Button, Pagination, Skeleton, Empty } from 'antd'
import { Search, History, Flame } from 'lucide-react'
import { searchProducts, getHotKeywords, getSearchHistory } from '../../api/user'

const { Search: SearchInput } = Input

interface SearchResult {
  id: number
  type: string
  title: string
  image: string
  price?: number
  description?: string
  merchantName?: string
  tags?: string[]
}

const SearchPage: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialKeyword = searchParams.get('q') || ''

  const [loading, setLoading] = useState(false)
  const [keyword, setKeyword] = useState(initialKeyword)
  const [activeTab, setActiveTab] = useState('all')
  const [results, setResults] = useState<SearchResult[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [hotKeywords, setHotKeywords] = useState<string[]>([])
  const [searchHistory, setSearchHistory] = useState<string[]>([])
  const [refreshToken, setRefreshToken] = useState(0)

  useEffect(() => {
    const nextKeyword = searchParams.get('q') || ''
    setKeyword(nextKeyword)
    setPage(1)
  }, [searchParams])

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const loadHotKeywords = useCallback(async () => {
    try {
      const data = await getHotKeywords()
      setHotKeywords((data as any).data || [])
    } catch {
      // ignore
    }
  }, [])

  const loadSearchHistory = useCallback(async () => {
    try {
      const data = await getSearchHistory()
      setSearchHistory((data as any).data || [])
    } catch {
      // ignore
    }
  }, [])

  const search = useCallback(async () => {
    void refreshToken
    if (!keyword.trim()) return

    setLoading(true)
    try {
      const params = {
        keyword,
        type: activeTab === 'all' ? '' : activeTab,
        page,
        pageSize
      }
      const res: any = await searchProducts(params)
      const data = Array.isArray(res?.data) ? res.data : (res?.data?.records || res?.data?.list || (Array.isArray(res) ? res : []))
      setResults(data)
      setTotal(res?.data?.total || res?.total || data.length || 0)
    } catch {
      message.error('搜索失败')
    } finally {
      setLoading(false)
    }
  }, [keyword, activeTab, page, pageSize, refreshToken])

  useEffect(() => {
    void loadHotKeywords()
    void loadSearchHistory()
  }, [loadHotKeywords, loadSearchHistory])

  useEffect(() => {
    if (keyword.trim()) {
      void search()
    }
  }, [keyword, search])

  const handleSearch = (value: string) => {
    setKeyword(value)
    setPage(1)
    setRefreshToken((n) => n + 1)
  }

  const handleKeywordClick = (kw: string) => {
    setKeyword(kw)
    setPage(1)
    setRefreshToken((n) => n + 1)
  }

  const clearHistory = () => {
    setSearchHistory([])
    message.success('搜索历史已清除')
  }

  const handleItemClick = (item: SearchResult) => {
    switch (item.type) {
      case 'product':
        navigate(`/user/product/${item.id}`)
        break
      case 'service':
        navigate(`/user/service/${item.id}`)
        break
      case 'article':
        navigate(`/user/article/${item.id}`)
        break
      default:
        break
    }
  }

  const tabItems = [
    { key: 'all', label: '全部' },
    { key: 'product', label: '商品' },
    { key: 'service', label: '服务' },
    { key: 'article', label: '文章' }
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 16px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ marginBottom: 24 }}>
          <SearchInput
            placeholder="搜索商品、服务、文章..."
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            onSearch={handleSearch}
            enterButton={<><Search size={16} /> 搜索</>}
            size="large"
            allowClear
          />
        </div>

        {!keyword ? (
          <Card style={{ marginBottom: 16 }}>
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Flame size={18} style={{ color: '#ef4444' }} />
                  <span style={{ fontWeight: 600 }}>热门搜索</span>
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {hotKeywords.map((kw, index) => (
                  <Tag
                    key={index}
                    style={{ cursor: 'pointer', padding: '4px 12px' }}
                    onClick={() => handleKeywordClick(kw)}
                  >
                    {kw}
                  </Tag>
                ))}
              </div>
            </div>

            {searchHistory.length > 0 && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <History size={18} style={{ color: '#6b7280' }} />
                    <span style={{ fontWeight: 600 }}>搜索历史</span>
                  </div>
                  <Button type="link" size="small" onClick={clearHistory}>
                    清除
                  </Button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {searchHistory.map((kw, index) => (
                    <Tag
                      key={index}
                      style={{ cursor: 'pointer', padding: '4px 12px', background: '#f3f4f6', border: 'none' }}
                      onClick={() => handleKeywordClick(kw)}
                    >
                      {kw}
                    </Tag>
                  ))}
                </div>
              </div>
            )}
          </Card>
        ) : (
          <>
            <Card style={{ marginBottom: 16 }}>
              <Tabs
                activeKey={activeTab}
                onChange={key => {
                  setActiveTab(key)
                  setPage(1)
                }}
                items={tabItems.map(item => ({
                  key: item.key,
                  label: item.label
                }))}
              />
            </Card>

            {loading ? (
              <Row gutter={[16, 16]}>
                {Array.from({ length: 8 }).map((_, index) => (
                  <Col key={index} xs={12} sm={8} lg={6}>
                    <Card>
                      <Skeleton.Image style={{ width: '100%', height: 200 }} />
                      <Skeleton active style={{ marginTop: 16 }} />
                    </Card>
                  </Col>
                ))}
              </Row>
            ) : results.length === 0 ? (
              <Card>
                <Empty description="没有找到相关结果" />
              </Card>
            ) : (
              <>
                <Row gutter={[16, 16]}>
                  {results.map(item => (
                    <Col key={`${item.type}-${item.id}`} xs={12} sm={8} lg={6}>
                      <Card
                        hoverable
                        cover={
                          item.image ? (
                            <img
                              alt={item.title}
                              src={item.image}
                              style={{ width: '100%', height: 200, objectFit: 'cover' }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '100%',
                                height: 200,
                                background: '#f3f4f6',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 48
                              }}
                            >
                              {item.type === 'product' ? '📦' : item.type === 'service' ? '🛠️' : '📄'}
                            </div>
                          )
                        }
                        onClick={() => handleItemClick(item)}
                      >
                        <div style={{ padding: '8px 0' }}>
                          <h3 style={{ fontSize: 14, fontWeight: 600, margin: 0, marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {item.title}
                          </h3>
                          {item.description && (
                            <p style={{ fontSize: 12, color: '#6b7280', margin: 0, marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {item.description}
                            </p>
                          )}
                          {item.price !== undefined && (
                            <span style={{ fontSize: 18, fontWeight: 700, color: '#ef4444' }}>
                              {formatMoney(item.price)}
                            </span>
                          )}
                          {item.merchantName && (
                            <p style={{ fontSize: 12, color: '#6b7280', margin: '4px 0 0' }}>
                              {item.merchantName}
                            </p>
                          )}
                          {item.tags && item.tags.length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
                              {item.tags.slice(0, 3).map((tag, index) => (
                                <Tag key={index} style={{ fontSize: 10 }}>{tag}</Tag>
                              ))}
                            </div>
                          )}
                        </div>
                      </Card>
                    </Col>
                  ))}
                </Row>

                {total > pageSize && (
                  <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
                    <Pagination
                      current={page}
                      pageSize={pageSize}
                      total={total}
                      onChange={(p, ps) => {
                        setPage(p)
                        setPageSize(ps)
                      }}
                      showSizeChanger
                      showTotal={t => `共 ${t} 条结果`}
                    />
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default SearchPage
