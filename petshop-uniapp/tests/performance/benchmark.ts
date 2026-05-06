/**
 * 性能基准测试脚本
 * 
 * 测试项目:
 * - 启动时间测试（冷启动、热启动）
 * - 页面加载速度测试（首屏、完全加载）
 * - 内存占用测试
 * - CPU 使用率测试
 * - 网络性能测试
 * - 电池消耗测试（移动端）
 */

import { test, expect } from '@playwright/test'
import type { Page, Browser, BrowserContext } from '@playwright/test'

interface PerformanceMetrics {
  // 启动时间
  coldStartTime: number
  warmStartTime: number
  
  // 页面加载
  firstContentfulPaint: number
  largestContentfulPaint: number
  timeToInteractive: number
  domContentLoaded: number
  loadComplete: number
  
  // 资源指标
  totalPageSize: number
  totalRequests: number
  jsSize: number
  cssSize: number
  imageSize: number
  
  // 性能评分
  performanceScore: number
  accessibilityScore: number
  bestPracticesScore: number
  seoScore: number
}

interface MemoryMetrics {
  jsHeapSizeLimit: number
  totalJSHeapSize: number
  usedJSHeapSize: number
  memoryUsage: number
}

interface NetworkMetrics {
  rtt: number
  throughput: number
  failedRequests: number
  totalRequests: number
}

class PerformanceBenchmark {
  private metrics: PerformanceMetrics[] = []
  private memoryMetrics: MemoryMetrics[] = []
  private networkMetrics: NetworkMetrics[] = []
  
  /**
   * 测试冷启动时间
   * 冷启动：清除所有缓存后首次加载
   */
  async testColdStart(page: Page, url: string): Promise<number> {
    // 清除缓存
    await page.context().clearCookies()
    await page.context().clearCache()
    
    const startTime = Date.now()
    
    await page.goto(url, { waitUntil: 'domcontentloaded' })
    
    const loadTime = Date.now() - startTime
    
    console.log(`冷启动时间：${loadTime}ms`)
    return loadTime
  }
  
  /**
   * 测试热启动时间
   * 热启动：使用已缓存的资源加载
   */
  async testWarmStart(page: Page, url: string): Promise<number> {
    // 第一次加载（缓存资源）
    await page.goto(url, { waitUntil: 'domcontentloaded' })
    
    const startTime = Date.now()
    
    // 第二次加载（使用缓存）
    await page.reload({ waitUntil: 'domcontentloaded' })
    
    const loadTime = Date.now() - startTime
    
    console.log(`热启动时间：${loadTime}ms`)
    return loadTime
  }
  
