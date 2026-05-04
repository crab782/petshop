import type {
  UserInfo
} from '@/stores/user'
import type {
  MerchantInfo
} from '@/stores/merchant'
import type {
  Appointment
} from '@/api/merchant/pms/appointment'
import type {
  Pet,
  Service,
  Product,
  MerchantInfo as UserMerchantInfo,
  Appointment as UserAppointment,
  ProductOrder
} from '@/api/user'

export const mockUserData: UserInfo = {
  id: 1,
  username: 'test_user',
  email: 'user@test.com',
  phone: '13800138001',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user1',
  status: 'active',
  createdAt: '2024-01-01T00:00:00Z'
}

export const mockMerchantData: MerchantInfo = {
  id: 1,
  merchantName: '测试宠物医院',
  businessLicense: '91110000XXXXXXXXXX',
  contactPhone: '010-12345678',
  address: '北京市朝阳区XX路XX号',
  avatar: 'https://api.dicebear.com/7.x/identicon/svg?seed=merchant1',
  status: 'approved',
  rating: 4.8,
  reviewCount: 156,
  serviceCount: 25,
  productCount: 120
}

export const mockAppointmentData: Appointment[] = [
  {
    id: 1,
    userId: 1,
    userName: '张三',
    userPhone: '13800138001',
    petId: 1,
    petName: '旺财',
    serviceItemId: 1,
    serviceItemName: '宠物洗澡',
    technicianId: 1,
    technicianName: '李技师',
    veterinarianId: undefined,
    veterinarianName: undefined,
    appointmentTime: new Date(Date.now() + 86400000).toISOString(),
    duration: 60,
    status: 'pending',
    source: 'online',
    totalPrice: 150,
    deposit: 50,
    queueNumber: undefined,
    remark: '小型犬',
    cancelReason: undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 2,
    userId: 2,
    userName: '李四',
    userPhone: '13800138002',
    petId: 2,
    petName: '咪咪',
    serviceItemId: 2,
    serviceItemName: '宠物美容',
    technicianId: 2,
    technicianName: '王技师',
    veterinarianId: undefined,
    veterinarianName: undefined,
    appointmentTime: new Date(Date.now() + 172800000).toISOString(),
    duration: 90,
    status: 'confirmed',
    source: 'phone',
    totalPrice: 280,
    deposit: 100,
    queueNumber: undefined,
    remark: '需要修剪指甲',
    cancelReason: undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 3,
    userId: 3,
    userName: '王五',
    userPhone: '13800138003',
    petId: 3,
    petName: '球球',
    serviceItemId: 3,
    serviceItemName: '疫苗注射',
    technicianId: undefined,
    technicianName: undefined,
    veterinarianId: 1,
    veterinarianName: '赵医生',
    appointmentTime: new Date().toISOString(),
    duration: 30,
    status: 'checked_in',
    source: 'online',
    totalPrice: 120,
    deposit: 0,
    queueNumber: 1,
    remark: '第二针狂犬疫苗',
    cancelReason: undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 4,
    userId: 4,
    userName: '赵六',
    userPhone: '13800138004',
    petId: 4,
    petName: '小白',
    serviceItemId: 4,
    serviceItemName: '全身体检',
    technicianId: undefined,
    technicianName: undefined,
    veterinarianId: 2,
    veterinarianName: '孙医生',
    appointmentTime: new Date(Date.now() - 3600000).toISOString(),
    duration: 60,
    status: 'in_service',
    source: 'offline',
    totalPrice: 500,
    deposit: 200,
    queueNumber: undefined,
    remark: '老年犬体检',
    cancelReason: undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 5,
    userId: 5,
    userName: '钱七',
    userPhone: '13800138005',
    petId: 5,
    petName: '黑豆',
    serviceItemId: 1,
    serviceItemName: '宠物洗澡',
    technicianId: 1,
    technicianName: '李技师',
    veterinarianId: undefined,
    veterinarianName: undefined,
    appointmentTime: new Date(Date.now() - 86400000).toISOString(),
    duration: 60,
    status: 'completed',
    source: 'online',
    totalPrice: 150,
    deposit: 50,
    queueNumber: undefined,
    remark: '已完成服务',
    cancelReason: undefined,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date().toISOString()
  }
]

