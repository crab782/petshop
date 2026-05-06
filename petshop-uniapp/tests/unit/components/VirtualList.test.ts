import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import VirtualList from '@/components/VirtualList.vue'

describe('VirtualList.vue', () => {
  const mockData = Array.from({ length: 100 }, (_, i) => ({
    id: i,
    name: `Item ${i}`,
  }))

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render virtual list with data', () => {
    const wrapper = mount(VirtualList, {
      props: {
        data: mockData,
        itemHeight: 80,
        containerHeight: '400px',
      },
    })

    expect(wrapper.find('.virtual-list').exists()).toBe(true)
    expect(wrapper.find('.virtual-list__scroll').exists()).toBe(true)
    expect(wrapper.find('.virtual-list__content').exists()).toBe(true)
  })

  it('should render only visible items', () => {
    const wrapper = mount(VirtualList, {
      props: {
        data: mockData,
        itemHeight: 80,
        containerHeight: '400px',
      },
    })

    const items = wrapper.findAll('.virtual-list__item')
    expect(items.length).toBeLessThan(mockData.length)
    expect(items.length).toBeGreaterThan(0)
  })

  it('should use custom key field', () => {
    const customData = Array.from({ length: 10 }, (_, i) => ({
      customId: i,
      customName: `Item ${i}`,
    }))

    const wrapper = mount(VirtualList, {
      props: {
        data: customData,
        keyField: 'customId',
        labelField: 'customName',
        itemHeight: 80,
      },
    })

    expect(wrapper.find('.virtual-list').exists()).toBe(true)
  })

  it('should render with custom item height', () => {
    const wrapper = mount(VirtualList, {
      props: {
        data: mockData,
        itemHeight: 100,
        containerHeight: '400px',
      },
    })

    const content = wrapper.find('.virtual-list__content')
    expect(content.attributes('style')).toContain('height')
  })

  it('should emit loadMore event when scrolling to bottom', async () => {
    const onLoadMore = vi.fn()
    const wrapper = mount(VirtualList, {
      props: {
        data: mockData,
        itemHeight: 80,
        containerHeight: '400px',
        enableLoadMore: true,
        onLoadMore,
      },
    })

    const scrollView = wrapper.find('.virtual-list__scroll')
    await scrollView.trigger('scrolltolower')

    expect(onLoadMore).toHaveBeenCalled()
  })

  it('should not emit loadMore when disabled', async () => {
    const onLoadMore = vi.fn()
    const wrapper = mount(VirtualList, {
      props: {
        data: mockData,
        itemHeight: 80,
        containerHeight: '400px',
        enableLoadMore: false,
        onLoadMore,
      },
    })

    const scrollView = wrapper.find('.virtual-list__scroll')
    await scrollView.trigger('scrolltolower')

    expect(onLoadMore).not.toHaveBeenCalled()
  })

  it('should show loading state', async () => {
    const wrapper = mount(VirtualList, {
      props: {
        data: mockData,
        itemHeight: 80,
        containerHeight: '400px',
      },
    })

    const vm = wrapper.vm as any
    vm.setLoading(true)
    await wrapper.vm.$nextTick()

    expect(wrapper.find('.virtual-list__loading').exists()).toBe(true)
  })

  it('should show no more state', async () => {
    const wrapper = mount(VirtualList, {
      props: {
        data: mockData,
        itemHeight: 80,
        containerHeight: '400px',
      },
    })

    const vm = wrapper.vm as any
    vm.setNoMore(true)
    await wrapper.vm.$nextTick()

    expect(wrapper.find('.virtual-list__no-more').exists()).toBe(true)
  })

  it('should render custom slot content', () => {
    const wrapper = mount(VirtualList, {
      props: {
        data: mockData.slice(0, 5),
        itemHeight: 80,
        containerHeight: '400px',
      },
      slots: {
        default: '<div class="custom-item">{{ item.name }} - Custom</div>',
      },
    })

    const customItems = wrapper.findAll('.custom-item')
    expect(customItems.length).toBeGreaterThan(0)
  })

  it('should emit scroll event', async () => {
    const onScroll = vi.fn()
    const wrapper = mount(VirtualList, {
      props: {
        data: mockData,
        itemHeight: 80,
        containerHeight: '400px',
        onScroll,
      },
    })

    const scrollView = wrapper.find('.virtual-list__scroll')
    await scrollView.trigger('scroll', {
      detail: {
        scrollTop: 100,
        scrollHeight: 8000,
        viewHeight: 400,
      },
    })

    expect(onScroll).toHaveBeenCalled()
  })

  it('should emit reachBottom event when near bottom', async () => {
    const onReachBottom = vi.fn()
    const wrapper = mount(VirtualList, {
      props: {
        data: mockData,
        itemHeight: 80,
        containerHeight: '400px',
        onReachBottom,
      },
    })

    const scrollView = wrapper.find('.virtual-list__scroll')
    await scrollView.trigger('scroll', {
      detail: {
        scrollTop: 7900,
        scrollHeight: 8000,
        viewHeight: 400,
      },
    })

    expect(onReachBottom).toHaveBeenCalled()
  })

  it('should expose scrollToIndex method', () => {
    const wrapper = mount(VirtualList, {
      props: {
        data: mockData,
        itemHeight: 80,
        containerHeight: '400px',
      },
    })

    const vm = wrapper.vm as any
    expect(typeof vm.scrollToIndex).toBe('function')
  })

  it('should expose refresh method', () => {
    const wrapper = mount(VirtualList, {
      props: {
        data: mockData,
        itemHeight: 80,
        containerHeight: '400px',
      },
    })

    const vm = wrapper.vm as any
    expect(typeof vm.refresh).toBe('function')
  })

  it('should expose reset method', () => {
    const wrapper = mount(VirtualList, {
      props: {
        data: mockData,
        itemHeight: 80,
        containerHeight: '400px',
      },
    })

    const vm = wrapper.vm as any
    expect(typeof vm.reset).toBe('function')
  })
})