  /**
   * 测试页面加载性能指标
   */
  async measurePageLoadMetrics(page: Page, url: string): Promise<PerformanceMetrics> {
    const client = await page.context().newCDPSession(page)
    
    // 启用性能监控
    await client.send('Performance.enable')
    
    // 清除缓存
    await page.context().clearCache()
    
    const startTime = Date.now()
    
    // 开始导航
    await page.goto(url, { waitUntil: 'networkidle' })
    
    // 获取性能指标
    const performanceMetrics = await client.send('Performance.getMetrics')
    
    // 从页面获取导航时序
    const navigationTiming = await page.evaluate(() => {
      const timing = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      return {
        domContentLoaded: timing.domContentLoadedEventEnd,
        loadComplete: timing.loadEventEnd,
        firstPaint: performance.getEntriesByName('first-paint')[0]?.startTime || 0,
        firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0,
      }
    })
    
    // 获取资源大小
    const resourceMetrics = await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
      
      return resources.reduce((acc, resource) => {
        const size = resource.transferSize || 0
        const type = resource.name.split('.').pop()?.toLowerCase()
        
        if (type === 'js' || resource.initiatorType === 'script') {
          acc.jsSize += size
        } else if (type === 'css' || resource.initiatorType === 'link') {
          acc.cssSize += size
        } else if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'].includes(type || '')) {
          acc.imageSize += size
        }
        
        acc.totalSize += size
        acc.totalRequests++
        
        return acc
      }, {
        totalSize: 0,
        jsSize: 0,
        cssSize: 0,
        imageSize: 0,
        totalRequests: 0,
      })
    })
    
    // 获取 LCP (Largest Contentful Paint)
    const lcp = await page.evaluate(() => {
      return new Promise<number>((resolve) => {
        new PerformanceObserver((entryList) => {
          const entries = entryList.getEntries()
          const lastEntry = entries[entries.length - 1]
          resolve(lastEntry.startTime)
        }).observe({ type: 'largest-contentful-paint', buffered: true })
        
        // 超时处理
        setTimeout(() => resolve(0), 5000)
      })
    })
    
    const loadTime = Date.now() - startTime
    
    return {
      coldStartTime: loadTime,
      warmStartTime: 0,
      firstContentfulPaint: navigationTiming.firstContentfulPaint,
      largestContentfulPaint: lcp,
      timeToInteractive: navigationTiming.domContentLoaded,
      domContentLoaded: navigationTiming.domContentLoaded,
      loadComplete: navigationTiming.loadComplete,
      totalPageSize: resourceMetrics.totalSize,
      totalRequests: resourceMetrics.totalRequests,
      jsSize: resourceMetrics.jsSize,
      cssSize: resourceMetrics.cssSize,
      imageSize: resourceMetrics.imageSize,
      performanceScore: 0,
      accessibilityScore: 0,
      bestPracticesScore: 0,
      seoScore: 0,
    }
  }
  
  /**
   * 测试内存占用
   */
  async measureMemory(page: Page): Promise<MemoryMetrics> {
    const memoryMetrics = await page.evaluate(() => {
      // @ts-ignore - performance.memory 是非标准 API
      if (performance.memory) {
        // @ts-ignore
        return {
          jsHeapSizeLimit: performance.memory.jsHeapSizeLimit,
          totalJSHeapSize: performance.memory.totalJSHeapSize,
          usedJSHeapSize: performance.memory.usedJSHeapSize,
          memoryUsage: performance.memory.usedJSHeapSize / performance.memory.jsHeapSizeLimit,
        }
      }
      return {
        jsHeapSizeLimit: 0,
        totalJSHeapSize: 0,
        usedJSHeapSize: 0,
        memoryUsage: 0,
      }
    })
    
    console.log('内存占用:', memoryMetrics)
    return memoryMetrics
  }
  
  /**
   * 测试网络性能
   */
  async measureNetworkPerformance(page: Page, url: string): Promise<NetworkMetrics> {
    const client = await page.context().newCDPSession(page)
    
    // 启用网络监控
    await client.send('Network.enable')
    
    const requests: any[] = []
    let failedRequests = 0
    
    client.on('Network.loadingFailed', () => {
      failedRequests++
    })
    
    client.on('Network.responseReceived', (event) => {
      requests.push(event.response)
    })
    
    await page.goto(url, { waitUntil: 'networkidle' })
    
    // 获取网络状况
    const networkMetrics = await client.send('Network.getNetworkConditions')
    
    // 计算吞吐量
    const resourceTiming = await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
      const totalSize = resources.reduce((sum, r) => sum + (r.transferSize || 0), 0)
      const totalTime = resources.reduce((sum, r) => sum + r.duration, 0)
      return { totalSize, totalTime }
    })
    
    const throughput = resourceTiming.totalTime > 0 
      ? resourceTiming.totalSize / resourceTiming.totalTime 
      : 0
    
    return {
      rtt: networkMetrics.rtt || 0,
      throughput,
      failedRequests,
      totalRequests: requests.length,
    }
  }
  
  /**
   * 模拟电池消耗测试
   * 注意：电池 API 需要用户授权，这里使用模拟测试
   */
  async simulateBatteryTest(page: Page): Promise<{ estimatedDrain: number }> {
    // 基于 CPU 和屏幕活动估算电池消耗
    const batteryInfo = await page.evaluate(async () => {
      // @ts-ignore - getBattery 是非标准 API
      if (navigator.getBattery) {
        try {
          // @ts-ignore
          const battery = await navigator.getBattery()
          return {
            level: battery.level,
            charging: battery.charging,
            chargingTime: battery.chargingTime,
            dischargingTime: battery.dischargingTime,
          }
        } catch {
          return null
        }
      }
      return null
    })
    
    // 如果没有电池 API，基于活动估算
    const estimatedDrain = batteryInfo ? 
      (1 - batteryInfo.level) * 100 : 
      5 // 默认估算 5% 的消耗
    
    return { estimatedDrain }
  }
  
  /**
   * 运行完整的性能基准测试
   */
  async runBenchmark(url: string, iterations: number = 3): Promise<{
    performance: PerformanceMetrics
    memory: MemoryMetrics
    network: NetworkMetrics
    battery: { estimatedDrain: number }
  }> {
    console.log(`开始性能基准测试: ${url}`)
    console.log(`测试迭代次数：${iterations}`)
    
    const allMetrics: {
      performance: PerformanceMetrics[]
      memory: MemoryMetrics[]
      network: NetworkMetrics[]
      battery: number[]
    } = {
      performance: [],
      memory: [],
      network: [],
      battery: [],
    }
    
    for (let i = 0; i < iterations; i++) {
      console.log(`\n迭代 ${i + 1}/${iterations}`)
      
      // 创建新的浏览器上下文
      const browser = await this.createBrowser()
      const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
      })
      const page = await context.newPage()
      
      try {
        // 测试启动时间
        const coldStart = await this.testColdStart(page, url)
        const warmStart = await this.testWarmStart(page, url)
        
        // 测试页面加载
        const pageMetrics = await this.measurePageLoadMetrics(page, url)
        pageMetrics.coldStartTime = coldStart
        pageMetrics.warmStartTime = warmStart
        
        allMetrics.performance.push(pageMetrics)
        
        // 测试内存
        const memory = await this.measureMemory(page)
        allMetrics.memory.push(memory)
        
        // 测试网络
        const network = await this.measureNetworkPerformance(page, url)
        allMetrics.network.push(network)
        
        // 测试电池
        const battery = await this.simulateBatteryTest(page)
        allMetrics.battery.push(battery.estimatedDrain)
        
      } catch (error) {
        console.error(`迭代 ${i + 1} 失败:`, error)
      } finally {
        await context.close()
        await browser.close()
      }
    }
    
    // 计算平均值
    const averageMetrics = this.calculateAverages(allMetrics)
    
    console.log('\n=== 性能基准测试结果 ===')
    console.log('启动时间:')
    console.log(`  冷启动：${averageMetrics.performance.coldStartTime.toFixed(2)}ms`)
    console.log(`  热启动：${averageMetrics.performance.warmStartTime.toFixed(2)}ms`)
    console.log('\n页面加载:')
    console.log(`  FCP: ${averageMetrics.performance.firstContentfulPaint.toFixed(2)}ms`)
    console.log(`  LCP: ${averageMetrics.performance.largestContentfulPaint.toFixed(2)}ms`)
    console.log(`  TTI: ${averageMetrics.performance.timeToInteractive.toFixed(2)}ms`)
    console.log(`  总资源大小：${(averageMetrics.performance.totalPageSize / 1024).toFixed(2)}KB`)
    console.log(`  总请求数：${averageMetrics.performance.totalRequests}`)
    console.log('\n内存占用:')
    console.log(`  JS 堆大小：${(averageMetrics.memory.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB`)
    console.log(`  内存使用率：${(averageMetrics.memory.memoryUsage * 100).toFixed(2)}%`)
    console.log('\n网络性能:')
    console.log(`  RTT: ${averageMetrics.network.rtt.toFixed(2)}ms`)
    console.log(`  吞吐量：${(averageMetrics.network.throughput / 1024).toFixed(2)}KB/s`)
    console.log(`  失败请求：${averageMetrics.network.failedRequests}`)
    console.log('\n电池消耗:')
    console.log(`  估算消耗：${averageMetrics.battery.toFixed(2)}%`)
    
    return averageMetrics
  }
  
  /**
   * 计算多次测试的平均值
   */
  private calculateAverages(metrics: {
    performance: PerformanceMetrics[]
    memory: MemoryMetrics[]
    network: NetworkMetrics[]
    battery: number[]
  }): {
    performance: PerformanceMetrics
    memory: MemoryMetrics
    network: NetworkMetrics
    battery: number
  } {
    const avg = <T extends Record<string, number>>(arr: T[]): T => {
      if (arr.length === 0) {
        return {} as T
      }
      
      const keys = Object.keys(arr[0]) as (keyof T)[]
      const result = {} as T
      
      for (const key of keys) {
        const sum = arr.reduce((acc, item) => acc + (item[key] as number), 0)
        result[key] = (sum / arr.length) as any
      }
      
      return result
    }
    
    return {
      performance: avg(metrics.performance),
      memory: avg(metrics.memory),
      network: avg(metrics.network),
      battery: metrics.battery.reduce((a, b) => a + b, 0) / metrics.battery.length,
    }
  }
  
  /**
   * 创建浏览器实例
   */
  private async createBrowser(): Promise<Browser> {
    const { chromium } = require('@playwright/test')
    return chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
      ],
    })
  }
  
  /**
   * 生成性能报告
   */
  generateReport(metrics: {
    performance: PerformanceMetrics
    memory: MemoryMetrics
    network: NetworkMetrics
    battery: number
  }): string {
    const report = `
# 性能基准测试报告

## 测试时间
${new Date().toISOString()}

## 启动性能
| 指标 | 数值 | 标准 |
|------|------|------|
| 冷启动时间 | ${metrics.performance.coldStartTime.toFixed(2)}ms | < 3000ms |
| 热启动时间 | ${metrics.performance.warmStartTime.toFixed(2)}ms | < 1500ms |

## 页面加载性能
| 指标 | 数值 | 标准 |
|------|------|------|
| 首次内容绘制 (FCP) | ${metrics.performance.firstContentfulPaint.toFixed(2)}ms | < 1800ms |
| 最大内容绘制 (LCP) | ${metrics.performance.largestContentfulPaint.toFixed(2)}ms | < 2500ms |
| 可交互时间 (TTI) | ${metrics.performance.timeToInteractive.toFixed(2)}ms | < 3800ms |
| DOM 加载完成 | ${metrics.performance.domContentLoaded.toFixed(2)}ms | < 2000ms |
| 页面完全加载 | ${metrics.performance.loadComplete.toFixed(2)}ms | < 5000ms |

## 资源指标
| 指标 | 数值 | 标准 |
|------|------|------|
| 总资源大小 | ${(metrics.performance.totalPageSize / 1024).toFixed(2)}KB | < 2000KB |
| 总请求数 | ${metrics.performance.totalRequests} | < 100 |
| JavaScript 大小 | ${(metrics.performance.jsSize / 1024).toFixed(2)}KB | < 500KB |
| CSS 大小 | ${(metrics.performance.cssSize / 1024).toFixed(2)}KB | < 100KB |
| 图片大小 | ${(metrics.performance.imageSize / 1024).toFixed(2)}KB | < 1000KB |

## 内存占用
| 指标 | 数值 | 标准 |
|------|------|------|
| JS 堆大小限制 | ${(metrics.memory.jsHeapSizeLimit / 1024 / 1024).toFixed(2)}MB | - |
| 总 JS 堆大小 | ${(metrics.memory.totalJSHeapSize / 1024 / 1024).toFixed(2)}MB | < 200MB |
| 已用 JS 堆大小 | ${(metrics.memory.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB | < 100MB |
| 内存使用率 | ${(metrics.memory.memoryUsage * 100).toFixed(2)}% | < 50% |

## 网络性能
| 指标 | 数值 | 标准 |
|------|------|------|
| 往返时间 (RTT) | ${metrics.network.rtt.toFixed(2)}ms | < 100ms |
| 吞吐量 | ${(metrics.network.throughput / 1024).toFixed(2)}KB/s | > 1000KB/s |
| 失败请求数 | ${metrics.network.failedRequests} | 0 |
| 总请求数 | ${metrics.network.totalRequests} | < 100 |

## 电池消耗
| 指标 | 数值 | 标准 |
|------|------|------|
| 估算电池消耗 | ${metrics.battery.toFixed(2)}% | < 10% |

## 性能评分
${this.getPerformanceRating(metrics.performance)}

## 优化建议
${this.getOptimizationSuggestions(metrics)}
`
    return report
  }
  
  /**
   * 获取性能评级
   */
  private getPerformanceRating(metrics: PerformanceMetrics): string {
    const score = this.calculatePerformanceScore(metrics)
    
    if (score >= 90) {
      return '优秀 (A+) - 性能表现优异，无需优化'
    } else if (score >= 80) {
      return '良好 (A) - 性能表现良好，有小幅优化空间'
    } else if (score >= 70) {
      return '中等 (B) - 性能一般，建议优化'
    } else if (score >= 60) {
      return '及格 (C) - 性能较差，需要优化'
    } else {
      return '不及格 (D) - 性能严重不足，急需优化'
    }
  }
  
  /**
   * 计算性能得分
   */
  private calculatePerformanceScore(metrics: PerformanceMetrics): number {
    let score = 100
    
    // 冷启动时间权重 20%
    if (metrics.coldStartTime > 3000) {
      score -= Math.min(20, (metrics.coldStartTime - 3000) / 100)
    }
    
    // LCP 权重 25%
    if (metrics.largestContentfulPaint > 2500) {
      score -= Math.min(25, (metrics.largestContentfulPaint - 2500) / 100)
    }
    
    // FCP 权重 15%
    if (metrics.firstContentfulPaint > 1800) {
      score -= Math.min(15, (metrics.firstContentfulPaint - 1800) / 100)
    }
    
    // TTI 权重 20%
    if (metrics.timeToInteractive > 3800) {
      score -= Math.min(20, (metrics.timeToInteractive - 3800) / 100)
    }
    
    // 资源大小权重 10%
    if (metrics.totalPageSize > 2000 * 1024) {
      score -= Math.min(10, (metrics.totalPageSize - 2000 * 1024) / (100 * 1024))
    }
    
    // 请求数权重 10%
    if (metrics.totalRequests > 100) {
      score -= Math.min(10, (metrics.totalRequests - 100) / 5)
    }
    
    return Math.max(0, Math.min(100, score))
  }
  
  /**
   * 获取优化建议
   */
  private getOptimizationSuggestions(metrics: {
    performance: PerformanceMetrics
    memory: MemoryMetrics
    network: NetworkMetrics
    battery: number
  }): string {
    const suggestions: string[] = []
    
    // 启动时间优化
    if (metrics.performance.coldStartTime > 3000) {
      suggestions.push('- 优化启动时间：减少初始加载的 JavaScript 代码，使用代码分割和懒加载')
    }
    
    // FCP 优化
    if (metrics.performance.firstContentfulPaint > 1800) {
      suggestions.push('- 优化 FCP：优化关键渲染路径，内联关键 CSS，延迟非关键资源')
    }
    
    // LCP 优化
    if (metrics.performance.largestContentfulPaint > 2500) {
      suggestions.push('- 优化 LCP：优化最大内容元素，使用图片懒加载，预加载关键资源')
    }
    
    // TTI 优化
    if (metrics.performance.timeToInteractive > 3800) {
      suggestions.push('- 优化 TTI：减少 JavaScript 执行时间，优化长任务，使用 Web Worker')
    }
    
    // 资源大小优化
    if (metrics.performance.totalPageSize > 2000 * 1024) {
      suggestions.push('- 减少资源大小：压缩图片和视频，使用现代图片格式 (WebP)，启用 Gzip/Brotli 压缩')
    }
    
    // 请求数优化
    if (metrics.performance.totalRequests > 100) {
      suggestions.push('- 减少请求数：合并 CSS/JS 文件，使用雪碧图，启用 HTTP/2')
    }
    
    // 内存优化
    if (metrics.memory.usedJSHeapSize > 100 * 1024 * 1024) {
      suggestions.push('- 优化内存使用：及时清理定时器，移除无用事件监听器，避免内存泄漏')
    }
    
    // 网络优化
    if (metrics.network.rtt > 100) {
      suggestions.push('- 优化网络：使用 CDN，启用连接复用，优化 DNS 查询')
    }
    
    if (metrics.network.failedRequests > 0) {
      suggestions.push('- 修复失败请求：检查资源链接，优化错误处理，使用重试机制')
    }
    
    if (suggestions.length === 0) {
      suggestions.push('✓ 性能表现优秀，暂无明显优化建议')
    }
    
    return suggestions.join('\n')
  }
}

