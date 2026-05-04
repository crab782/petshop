import { describe, it, expect, beforeEach } from 'vitest'
import { usePagination } from '../usePagination'

describe('usePagination', () => {
  describe('初始状态', () => {
    it('应该使用默认参数初始化', () => {
      const { page, pageSize, total, totalPages, hasNextPage, hasPrevPage } = usePagination()

      expect(page.value).toBe(1)
      expect(pageSize.value).toBe(10)
      expect(total.value).toBe(0)
      expect(totalPages.value).toBe(1)
      expect(hasNextPage.value).toBe(false)
      expect(hasPrevPage.value).toBe(false)
    })

    it('应该使用自定义初始值初始化', () => {
      const { page, pageSize, total } = usePagination(3, 20)

      expect(page.value).toBe(3)
      expect(pageSize.value).toBe(20)
      expect(total.value).toBe(0)
    })
  })

  describe('totalPages', () => {
    it('当 total 为 0 时应该返回 1', () => {
      const { total, totalPages } = usePagination()

      expect(totalPages.value).toBe(1)
    })

    it('当 total 小于 pageSize 时应该返回 1', () => {
      const { total, totalPages } = usePagination()

      total.value = 5

      expect(totalPages.value).toBe(1)
    })

    it('应该正确计算总页数', () => {
      const { total, totalPages } = usePagination(1, 10)

      total.value = 100

      expect(totalPages.value).toBe(10)
    })

    it('应该向上取整整除', () => {
      const { total, totalPages } = usePagination(1, 10)

      total.value = 95

      expect(totalPages.value).toBe(10)
    })

    it('total 不能整除 pageSize 时应该向上取整', () => {
      const { total, totalPages } = usePagination(1, 10)

      total.value = 21

      expect(totalPages.value).toBe(3)
    })
  })

  describe('hasNextPage', () => {
    it('当 page < totalPages 时应该返回 true', () => {
      const { page, total, hasNextPage } = usePagination(1, 10)

      total.value = 100

      expect(hasNextPage.value).toBe(true)
    })

    it('当 page === totalPages 时应该返回 false', () => {
      const { page, total, hasNextPage } = usePagination()

      total.value = 10
      page.value = 1

      expect(hasNextPage.value).toBe(false)
    })

    it('当 total 为 0 时应该返回 false', () => {
      const { hasNextPage } = usePagination()

      expect(hasNextPage.value).toBe(false)
    })
  })

  describe('hasPrevPage', () => {
    it('当 page > 1 时应该返回 true', () => {
      const { page, hasPrevPage } = usePagination(2)

      expect(hasPrevPage.value).toBe(true)
    })

    it('当 page === 1 时应该返回 false', () => {
      const { page, hasPrevPage } = usePagination()

      expect(hasPrevPage.value).toBe(false)
    })
  })

  describe('setPage', () => {
    it('应该设置页码', () => {
      const { page, setPage, setTotal } = usePagination()

      setTotal(100)
      setPage(5)

      expect(page.value).toBe(5)
    })

    it('页码小于 1 时应该设置为 1', () => {
      const { page, setPage } = usePagination()

      setPage(0)

      expect(page.value).toBe(1)
    })

    it('页码为负数时应该设置为 1', () => {
      const { page, setPage } = usePagination()

      setPage(-5)

      expect(page.value).toBe(1)
    })

    it('页码大于总页数时应该设置为总页数', () => {
      const { page, total, setPage } = usePagination()

      total.value = 100
      setPage(20)

      expect(page.value).toBe(10)
    })

    it('当 total 为 0 时应该限制页码为 1', () => {
      const { page, setPage } = usePagination()

      setPage(100)

      expect(page.value).toBe(1)
    })
  })

  describe('setPageSize', () => {
    it('应该设置每页条数', () => {
      const { pageSize, setPageSize } = usePagination()

      setPageSize(20)

      expect(pageSize.value).toBe(20)
    })

    it('设置每页条数后应该重置页码为 1', () => {
      const { page, pageSize, setPageSize } = usePagination(5, 10)

      setPageSize(20)

      expect(page.value).toBe(1)
    })

    it('每页条数小于 1 时应该设置为 1', () => {
      const { pageSize, setPageSize } = usePagination()

      setPageSize(0)

      expect(pageSize.value).toBe(1)
    })

    it('每页条数为负数时应该设置为 1', () => {
      const { pageSize, setPageSize } = usePagination()

      setPageSize(-10)

      expect(pageSize.value).toBe(1)
    })
  })

  describe('setTotal', () => {
    it('应该设置总数', () => {
      const { total, setTotal } = usePagination()

      setTotal(100)

      expect(total.value).toBe(100)
    })

    it('总数小于 0 时应该设置为 0', () => {
      const { total, setTotal } = usePagination()

      setTotal(-10)

      expect(total.value).toBe(0)
    })

    it('设置总数后如果当前页大于总页数应该调整页码', () => {
      const { page, total, setTotal } = usePagination(10, 10)

      setTotal(50)

      expect(page.value).toBe(5)
    })

    it('设置总数为 0 时应该将页码调整为 1', () => {
      const { page, setTotal } = usePagination(5)

      setTotal(0)

      expect(page.value).toBe(1)
    })
  })

  describe('nextPage', () => {
    it('当有下一页时应该增加页码', () => {
      const { page, total, nextPage } = usePagination(1, 10)

      total.value = 100
      nextPage()

      expect(page.value).toBe(2)
    })

    it('当没有下一页时不应该改变页码', () => {
      const { page, nextPage } = usePagination()

      nextPage()

      expect(page.value).toBe(1)
    })

    it('应该只能前进到最后一页', () => {
      const { page, total, nextPage } = usePagination(9, 10)

      total.value = 100

      nextPage()
      expect(page.value).toBe(10)

      nextPage()
      expect(page.value).toBe(10)
    })
  })

  describe('prevPage', () => {
    it('当有上一页时应该减少页码', () => {
      const { page, prevPage } = usePagination(3)

      prevPage()

      expect(page.value).toBe(2)
    })

    it('当没有上一页时不应该改变页码', () => {
      const { page, prevPage } = usePagination()

      prevPage()

      expect(page.value).toBe(1)
    })

    it('应该只能后退到第一页', () => {
      const { page, prevPage } = usePagination(2)

      prevPage()
      expect(page.value).toBe(1)

      prevPage()
      expect(page.value).toBe(1)
    })
  })

  describe('firstPage', () => {
    it('应该跳转到第一页', () => {
      const { page, firstPage } = usePagination(5)

      firstPage()

      expect(page.value).toBe(1)
    })
  })

  describe('lastPage', () => {
    it('应该跳转到最后一页', () => {
      const { page, total, lastPage } = usePagination(1, 10)

      total.value = 100
      lastPage()

      expect(page.value).toBe(10)
    })

    it('当 total 为 0 时应该跳转到第 1 页', () => {
      const { page, lastPage } = usePagination(5)

      lastPage()

      expect(page.value).toBe(1)
    })
  })

  describe('reset', () => {
    it('应该重置所有状态到默认值', () => {
      const { page, pageSize, total, reset } = usePagination(5, 20)

      total.value = 100
      page.value = 10

      reset()

      expect(page.value).toBe(5)
      expect(pageSize.value).toBe(20)
      expect(total.value).toBe(0)
    })

    it('应该重置到初始化的默认值', () => {
      const { page, pageSize, total, reset } = usePagination()

      page.value = 10
      pageSize.value = 100
      total.value = 1000

      reset()

      expect(page.value).toBe(1)
      expect(pageSize.value).toBe(10)
      expect(total.value).toBe(0)
    })
  })

  describe('边界情况', () => {
    it('单页数据时 hasNextPage 和 hasPrevPage 都应为 false', () => {
      const { hasNextPage, hasPrevPage, total } = usePagination()

      total.value = 5

      expect(hasNextPage.value).toBe(false)
      expect(hasPrevPage.value).toBe(false)
    })

    it('只有一条数据时 totalPages 应为 1', () => {
      const { totalPages, total } = usePagination()

      total.value = 1

      expect(totalPages.value).toBe(1)
    })

    it('pageSize 为 1 时的分页计算', () => {
      const { totalPages, total, pageSize } = usePagination(1, 1)

      total.value = 100

      expect(totalPages.value).toBe(100)
    })

    it('总数据量很大时的分页', () => {
      const { totalPages, total } = usePagination(1, 10)

      total.value = 1000000

      expect(totalPages.value).toBe(100000)
    })
  })
})