export const mockProductData: Product[] = [
  {
    id: 1,
    name: '皇家宠物狗粮',
    description: '优质天然狗粮，适合各年龄段狗狗',
    price: 299,
    stock: 500,
    merchantId: 1,
    merchantName: '测试宠物店',
    image: 'https://placehold.co/200x200?text=Dog+Food',
    category: '狗粮',
    categoryId: 1,
    sales: 1250,
    rating: 4.8,
    status: 'enabled',
    createdAt: '2024-01-01T00:00:00Z',
    type: 'pet_supplies',
    petType: 'dog',
    petTypeId: 1,
    weight: 5,
    coatColor: undefined,
    coatPattern: undefined,
    tradeMode: 'retail'
  },
  {
    id: 2,
    name: '猫咪罐头套装',
    description: '多种口味猫咪罐头，营养均衡',
    price: 89,
    stock: 300,
    merchantId: 1,
    merchantName: '测试宠物店',
    image: 'https://placehold.co/200x200?text=Cat+Food',
    category: '猫粮',
    categoryId: 2,
    sales: 890,
    rating: 4.6,
    status: 'enabled',
    createdAt: '2024-01-15T00:00:00Z',
    type: 'pet_supplies',
    petType: 'cat',
    petTypeId: 2,
    expiryDate: '2025-06-01',
    isNearExpiry: false
  },
  {
    id: 3,
    name: '金毛寻回犬幼犬',
    description: '纯种金毛幼犬，活泼可爱，健康保障',
    price: 3000,
    stock: 10,
    merchantId: 2,
    merchantName: '测试宠物之家',
    image: 'https://placehold.co/200x200?text=Golden+Puppy',
    category: '活体宠物',
    categoryId: 3,
    sales: 25,
    rating: 4.9,
    status: 'enabled',
    createdAt: '2024-02-01T00:00:00Z',
    type: 'live_pet',
    petType: 'dog',
    petTypeId: 1,
    petBreed: '金毛',
    petGender: 'male',
    birthDate: '2024-01-15',
    vaccinationRecords: '已接种三联疫苗',
    dewormingRecords: '已驱虫',
    quarantineCertificate: '有效',
    chipNumber: '123456789012345',
    bloodlineGrade: '纯种',
    appearanceDescription: '毛色金黄，健康活泼',
    neutered: false
  },
  {
    id: 4,
    name: '宠物牵引绳',
    description: '加厚尼龙材质，可调节长度，结实耐用',
    price: 45,
    stock: 1000,
    merchantId: 1,
    merchantName: '测试宠物店',
    image: 'https://placehold.co/200x200?text=Leash',
    category: '宠物用品',
    categoryId: 4,
    sales: 2100,
    rating: 4.5,
    status: 'enabled',
    createdAt: '2024-01-20T00:00:00Z',
    type: 'pet_supplies'
  }
]

export const mockServiceData: Service[] = [
  {
    id: 1,
    name: '宠物洗澡',
    description: '专业宠物洗澡服务，包含吹干梳理',
    price: 150,
    duration: 60,
    image: 'https://placehold.co/200x200?text=Bath',
    merchantId: 1,
    merchantName: '测试宠物医院',
    category: '基础护理',
    rating: 4.8,
    reviewCount: 256,
    status: 'enabled',
    serviceType: 'grooming',
    maxCapacity: 10,
    availableCapacity: 8
  },
  {
    id: 2,
    name: '宠物美容',
    description: '专业美容造型，包括修剪指甲、清理耳道',
    price: 280,
    duration: 90,
    image: 'https://placehold.co/200x200?text=Grooming',
    merchantId: 1,
    merchantName: '测试宠物医院',
    category: '美容',
    rating: 4.9,
    reviewCount: 189,
    status: 'enabled',
    serviceType: 'grooming',
    maxCapacity: 8,
    availableCapacity: 6
  },
  {
    id: 3,
    name: '疫苗注射',
    description: '包括狂犬疫苗、传染病疫苗等',
    price: 120,
    duration: 30,
    image: 'https://placehold.co/200x200?text=Vaccine',
    merchantId: 1,
    merchantName: '测试宠物医院',
    category: '医疗',
    rating: 4.7,
    reviewCount: 342,
    status: 'enabled',
    serviceType: 'medical',
    requirements: '需携带宠物健康证',
    equipment: '专业注射设备'
  },
  {
    id: 4,
    name: '全身体检',
    description: '全面体检套餐，包括血液检查、X光等',
    price: 500,
    duration: 60,
    image: 'https://placehold.co/200x200?text=Checkup',
    merchantId: 1,
    merchantName: '测试宠物医院',
    category: '医疗',
    rating: 4.9,
    reviewCount: 128,
    status: 'enabled',
    serviceType: 'medical',
    requirements: '需空腹',
    equipment: '全套体检设备'
  }
]