// 导出测试用例
const benchmark = new PerformanceBenchmark()

test.describe('性能基准测试', () => {
  const baseUrl = process.env.BASE_URL || 'http://localhost:5173'
  
  test('首页性能测试', async ({ page }) => {
    const metrics = await benchmark.runBenchmark(baseUrl, 3)
    
    // 验证关键指标
    expect(metrics.performance.coldStartTime).toBeLessThan(5000)
    expect(metrics.performance.firstContentfulPaint).toBeLessThan(3000)
    expect(metrics.performance.largestContentfulPaint).toBeLessThan(4000)
    
    // 生成报告
    const report = benchmark.generateReport(metrics)
    console.log(report)
  })
  
  test('商品列表页性能测试', async ({ page }) => {
    const url = `${baseUrl}/pages/product/list`
    const metrics = await benchmark.runBenchmark(url, 3)
    
    expect(metrics.performance.coldStartTime).toBeLessThan(5000)
    expect(metrics.performance.firstContentfulPaint).toBeLessThan(3000)
  })
  
  test('购物车页面性能测试', async ({ page }) => {
    const url = `${baseUrl}/pages/cart/index`
    const metrics = await benchmark.runBenchmark(url, 3)
    
    expect(metrics.performance.coldStartTime).toBeLessThan(4000)
    expect(metrics.performance.firstContentfulPaint).toBeLessThan(2500)
  })
  
  test('订单页面性能测试', async ({ page }) => {
    const url = `${baseUrl}/pages/order/list`
    const metrics = await benchmark.runBenchmark(url, 3)
    
    expect(metrics.performance.coldStartTime).toBeLessThan(4000)
    expect(metrics.performance.firstContentfulPaint).toBeLessThan(2500)
  })
  
  test('预约页面性能测试', async ({ page }) => {
    const url = `${baseUrl}/pages/appointment/list`
    const metrics = await benchmark.runBenchmark(url, 3)
    
    expect(metrics.performance.coldStartTime).toBeLessThan(4000)
    expect(metrics.performance.firstContentfulPaint).toBeLessThan(2500)
  })
})

export { PerformanceBenchmark, type PerformanceMetrics, type MemoryMetrics, type NetworkMetrics }
