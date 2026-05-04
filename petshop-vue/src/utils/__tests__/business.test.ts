import { describe, it, expect } from 'vitest'
import { calcPrice, formatOrderStatus, getOrderStatusColor, calcDistance, type OrderStatus } from '../business'

describe('calcPrice', () => {
  it('应该正确计算简单价格', () => {
    expect(calcPrice({ originalPrice: 100 })).toBe(100)
  })

  it('应该正确应用折扣', () => {
    expect(calcPrice({ originalPrice: 100, discount: 10 })).toBe(90)
    expect(calcPrice({ originalPrice: 100, discount: 50 })).toBe(50)
    expect(calcPrice({ originalPrice: 100, discount: 100 })).toBe(0)
  })

  it('应该正确计算数量', () => {
    expect(calcPrice({ originalPrice: 10, quantity: 2 })).toBe(20)
    expect(calcPrice({ originalPrice: 10, quantity: 5 })).toBe(50)
  })

  it('应该正确计算折扣和数量组合', () => {
    expect(calcPrice({ originalPrice: 100, discount: 10, quantity: 2 })).toBe(180)
  })

  it('应该正确计算税费', () => {
    expect(calcPrice({ originalPrice: 100, taxRate: 10 })).toBe(110)
    expect(calcPrice({ originalPrice: 100, taxRate: 13 })).toBe(113)
  })

  it('应该正确计算服务费', () => {
    expect(calcPrice({ originalPrice: 100, serviceFee: 5 })).toBe(105)
    expect(calcPrice({ originalPrice: 100, serviceFee: 10 })).toBe(110)
  })

  it('应该正确计算完整价格', () => {
    const result = calcPrice({
      originalPrice: 100,
      discount: 10,
      quantity: 2,
      taxRate: 13,
      serviceFee: 5
    })
    expect(result).toBe(203.40)
  })

  it('应该处理零折扣', () => {
    expect(calcPrice({ originalPrice: 100, discount: 0 })).toBe(100)
  })

  it('应该处理零税费', () => {
    expect(calcPrice({ originalPrice: 100, taxRate: 0 })).toBe(100)
  })

  it('应该处理零服务费', () => {
    expect(calcPrice({ originalPrice: 100, serviceFee: 0 })).toBe(100)
  })

  it('应该拒绝负数原价', () => {
    expect(calcPrice({ originalPrice: -100 })).toBe(0)
  })

  it('应该拒绝负数折扣', () => {
    expect(calcPrice({ originalPrice: 100, discount: -10 })).toBe(0)
  })

  it('应该拒绝超过 100 的折扣', () => {
    expect(calcPrice({ originalPrice: 100, discount: 101 })).toBe(0)
  })

  it('应该拒绝负数数量', () => {
    expect(calcPrice({ originalPrice: 100, quantity: -1 })).toBe(0)
  })

  it('应该拒绝负数税率', () => {
    expect(calcPrice({ originalPrice: 100, taxRate: -10 })).toBe(0)
  })

  it('应该拒绝负数服务费', () => {
    expect(calcPrice({ originalPrice: 100, serviceFee: -5 })).toBe(0)
  })

  it('应该保留两位小数', () => {
    expect(calcPrice({ originalPrice: 33.33, taxRate: 13 })).toBe(37.66)
  })

  it('应该处理小数折扣', () => {
    const result = calcPrice({ originalPrice: 100, discount: 0.5 })
    expect(result).toBe(99.5)
  })

  it('应该处理边界值', () => {
    expect(calcPrice({ originalPrice: 0 })).toBe(0)
    expect(calcPrice({ originalPrice: Number.MAX_VALUE })).toBeGreaterThan(0)
  })
})

describe('formatOrderStatus', () => {
  it('应该返回正确的待支付状态文本', () => {
    expect(formatOrderStatus('pending')).toBe('待支付')
  })

  it('应该返回正确的已支付状态文本', () => {
    expect(formatOrderStatus('paid')).toBe('已支付')
  })

  it('应该返回正确的处理中状态文本', () => {
    expect(formatOrderStatus('processing')).toBe('处理中')
  })

  it('应该返回正确的已发货状态文本', () => {
    expect(formatOrderStatus('shipped')).toBe('已发货')
  })

  it('应该返回正确的已完成状态文本', () => {
    expect(formatOrderStatus('completed')).toBe('已完成')
  })

  it('应该返回正确的已取消状态文本', () => {
    expect(formatOrderStatus('cancelled')).toBe('已取消')
  })

  it('应该返回正确的已退款状态文本', () => {
    expect(formatOrderStatus('refunded')).toBe('已退款')
  })

  it('应该对未知状态返回未知状态文本', () => {
    expect(formatOrderStatus('unknown' as OrderStatus)).toBe('未知状态')
  })
})

