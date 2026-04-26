import type { Directive, DirectiveBinding } from 'vue'
import * as echarts from 'echarts'

interface LazyChartElement extends HTMLElement {
  _chartInstance?: echarts.ECharts
  _observer?: IntersectionObserver
}

/**
 * 图表懒加载指令
 * 使用方式：v-lazy-chart="option"
 * 
 * 特性：
 * 1. 使用 IntersectionObserver 实现可视区域检测
 * 2. 图表进入视口时才初始化
 * 3. 支持骨架屏加载状态
 * 4. 自动处理窗口大小变化
 */
export const lazyChartDirective: Directive = {
  mounted(el: LazyChartElement, binding: DirectiveBinding) {
    const { value: option, modifiers } = binding
    
    // 创建骨架屏
    createSkeleton(el)
    
    // 创建 IntersectionObserver
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // 元素进入视口，初始化图表
          initChart(el, option, modifiers)
          
          // 停止观察
          observer.unobserve(entry.target)
        }
      })
    }, {
      rootMargin: '50px', // 提前 50px 开始加载
      threshold: 0.1 // 10% 可见时触发
    })
    
    observer.observe(el)
    
    // 保存 observer 引用以便清理
    el._observer = observer
  },
  
  updated(el: LazyChartElement, binding: DirectiveBinding) {
    const { value: option } = binding
    
    // 如果图表已初始化，更新配置
    if (el._chartInstance && option) {
      el._chartInstance.setOption(option, { notMerge: false })
    }
  },
  
  beforeUnmount(el: LazyChartElement) {
    // 停止观察
    if (el._observer) {
      el._observer.disconnect()
    }
    
    // 销毁图表实例
    if (el._chartInstance) {
      el._chartInstance.dispose()
    }
  }
}

/**
 * 创建骨架屏
 */
function createSkeleton(el: LazyChartElement): void {
  el.style.position = 'relative'
  el.style.overflow = 'hidden'
  
  const skeleton = document.createElement('div')
  skeleton.className = 'chart-skeleton'
  skeleton.style.cssText = `
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
    background-size: 200% 100%;
    animation: skeleton-loading 1.5s infinite;
    display: flex;
    align-items: center;
    justify-content: center;
  `
  
  // 添加动画样式
  if (!document.getElementById('skeleton-animation-style')) {
    const style = document.createElement('style')
    style.id = 'skeleton-animation-style'
    style.textContent = `
      @keyframes skeleton-loading {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `
    document.head.appendChild(style)
  }
  
  el.appendChild(skeleton)
}

/**
 * 移除骨架屏
 */
function removeSkeleton(el: LazyChartElement): void {
  const skeleton = el.querySelector('.chart-skeleton')
  if (skeleton) {
    skeleton.remove()
  }
}

/**
 * 初始化图表
 */
function initChart(el: LazyChartElement, option: any, modifiers: any): void {
  try {
    // 移除骨架屏
    removeSkeleton(el)
    
    // 使用 canvas 渲染器（性能更好）
    const chart = echarts.init(el, undefined, {
      renderer: modifiers.svg ? 'svg' : 'canvas',
      devicePixelRatio: window.devicePixelRatio
    })
    
    // 保存图表实例
    el._chartInstance = chart
    
    // 设置配置项
    if (option) {
      // 优化配置：禁用动画提高性能
      const optimizedOption = {
        ...option,
        animation: modifiers.noAnimation ? false : option.animation,
        progressive: option.progressive || 1000, // 渐进式渲染
        large: option.large || true // 大数据优化
      }
      chart.setOption(optimizedOption)
    }
    
    // 监听窗口大小变化
    const resizeObserver = new ResizeObserver(() => {
      if (el._chartInstance) {
        el._chartInstance.resize()
      }
    })
    
    resizeObserver.observe(el)
    
    // 保存 resizeObserver 引用
    ;(el as any)._resizeObserver = resizeObserver
    
  } catch (error) {
    console.error('Failed to initialize chart:', error)
    // 显示错误信息
    el.innerHTML = '<div style="color: #f56c6c; text-align: center; padding: 20px;">图表加载失败</div>'
  }
}

export default lazyChartDirective