export const mockPetData: Pet[] = [
  {
    id: 1,
    name: '旺财',
    type: 'dog',
    breed: '金毛',
    age: 3,
    gender: 'male',
    avatar: 'https://placehold.co/100x100?text=Dog1',
    description: '活泼好动，喜欢游泳',
    weight: 30,
    bodyType: '健壮',
    furColor: '金色',
    personality: '友好、活泼',
    userId: 1
  },
  {
    id: 2,
    name: '咪咪',
    type: 'cat',
    breed: '英短',
    age: 2,
    gender: 'female',
    avatar: 'https://placehold.co/100x100?text=Cat1',
    description: '安静乖巧，喜欢晒太阳',
    weight: 4,
    bodyType: '标准',
    furColor: '蓝灰色',
    personality: '安静、温顺',
    userId: 1
  },
  {
    id: 3,
    name: '球球',
    type: 'dog',
    breed: '柯基',
    age: 1,
    gender: 'male',
    avatar: 'https://placehold.co/100x100?text=Dog2',
    description: '小短腿，很可爱',
    weight: 12,
    bodyType: '矮胖',
    furColor: '黄白',
    personality: '调皮、粘人',
    userId: 2
  }
]

export const mockOrderData: ProductOrder[] = [
  {
    id: 1,
    userId: 1,
    userName: '张三',
    productId: 1,
    productName: '皇家宠物狗粮',
    quantity: 2,
    totalPrice: 598,
    status: 'paid',
    address: '北京市朝阳区XX路XX号',
    phone: '13800138001',
    receiverName: '张三',
    createTime: new Date(Date.now() - 86400000).toISOString(),
    orderType: 'regular',
    category: '狗粮',
    tradeMode: 'retail',
    deliveryMethod: 'logistics'
  },
  {
    id: 2,
    userId: 1,
    userName: '张三',
    productId: 3,
    productName: '金毛寻回犬幼犬',
    quantity: 1,
    totalPrice: 3000,
    status: 'paid',
    address: '北京市朝阳区XX路XX号',
    phone: '13800138001',
    receiverName: '张三',
    createTime: new Date(Date.now() - 172800000).toISOString(),
    orderType: 'live_pet',
    category: '活体宠物',
    tradeMode: 'retail',
    deliveryMethod: 'pickup',
    prescriptionStatus: 'pending',
    verificationCode: 'ABC123',
    customInfo: '需要定期回访'
  },
  {
    id: 3,
    userId: 2,
    userName: '李四',
    productId: 2,
    productName: '猫咪罐头套装',
    quantity: 5,
    totalPrice: 445,
    status: 'shipped',
    address: '北京市海淀区XX路XX号',
    phone: '13800138002',
    receiverName: '李四',
    createTime: new Date(Date.now() - 259200000).toISOString(),
    trackingNumber: 'SF1234567890',
    logisticsCompany: '顺丰速运',
    orderType: 'regular',
    category: '猫粮',
    tradeMode: 'retail',
    deliveryMethod: 'logistics'
  },
  {
    id: 4,
    userId: 3,
    userName: '王五',
    productId: 4,
    productName: '宠物牵引绳',
    quantity: 1,
    totalPrice: 45,
    status: 'completed',
    address: '上海市浦东新区XX路XX号',
    phone: '13800138003',
    receiverName: '王五',
    createTime: new Date(Date.now() - 604800000).toISOString(),
    orderType: 'regular',
    category: '宠物用品',
    tradeMode: 'retail',
    deliveryMethod: 'logistics'
  }
]

