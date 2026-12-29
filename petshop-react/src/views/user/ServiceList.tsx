import { useState, useEffect , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  Row,
  Col,
  Input,
  Select,
  Button,
  Image,
  Tag,
  Rate,
  Space,
  Skeleton,
  Empty
} from 'antd'
import {
  SearchOutlined,
  ShopOutlined,
  EnvironmentOutlined,
  ClockCircleOutlined,
  StarOutlined
} from '@ant-design/icons'
import { getServices, type Service } from '../../api/user'

const ServiceList: React.FC = () => {
  const navigate = useNavigate()
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(false)
  const [keyword, setKeyword] = useState('')
  const [serviceType, setServiceType] = useState<string>('')
  const [filteredServices, setFilteredServices] = useState<Service[]>([])

  useEffect(() => {
    loadServicesRef.current()
  }, [])

  useEffect(() => {
    filterServicesRef.current()
  }, [services, keyword, serviceType, filterServicesRef])

  const loadServices = async () => {
    try {
      setLoading(true)
      const response = await getServices()
      if (response) {
        setServices(response || [])
      }
    } catch (error) {
      console.error('Failed to load services:', error)
    } finally {
      setLoading(false)
    }
  }
  const loadServicesRef = useRef(loadServices)
  loadServicesRef.current = loadServices

  const filterServices = () => {
    let filtered = [...services]
    
    if (keyword) {
      filtered = filtered.filter(service =>
        service.name.toLowerCase().includes(keyword.toLowerCase()) ||
        service.merchantName.toLowerCase().includes(keyword.toLowerCase()) ||
        service.description?.toLowerCase().includes(keyword.toLowerCase())
      )
    }

    if (serviceType) {
      filtered = filtered.filter(service => service.serviceType === serviceType)
    }

    setFilteredServices(filtered)
  }
  const filterServicesRef = useRef(filterServices)
  filterServicesRef.current = filterServices

  const getServiceTypeTag = (type?: string) => {
    const typeMap: Record<string, { color: string; text: string }> = {
      grooming: { color: 'blue', text: '美容' },
      medical: { color: 'red', text: '医疗' },
      boarding: { color: 'green', text: '寄养' },
      training: { color: 'orange', text: '训练' },
      transportation: { color: 'purple', text: '接送' },
      funeral: { color: 'default', text: '殡葬' },
      other: { color: 'default', text: '其他' }
    }
    if (!type) return null
    const config = typeMap[type] || { color: 'default', text: type }
    return <Tag color={config.color}>{config.text}</Tag>
  }

  const serviceTypes = [
    { value: '', label: '全部服务' },
    { value: 'grooming', label: '美容' },
    { value: 'medical', label: '医疗' },
    { value: 'boarding', label: '寄养' },
    { value: 'training', label: '训练' },
    { value: 'transportation', label: '接送' },
    { value: 'funeral', label: '殡葬' },
    { value: 'other', label: '其他' }
  ]

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16}>
          <Col span={12}>
            <Input
              placeholder="搜索服务名称或商家"
              prefix={<SearchOutlined />}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              allowClear
            />
          </Col>
          <Col span={6}>
            <Select
              placeholder="服务类型"
              value={serviceType}
              onChange={setServiceType}
              style={{ width: '100%' }}
              options={serviceTypes}
            />
          </Col>
          <Col span={6}>
            <Button type="primary" onClick={loadServices}>
              刷新
            </Button>
          </Col>
        </Row>
      </Card>

      {loading ? (
        <Row gutter={[16, 16]}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Col xs={24} sm={12} md={8} lg={6} key={i}>
              <Card>
                <Skeleton.Image active style={{ width: '100%', height: 150 }} />
                <Skeleton active paragraph={{ rows: 2 }} />
              </Card>
            </Col>
          ))}
        </Row>
      ) : filteredServices.length === 0 ? (
        <Empty description="暂无服务" />
      ) : (
        <Row gutter={[16, 16]}>
          {filteredServices.map((service) => (
            <Col xs={24} sm={12} md={8} lg={6} key={service.id}>
              <Card
                hoverable
                cover={
                  <div style={{ position: 'relative' }}>
                    <Image
                      src={service.image || 'https://via.placeholder.com/300x200'}
                      alt={service.name}
                      style={{ height: 180, objectFit: 'cover', width: '100%' }}
                      fallback="https://via.placeholder.com/300x200"
                    />
                    {service.serviceType && (
                      <div style={{ position: 'absolute', top: 8, left: 8 }}>
                        {getServiceTypeTag(service.serviceType)}
                      </div>
                    )}
                  </div>
                }
                onClick={() => navigate(`/user/services/${service.id}`)}
              >
                <Card.Meta
                  title={
                    <div style={{ fontSize: 16, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {service.name}
                    </div>
                  }
                  description={
                    <div>
                      <div style={{ marginBottom: 8, color: '#666', fontSize: 13 }}>
                        <ShopOutlined style={{ marginRight: 4 }} />
                        {service.merchantName}
                      </div>
                      
                      {service.description && (
                        <div style={{ 
                          marginBottom: 8, 
                          color: '#999', 
                          fontSize: 12,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {service.description}
                        </div>
                      )}

                      <div style={{ marginBottom: 8 }}>
                        <Space>
                          <span style={{ fontSize: 18, fontWeight: 600, color: '#ff4d4f' }}>
                            ¥{service.price}
                          </span>
                          {service.duration && (
                            <span style={{ fontSize: 12, color: '#999' }}>
                              <ClockCircleOutlined style={{ marginRight: 4 }} />
                              {service.duration}分钟
                            </span>
                          )}
                        </Space>
                      </div>

                      {service.rating && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Rate disabled defaultValue={service.rating / 20} style={{ fontSize: 12 }} />
                          <span style={{ fontSize: 12, color: '#faad14' }}>
                            {service.rating}分
                          </span>
                          {service.reviewCount && (
                            <span style={{ fontSize: 12, color: '#999' }}>
                              ({service.reviewCount}条评价)
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  }
                />
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  )
}

export default ServiceList
