import { ref, computed } from 'vue'
import type { TestResult } from '@/utils/api-tester'
import { createApiTester, ApiTester } from '@/utils/api-tester'

export function useApiTest() {
  const tester = ref<ApiTester | null>(null)
  const testResults = ref<TestResult[]>([])
  const isRunning = ref(false)
  const currentTest = ref<string>('')
  
  const successCount = computed(() => 
    testResults.value.filter(r => r.status === 'success').length
  )
  
  const errorCount = computed(() => 
    testResults.value.filter(r => r.status === 'error').length
  )
  
  const timeoutCount = computed(() => 
    testResults.value.filter(r => r.status === 'timeout').length
  )
  
  const averageResponseTime = computed(() => {
    const times = testResults.value.map(r => r.responseTime)
    return times.length > 0 ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0
  })
  
  const initTester = (baseUrl?: string) => {
    tester.value = createApiTester(baseUrl)
  }
  
  const runSingleTest = async (
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
    data?: any
  ) => {
    if (!tester.value) {
      initTester()
    }
    
    isRunning.value = true
    currentTest.value = `${method} ${endpoint}`
    
    try {
      const result = await tester.value!.testEndpoint(endpoint, method, data)
      testResults.value.push(result)
      return result
    } finally {
      isRunning.value = false
      currentTest.value = ''
    }
  }
  
  const runAllTests = async () => {
    if (!tester.value) {
      initTester()
    }
    
    isRunning.value = true
    testResults.value = []
    
    try {
      const results = await tester.value!.testAllEndpoints()
      testResults.value = results
      return results
    } finally {
      isRunning.value = false
    }
  }
  
  const clearResults = () => {
    testResults.value = []
    if (tester.value) {
      tester.value = createApiTester()
    }
  }
  
  const exportReport = () => {
    if (!tester.value) return ''
    return tester.value.generateReport()
  }
  
  return {
    tester,
    testResults,
    isRunning,
    currentTest,
    successCount,
    errorCount,
    timeoutCount,
    averageResponseTime,
    initTester,
    runSingleTest,
    runAllTests,
    clearResults,
    exportReport
  }
}
