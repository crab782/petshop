import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ProductTypeTag from '@/components/ProductTypeTag.vue'

describe('ProductTypeTag', () => {
  describe('rendering', () => {
    it('renders correctly', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      expect(wrapper.exists()).toBe(true)
    })

    it('renders with live_pet type', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      expect(wrapper.text()).toContain('活体宠物')
    })

    it('renders with pet_supplies type', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'pet_supplies' }
      })
      expect(wrapper.text()).toContain('宠物周边')
    })

    it('contains icon component', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      expect(wrapper.find('svg').exists()).toBe(true)
    })
  })

  describe('type prop', () => {
    it('accepts live_pet type', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      expect(wrapper.props('type')).toBe('live_pet')
    })

    it('accepts pet_supplies type', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'pet_supplies' }
      })
      expect(wrapper.props('type')).toBe('pet_supplies')
    })
  })

  describe('tag styling', () => {
    it('applies amber color for live_pet type', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      const badge = wrapper.find('.inline-flex')
      expect(badge.classes()).toContain('bg-amber-500')
      expect(badge.classes()).toContain('text-white')
    })

    it('applies emerald color for pet_supplies type', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'pet_supplies' }
      })
      const badge = wrapper.find('.inline-flex')
      expect(badge.classes()).toContain('bg-emerald-500')
      expect(badge.classes()).toContain('text-white')
    })

    it('has hover color variation', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      const badge = wrapper.find('.inline-flex')
      expect(badge.classes()).toContain('hover:bg-amber-600')
    })

    it('has transparent border', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      const badge = wrapper.find('.inline-flex')
      expect(badge.classes()).toContain('border-transparent')
    })
  })

  describe('icon rendering', () => {
    it('displays PawPrint icon for live_pet', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      expect(wrapper.find('svg').exists()).toBe(true)
    })

    it('displays Package icon for pet_supplies', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'pet_supplies' }
      })
      expect(wrapper.find('svg').exists()).toBe(true)
    })

    it('icon has correct size class', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      const icon = wrapper.find('svg')
      expect(icon.classes()).toContain('w-3.5')
      expect(icon.classes()).toContain('h-3.5')
    })
  })

  describe('text content', () => {
    it('displays correct text for live_pet', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      expect(wrapper.text()).toContain('活体宠物')
    })

    it('displays correct text for pet_supplies', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'pet_supplies' }
      })
      expect(wrapper.text()).toContain('宠物周边')
    })

    it('text has correct size', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      const text = wrapper.find('span')
      expect(text.classes()).toContain('text-xs')
    })
  })

  describe('gap styling', () => {
    it('has gap-1 between icon and text', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      const badge = wrapper.find('.inline-flex')
      expect(badge.classes()).toContain('gap-1')
    })

    it('items are centered', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      const badge = wrapper.find('.inline-flex')
      expect(badge.classes()).toContain('items-center')
    })
  })

  describe('Badge component usage', () => {
    it('renders as a badge component', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      expect(wrapper.findComponent({ name: 'Badge' }).exists()).toBe(true)
    })

    it('Badge has correct padding', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      const badge = wrapper.find('.inline-flex')
      expect(badge.classes()).toContain('px-3')
      expect(badge.classes()).toContain('py-1')
    })
  })

  describe('font styling', () => {
    it('has medium font weight', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      const badge = wrapper.find('.inline-flex')
      expect(badge.classes()).toContain('font-medium')
    })
  })

  describe('livePet specific behavior', () => {
    it('shows amber hover color on live_pet', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'live_pet' }
      })
      const badge = wrapper.find('.inline-flex')
      expect(badge.classes()).toContain('hover:bg-amber-600')
    })
  })

  describe('petSupplies specific behavior', () => {
    it('shows emerald hover color on pet_supplies', () => {
      const wrapper = mount(ProductTypeTag, {
        props: { type: 'pet_supplies' }
      })
      const badge = wrapper.find('.inline-flex')
      expect(badge.classes()).toContain('hover:bg-emerald-600')
    })
  })
})