describe('getOrderStatusColor', () => {
  it('应该返回待支付状态的正确颜色', () => {
    expect(getOrderStatusColor('pending')).toBe('#909399')
  })

  it('应该返回已支付状态的正确颜色', () => {
    expect(getOrderStatusColor('paid')).toBe('#409EFF')
  })

  it('应该返回处理中状态的正确颜色', () => {
    expect(getOrderStatusColor('processing')).toBe('#E6A23C')
  })

  it('应该返回已发货状态的正确颜色', () => {
    expect(getOrderStatusColor('shipped')).toBe('#67C23A')
  })

  it('应该返回已完成状态的正确颜色', () => {
    expect(getOrderStatusColor('completed')).toBe('#67C23A')
  })

  it('应该返回已取消状态的正确颜色', () => {
    expect(getOrderStatusColor('cancelled')).toBe('#909399')
  })

  it('应该返回已退款状态的正确颜色', () => {
    expect(getOrderStatusColor('refunded')).toBe('#F56C6C')
  })

  it('应该对未知状态返回默认颜色', () => {
    expect(getOrderStatusColor('unknown' as OrderStatus)).toBe('#909399')
  })
})

describe('calcDistance', () => {
  it('应该正确计算相同点的距离', () => {
    const result = calcDistance(
      { latitude: 0, longitude: 0 },
      { latitude: 0, longitude: 0 }
    )
    expect(result).toBe(0)
  })

  it('应该正确计算已知两点间的距离', () => {
    const result = calcDistance(
      { latitude: 31.2304, longitude: 121.4737 },
      { latitude: 31.2304, longitude: 121.4837 }
    )
    expect(result).toBeGreaterThan(0)
    expect(result).toBeLessThan(2)
  })

  it('应该正确计算北京到上海的距离（约 1000 公里）', () => {
    const distance = calcDistance(
      { latitude: 39.9042, longitude: 116.4074 },
      { latitude: 31.2304, longitude: 121.4737 }
    )
    expect(distance).toBeGreaterThan(1000)
    expect(distance).toBeLessThan(1200)
  })

  it('应该正确处理经度跨 180 度的情况', () => {
    const distance = calcDistance(
      { latitude: 0, longitude: 179 },
      { latitude: 0, longitude: -179 }
    )
    expect(distance).toBeGreaterThan(0)
    expect(distance).toBeLessThan(250)
  })

  it('应该正确处理赤道上的两点', () => {
    const distance = calcDistance(
      { latitude: 0, longitude: 0 },
      { latitude: 0, longitude: 1 }
    )
    expect(distance).toBeGreaterThan(100)
    expect(distance).toBeLessThan(120)
  })

  it('应该正确处理北极和南极', () => {
    const distance = calcDistance(
      { latitude: 90, longitude: 0 },
      { latitude: -90, longitude: 0 }
    )
    expect(distance).toBeGreaterThan(19000)
    expect(distance).toBeLessThan(21000)
  })

  it('应该拒绝无效的纬度', () => {
    expect(calcDistance(
      { latitude: 91, longitude: 0 },
      { latitude: 0, longitude: 0 }
    )).toBe(0)

    expect(calcDistance(
      { latitude: -91, longitude: 0 },
      { latitude: 0, longitude: 0 }
    )).toBe(0)
  })

  it('应该拒绝无效的经度', () => {
    expect(calcDistance(
      { latitude: 0, longitude: 181 },
      { latitude: 0, longitude: 0 }
    )).toBe(0)

    expect(calcDistance(
      { latitude: 0, longitude: -181 },
      { latitude: 0, longitude: 0 }
    )).toBe(0)
  })

  it('应该拒绝 NaN 值', () => {
    expect(calcDistance(
      { latitude: NaN, longitude: 0 },
      { latitude: 0, longitude: 0 }
    )).toBe(0)

    expect(calcDistance(
      { latitude: 0, longitude: NaN },
      { latitude: 0, longitude: 0 }
    )).toBe(0)
  })

  it('应该拒绝非数字类型', () => {
    expect(calcDistance(
      { latitude: 'invalid' as unknown as number, longitude: 0 },
      { latitude: 0, longitude: 0 }
    )).toBe(0)
  })

  it('应该正确处理浮点数坐标', () => {
    const distance = calcDistance(
      { latitude: 31.2304, longitude: 121.4737 },
      { latitude: 31.2404, longitude: 121.4837 }
    )
    expect(distance).toBeGreaterThan(0)
  })

  it('应该返回保留两位小数的距离', () => {
    const distance = calcDistance(
      { latitude: 31.2304, longitude: 121.4737 },
      { latitude: 31.2305, longitude: 121.4738 }
    )
    const decimalPart = distance.toString().split('.')[1]
    expect(decimalPart?.length).toBeLessThanOrEqual(2)
  })

  it('应该正确处理对称坐标', () => {
    const distance1 = calcDistance(
      { latitude: 10, longitude: 10 },
      { latitude: 20, longitude: 20 }
    )
    const distance2 = calcDistance(
      { latitude: 20, longitude: 20 },
      { latitude: 10, longitude: 10 }
    )
    expect(distance1).toBe(distance2)
  })
})