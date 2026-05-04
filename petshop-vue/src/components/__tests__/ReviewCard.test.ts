import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ReviewCard from '@/components/ReviewCard.vue'

describe('ReviewCard', () => {
  const defaultProps = {
    name: '张三',
    avatar: '',
    rating: 5,
    date: '2024-01-15',
    content: '服务非常好，环境也很干净',
    serviceType: '宠物洗澡'
  }

  describe('rendering', () => {
    it('renders correctly', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      expect(wrapper.exists()).toBe(true)
    })

    it('renders Card component', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      expect(wrapper.findComponent({ name: 'Card' }).exists()).toBe(true)
    })

    it('renders CardHeader', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      expect(wrapper.findComponent({ name: 'CardHeader' }).exists()).toBe(true)
    })

    it('renders CardContent', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      expect(wrapper.findComponent({ name: 'CardContent' }).exists()).toBe(true)
    })
  })

  describe('name prop', () => {
    it('displays reviewer name', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      expect(wrapper.text()).toContain('张三')
    })

    it('name is displayed in header', () => {
      const wrapper = mount(ReviewCard, {
        props: { ...defaultProps, name: '李四' }
      })
      expect(wrapper.text()).toContain('李四')
    })
  })

  describe('avatar prop', () => {
    it('renders Avatar component', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      expect(wrapper.findComponent({ name: 'Avatar' }).exists()).toBe(true)
    })

    it('uses first character as fallback when no avatar', () => {
      const wrapper = mount(ReviewCard, {
        props: { ...defaultProps, avatar: '' }
      })
      expect(wrapper.text()).toContain('张')
    })

    it('avatar receives correct alt text', () => {
      const wrapper = mount(ReviewCard, {
        props: { ...defaultProps, avatar: '' }
      })
      const avatar = wrapper.findComponent({ name: 'Avatar' })
      expect(avatar.props('alt')).toContain('张三的头像')
    })

    it('accepts avatar URL', () => {
      const wrapper = mount(ReviewCard, {
        props: { ...defaultProps, avatar: 'https://example.com/avatar.jpg' }
      })
      const avatar = wrapper.findComponent({ name: 'Avatar' })
      expect(avatar.props('src')).toBe('https://example.com/avatar.jpg')
    })
  })

  describe('rating prop', () => {
    it('renders 5 stars by default', () => {
      const wrapper = mount(ReviewCard, {
        props: { ...defaultProps, rating: 5 }
      })
      const filledStars = wrapper.findAll('.fill-yellow-400')
      expect(filledStars.length).toBe(5)
    })

    it('renders correct number of filled stars', () => {
      const wrapper = mount(ReviewCard, {
        props: { ...defaultProps, rating: 3 }
      })
      const filledStars = wrapper.findAll('.fill-yellow-400')
      const emptyStars = wrapper.findAll('.text-gray-300')
      expect(filledStars.length).toBe(3)
      expect(emptyStars.length).toBe(2)
    })

    it('renders all empty stars for rating 0', () => {
      const wrapper = mount(ReviewCard, {
        props: { ...defaultProps, rating: 0 }
      })
      const emptyStars = wrapper.findAll('.text-gray-300')
      expect(emptyStars.length).toBe(5)
    })

    it('renders all filled stars for rating 5', () => {
      const wrapper = mount(ReviewCard, {
        props: { ...defaultProps, rating: 5 }
      })
      const stars = wrapper.findAll('svg')
      expect(stars.length).toBe(5)
    })
  })

  describe('date prop', () => {
    it('displays date', () => {
      const wrapper = mount(ReviewCard, {
        props: { ...defaultProps, date: '2024-01-15' }
      })
      expect(wrapper.text()).toContain('2024-01-15')
    })

    it('date is displayed in muted foreground', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      const dateElement = wrapper.find('span.text-muted-foreground')
      expect(dateElement.exists()).toBe(true)
    })
  })

  describe('content prop', () => {
    it('displays review content', () => {
      const wrapper = mount(ReviewCard, {
        props: { ...defaultProps, content: '服务非常好，环境也很干净' }
      })
      expect(wrapper.text()).toContain('服务非常好，环境也很干净')
    })

    it('content is displayed in CardContent', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      const cardContent = wrapper.findComponent({ name: 'CardContent' })
      expect(cardContent.text()).toContain('服务非常好，环境也很干净')
    })
  })

  describe('serviceType prop', () => {
    it('displays service type', () => {
      const wrapper = mount(ReviewCard, {
        props: { ...defaultProps, serviceType: '宠物洗澡' }
      })
      expect(wrapper.text()).toContain('服务类型：宠物洗澡')
    })

    it('shows different service types correctly', () => {
      const wrapper = mount(ReviewCard, {
        props: { ...defaultProps, serviceType: '宠物美容' }
      })
      expect(wrapper.text()).toContain('服务类型：宠物美容')
    })
  })

  describe('hover effects', () => {
    it('Card has hover shadow', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      const card = wrapper.findComponent({ name: 'Card' })
      expect(card.classes()).toContain('hover:shadow-lg')
    })

    it('Card has hover translate effect', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      const card = wrapper.findComponent({ name: 'Card' })
      expect(card.classes()).toContain('hover:-translate-y-0.5')
    })

    it('Card has transition class', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      const card = wrapper.findComponent({ name: 'Card' })
      expect(card.classes()).toContain('transition-all')
      expect(card.classes()).toContain('duration-300')
    })
  })

  describe('layout', () => {
    it('has flex layout in header', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      const header = wrapper.find('.flex')
      expect(header.exists()).toBe(true)
    })

    it('items are aligned at start', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      const header = wrapper.find('.items-start')
      expect(header.exists()).toBe(true)
    })

    it('has space between elements', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      const header = wrapper.find('.justify-between')
      expect(header.exists()).toBe(true)
    })

    it('Avatar and info have gap', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      const gapElement = wrapper.find('.gap-3')
      expect(gapElement.exists()).toBe(true)
    })
  })

  describe('font styling', () => {
    it('name has font-semibold', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      const nameElement = wrapper.find('.font-semibold')
      expect(nameElement.text()).toBe('张三')
    })

    it('content uses muted foreground color', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      const contentElement = wrapper.find('p.text-muted-foreground')
      expect(contentElement.exists()).toBe(true)
    })
  })

  describe('serviceType display', () => {
    it('service type has correct margin', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      const content = wrapper.findComponent({ name: 'CardContent' })
      expect(content.find('.mb-3').exists()).toBe(true)
    })

    it('service type uses small text', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      const serviceType = wrapper.find('.text-sm')
      expect(serviceType.exists()).toBe(true)
    })
  })

  describe('card header padding', () => {
    it('CardHeader has pb-3 class', () => {
      const wrapper = mount(ReviewCard, {
        props: defaultProps
      })
      const header = wrapper.findComponent({ name: 'CardHeader' })
      expect(header.classes()).toContain('pb-3')
    })
  })

  describe('reviewer avatar display', () => {
    it('shows first character when no avatar URL', () => {
      const wrapper = mount(ReviewCard, {
        props: { ...defaultProps, name: '王五', avatar: '' }
      })
      expect(wrapper.text()).toContain('王五')
      expect(wrapper.text()).toContain('王')
    })

    it('uses custom name with initials', () => {
      const wrapper = mount(ReviewCard, {
        props: { ...defaultProps, name: 'TestUser' }
      })
      expect(wrapper.text()).toContain('TestUser')
    })
  })
})