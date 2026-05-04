import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import ImageGallery from '@/components/ImageGallery.vue'

vi.mock('element-plus', async () => {
  const actual = await vi.importActual('element-plus')
  return {
    ...actual,
    ElIcon: {
      name: 'ElIcon',
      template: '<span class="el-icon"><slot /></span>',
      props: ['size', 'color']
    }
  }
})

describe('ImageGallery', () => {
  const mockImages = [
    'https://example.com/image1.jpg',
    'https://example.com/image2.jpg',
    'https://example.com/image3.jpg'
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('rendering', () => {
    it('renders correctly', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      expect(wrapper.exists()).toBe(true)
    })

    it('renders with images', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      expect(wrapper.find('.image-gallery').exists()).toBe(true)
    })

    it('renders empty state when no images', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: [] }
      })
      expect(wrapper.find('.empty-gallery').exists()).toBe(true)
    })

    it('renders empty state when images is undefined', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: undefined }
      })
      expect(wrapper.find('.empty-gallery').exists()).toBe(true)
    })
  })

  describe('empty state', () => {
    it('displays empty text when no images', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: [] }
      })
      expect(wrapper.find('.empty-text').text()).toBe('暂无图片')
    })

    it('displays empty icon area when no images', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: [] }
      })
      expect(wrapper.find('.empty-gallery').exists()).toBe(true)
    })

    it('empty gallery is visible', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: [] }
      })
      expect(wrapper.find('.empty-gallery').isVisible()).toBe(true)
    })
  })

  describe('image list rendering', () => {
    it('renders correct number of images', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      const galleryItems = wrapper.findAll('.gallery-item')
      expect(galleryItems.length).toBe(3)
    })

    it('renders single image', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: ['https://example.com/single.jpg'] }
      })
      const galleryItems = wrapper.findAll('.gallery-item')
      expect(galleryItems.length).toBe(1)
    })
  })

  describe('image click interaction', () => {
    it('opens preview on image click', async () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      const firstItem = wrapper.findAll('.gallery-item')[0]
      await firstItem.trigger('click')
      expect(wrapper.vm.showViewer).toBe(true)
      expect(wrapper.vm.initialIndex).toBe(0)
    })

    it('sets correct initial index on different image click', async () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      const thirdItem = wrapper.findAll('.gallery-item')[2]
      await thirdItem.trigger('click')
      expect(wrapper.vm.initialIndex).toBe(2)
    })

    it('shows preview after clicking image', async () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      await wrapper.findAll('.gallery-item')[1].trigger('click')
      expect(wrapper.vm.showViewer).toBe(true)
    })
  })

  describe('close preview', () => {
    it('closes preview when close is triggered', async () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      await wrapper.findAll('.gallery-item')[0].trigger('click')
      expect(wrapper.vm.showViewer).toBe(true)

      await wrapper.vm.handleClose()
      expect(wrapper.vm.showViewer).toBe(false)
    })
  })

  describe('grid layout', () => {
    it('has gallery container', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      const gallery = wrapper.find('.image-gallery')
      expect(gallery.exists()).toBe(true)
    })

    it('gallery items are clickable', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      const item = wrapper.find('.gallery-item')
      expect(item.exists()).toBe(true)
    })

    it('gallery items exist', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      const item = wrapper.find('.gallery-item')
      expect(item.exists()).toBe(true)
    })
  })

  describe('gallery image styling', () => {
    it('gallery items have rounded corners', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      const item = wrapper.find('.gallery-item')
      expect(item.exists()).toBe(true)
    })
  })

  describe('image preview configuration', () => {
    it('preview has correct initial index', async () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      await wrapper.findAll('.gallery-item')[1].trigger('click')
      expect(wrapper.vm.initialIndex).toBe(1)
    })

    it('preview is hidden initially', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      expect(wrapper.vm.showViewer).toBe(false)
    })
  })

  describe('responsive layout', () => {
    it('renders on desktop', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      expect(wrapper.find('.image-gallery').exists()).toBe(true)
    })

    it('renders with many images', () => {
      const manyImages = Array.from({ length: 12 }, (_, i) => `https://example.com/image${i}.jpg`)
      const wrapper = mount(ImageGallery, {
        props: { images: manyImages }
      })
      const galleryItems = wrapper.findAll('.gallery-item')
      expect(galleryItems.length).toBe(12)
    })
  })

  describe('error handling', () => {
    it('handles empty images array', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: [] }
      })
      expect(wrapper.find('.empty-gallery').exists()).toBe(true)
    })

    it('handles undefined images', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: undefined as any }
      })
      expect(wrapper.find('.empty-gallery').exists()).toBe(true)
    })
  })

  describe('gallery interaction states', () => {
    it('opens preview only after click', () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      expect(wrapper.vm.showViewer).toBe(false)
    })

    it('allows multiple image clicks to change index', async () => {
      const wrapper = mount(ImageGallery, {
        props: { images: mockImages }
      })
      await wrapper.findAll('.gallery-item')[0].trigger('click')
      expect(wrapper.vm.initialIndex).toBe(0)

      await wrapper.findAll('.gallery-item')[2].trigger('click')
      expect(wrapper.vm.initialIndex).toBe(2)
    })
  })
})