export const mockUserAppointmentData: UserAppointment[] = [
  {
    id: 1,
    userId: 1,
    serviceId: 1,
    merchantId: 1,
    serviceName: '宠物洗澡',
    merchantName: '测试宠物医院',
    appointmentTime: new Date(Date.now() + 86400000).toISOString(),
    status: 'pending',
    notes: '小型犬',
    totalPrice: 150,
    petId: 1,
    petName: '旺财',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 2,
    userId: 1,
    serviceId: 3,
    merchantId: 1,
    serviceName: '疫苗注射',
    merchantName: '测试宠物医院',
    appointmentTime: new Date(Date.now() + 172800000).toISOString(),
    status: 'confirmed',
    notes: '第二针狂犬疫苗',
    totalPrice: 120,
    petId: 1,
    petName: '旺财',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 3,
    userId: 1,
    serviceId: 4,
    merchantId: 1,
    serviceName: '全身体检',
    merchantName: '测试宠物医院',
    appointmentTime: new Date(Date.now() - 86400000).toISOString(),
    status: 'completed',
    notes: '老年犬年度体检',
    totalPrice: 500,
    petId: 1,
    petName: '旺财',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date().toISOString()
  }
]

export const mockMerchantListData: UserMerchantInfo[] = [
  {
    id: 1,
    name: '测试宠物医院',
    logo: 'https://placehold.co/100x100?text=Hospital',
    contact: '010-12345678',
    contactPerson: '张医生',
    phone: '13800138001',
    email: 'hospital@test.com',
    address: '北京市朝阳区XX路XX号',
    description: '专业宠物医疗服务',
    rating: 4.8,
    reviewCount: 256,
    serviceCount: 15,
    productCount: 0,
    status: 'approved',
    isFavorited: false,
    createdAt: '2023-06-01T00:00:00Z'
  },
  {
    id: 2,
    name: '萌宠之家',
    logo: 'https://placehold.co/100x100?text=Pet+House',
    contact: '010-23456789',
    contactPerson: '李老板',
    phone: '13800138002',
    email: 'contact@pet-house.com',
    address: '北京市海淀区XX路XX号',
    description: '宠物美容与用品',
    rating: 4.6,
    reviewCount: 189,
    serviceCount: 8,
    productCount: 200,
    status: 'approved',
    isFavorited: true,
    createdAt: '2023-08-15T00:00:00Z'
  },
  {
    id: 3,
    name: '汪星人俱乐部',
    logo: 'https://placehold.co/100x100?text=Dog+Club',
    contact: '010-34567890',
    contactPerson: '王教练',
    phone: '13800138003',
    email: 'info@dog-club.com',
    address: '北京市昌平区XX路XX号',
    description: '专业宠物训练服务',
    rating: 4.9,
    reviewCount: 342,
    serviceCount: 12,
    productCount: 50,
    status: 'approved',
    isFavorited: false,
    createdAt: '2023-03-20T00:00:00Z'
  }
]

export function createMockApiResponse<T>(data: T, success = true, message = 'success') {
  return {
    code: success ? 200 : 500,
    message,
    data,
    success
  }
}

export function createMockPageResponse<T>(
  list: T[],
  total: number,
  page = 1,
  pageSize = 10
) {
  return createMockApiResponse({
    list,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize)
  })
}

export function generateMockId(): number {
  return Math.floor(Math.random() * 1000000) + 1
}

export function generateMockDate(daysOffset = 0): string {
  const date = new Date()
  date.setDate(date.getDate() + daysOffset)
  return date.toISOString()
}

export function generateMockPhone(): string {
  const prefixes = ['130', '131', '132', '133', '134', '135', '136', '137', '138', '139',
                    '147', '150', '151', '152', '153', '155', '156', '157', '158', '159',
                    '166', '170', '171', '172', '173', '175', '176', '177', '178', '179',
                    '180', '181', '182', '183', '184', '185', '186', '187', '188', '189']
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)]
  const suffix = String(Math.floor(Math.random() * 100000000)).padStart(8, '0')
  return prefix + suffix
}
