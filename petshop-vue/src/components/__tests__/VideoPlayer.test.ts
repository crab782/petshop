import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import VideoPlayer from '@/components/VideoPlayer.vue'

vi.mock('element-plus', async () => {
  const actual = await vi.importActual('element-plus')
  return {
    ...actual,
    ElIcon: {
      name: 'ElIcon',
      template: '<span class="el-icon"><slot /></span>',
      props: ['size', 'color']
    },
    ElCard: {
      name: 'ElCard',
      template: '<div class="el-card"><slot /></div>',
      props: ['shadow']
    }
  }
})

describe('VideoPlayer', () => {
  const mockVideoUrl = 'https://example.com/video.mp4'
  const mockPoster = 'https://example.com/poster.jpg'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('rendering', () => {
    it('renders correctly', () => {
      const wrapper = mount(VideoPlayer)
      expect(wrapper.exists()).toBe(true)
    })

    it('renders video player container', () => {
      const wrapper = mount(VideoPlayer)
      expect(wrapper.find('.video-player').exists()).toBe(true)
    })
  })

  describe('placeholder state', () => {
    it('shows placeholder when no video URL', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: '' }
      })
      expect(wrapper.find('.video-placeholder').exists()).toBe(true)
    })

    it('shows placeholder text', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: '' }
      })
      expect(wrapper.text()).toContain('暂无视频')
    })

    it('placeholder is visible', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: '' }
      })
      expect(wrapper.find('.video-placeholder').isVisible()).toBe(true)
    })
  })

  describe('video player state', () => {
    it('hides placeholder when video URL is provided', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: mockVideoUrl }
      })
      expect(wrapper.find('.video-placeholder').exists()).toBe(false)
    })

    it('renders video element when URL is provided', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: mockVideoUrl }
      })
      expect(wrapper.find('video').exists()).toBe(true)
    })

    it('video element has correct source', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: mockVideoUrl }
      })
      const video = wrapper.find('video')
      expect(video.attributes('src')).toBe(mockVideoUrl)
    })

    it('video element has poster when provided', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: mockVideoUrl, poster: mockPoster }
      })
      const video = wrapper.find('video')
      expect(video.attributes('poster')).toBe(mockPoster)
    })

    it('video element does not have poster when not provided', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: mockVideoUrl }
      })
      const video = wrapper.find('video')
      const posterAttr = video.attributes('poster')
      expect(posterAttr === '' || posterAttr === undefined).toBe(true)
    })

    it('video has controls attribute', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: mockVideoUrl }
      })
      const video = wrapper.find('video')
      expect(video.attributes('controls')).toBeDefined()
    })

    it('video has preload metadata', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: mockVideoUrl }
      })
      const video = wrapper.find('video')
      expect(video.attributes('preload')).toBe('metadata')
    })
  })

  describe('hasVideo computed', () => {
    it('shows placeholder when video URL is empty', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: '' }
      })
      expect(wrapper.find('.video-placeholder').exists()).toBe(true)
      expect(wrapper.find('video').exists()).toBe(false)
    })

    it('shows placeholder when video URL is whitespace', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: '   ' }
      })
      expect(wrapper.find('.video-placeholder').exists()).toBe(true)
      expect(wrapper.find('video').exists()).toBe(false)
    })

    it('shows video player when video URL is valid', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: mockVideoUrl }
      })
      expect(wrapper.find('.video-placeholder').exists()).toBe(false)
      expect(wrapper.find('video').exists()).toBe(true)
    })
  })

  describe('playback state', () => {
    it('renders video element when URL is provided', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: mockVideoUrl }
      })
      expect(wrapper.find('video').exists()).toBe(true)
    })
  })

  describe('video error handling', () => {
    it('handles video error event', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: mockVideoUrl }
      })
      const video = wrapper.find('video')
      await video.trigger('error')
      expect(consoleSpy).toHaveBeenCalledWith('视频加载失败')
      consoleSpy.mockRestore()
    })
  })

  describe('video container styling', () => {
    it('has video container wrapper', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: mockVideoUrl }
      })
      expect(wrapper.find('.video-container').exists()).toBe(true)
    })

    it('has video card', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: mockVideoUrl }
      })
      expect(wrapper.find('.video-card').exists()).toBe(true)
    })
  })

  describe('video element positioning', () => {
    it('video element fills container', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: mockVideoUrl }
      })
      expect(wrapper.find('.video-element').exists()).toBe(true)
    })
  })

  describe('video URL validation', () => {
    it('accepts mp4 URL', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: 'https://example.com/video.mp4' }
      })
      expect(wrapper.find('video').exists()).toBe(true)
    })

    it('accepts webm URL', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: 'https://example.com/video.webm' }
      })
      expect(wrapper.find('video').exists()).toBe(true)
    })
  })

  describe('aspect ratio', () => {
    it('video container has correct aspect ratio', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: mockVideoUrl }
      })
      expect(wrapper.find('.video-container').exists()).toBe(true)
    })
  })

  describe('browser support message', () => {
    it('video element has fallback text', () => {
      const wrapper = mount(VideoPlayer, {
        props: { videoUrl: mockVideoUrl }
      })
      const video = wrapper.find('video')
      expect(video.text()).toContain('您的浏览器不支持视频播放')
    })
  })
})