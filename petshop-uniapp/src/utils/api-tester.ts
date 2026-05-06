import { apiTestConfig, mockResponses, testEndpoints } from '@/config/api-test.config'
import type { ApiResponse } from '@/types'

export interface TestResult {
  endpoint: string
  method: string
  status: 'success' | 'error' | 'timeout'
  responseTime: number
  statusCode?: number
  message: string
  data?: any
  error?: Error
}

export class ApiTester {
  private baseUrl: string
  private results: TestResult[] = []
  
  constructor(baseUrl: string = apiTestConfig.baseUrl) {
    this.baseUrl = baseUrl
  }
  
  async testEndpoint(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
    data?: any,
    headers?: Record<string, string>
  ): Promise<TestResult> {
    const startTime = Date.now()
    
    try {
      const response = await this.makeRequest(endpoint, method, data, headers)
      const responseTime = Date.now() - startTime
      
      const result: TestResult = {
        endpoint,
        method,
        status: 'success',
        responseTime,
        statusCode: response.code,
        message: response.message || '请求成功',
        data: response.data
      }
      
      this.results.push(result)
      return result
    } catch (error: any) {
      const responseTime = Date.now() - startTime
      
      const result: TestResult = {
        endpoint,
        method,
        status: error.message.includes('timeout') ? 'timeout' : 'error',
        responseTime,
        message: error.message,
        error
      }
      
      this.results.push(result)
      return result
    }
  }
  
  private async makeRequest(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'HEAD' | 'OPTIONS' | 'TRACE' | 'CONNECT',
    data?: any,
    headers?: Record<string, string>
  ): Promise<ApiResponse<any>> {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('请求超时'))
      }, apiTestConfig.timeout)
      
      uni.request({
        url: `${this.baseUrl}${endpoint}`,
        method,
        data,
        header: {
          'Content-Type': 'application/json',
          ...headers
        },
        success: (res) => {
          clearTimeout(timeout)
          resolve(res.data as ApiResponse<any>)
        },
        fail: (err) => {
          clearTimeout(timeout)
          reject(err)
        }
      })
    })
  }
  
  async testAllEndpoints(): Promise<TestResult[]> {
    const tests: Promise<TestResult>[] = []
    
    tests.push(this.testEndpoint(testEndpoints.auth.login, 'POST', {
      loginIdentifier: 'test',
      password: 'test123'
    }))
    
    tests.push(this.testEndpoint(testEndpoints.product.list, 'GET'))
    tests.push(this.testEndpoint(testEndpoints.service.list, 'GET'))
    tests.push(this.testEndpoint(testEndpoints.merchant.list, 'GET'))
    
    return Promise.all(tests)
  }
  
  getResults(): TestResult[] {
    return this.results
  }
  
  getSuccessCount(): number {
    return this.results.filter(r => r.status === 'success').length
  }
  
  getErrorCount(): number {
    return this.results.filter(r => r.status === 'error').length
  }
  
  getTimeoutCount(): number {
    return this.results.filter(r => r.status === 'timeout').length
  }
  
  getAverageResponseTime(): number {
    const times = this.results.map(r => r.responseTime)
    return times.length > 0 ? times.reduce((a, b) => a + b, 0) / times.length : 0
  }
  
  generateReport(): string {
    const report = {
      total: this.results.length,
      success: this.getSuccessCount(),
      error: this.getErrorCount(),
      timeout: this.getTimeoutCount(),
      averageResponseTime: this.getAverageResponseTime(),
      results: this.results
    }
    
    return JSON.stringify(report, null, 2)
  }
}

export function createApiTester(baseUrl?: string): ApiTester {
  return new ApiTester(baseUrl)
}
