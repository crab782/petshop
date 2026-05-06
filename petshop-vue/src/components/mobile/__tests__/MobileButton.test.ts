import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import MobileButton from '../MobileButton.vue'

describe('MobileButton', () => {
  describe('渲染', () => {
    it('应该正确渲染按钮', () => {
      const wrapper = mount(MobileButton, {
        slots: {
          default: '测试按钮',
        },
      })

      expect(wrapper.find('button').exists()).toBe(true)
      expect(wrapper.text()).toContain('测试按钮')
    })

    it('应该应用正确的类型样式', () => {
      const types = ['primary', 'secondary', 'danger', 'text'] as const

      types.forEach((type) => {
        const wrapper = mount(MobileButton, {
          props: { type },
        })

        const button = wrapper.find('button')
        expect(button.classes()).toContain('inline-flex')
      })
    })

    it('应该应用正确的大小样式', () => {
      const sizes = ['small', 'medium', 'large'] as const

      sizes.forEach((size) => {
        const wrapper = mount(MobileButton, {
          props: { size },
        })

        const button = wrapper.find('button')
        expect(button.classes()).toContain('inline-flex')
      })
    })

    it('应该应用 block 样式', () => {
      const wrapper = mount(MobileButton, {
        props: { block: true },
      })

      const button = wrapper.find('button')
      expect(button.classes()).toContain('w-full')
    })
  })

  describe('禁用状态', () => {
    it('应该在禁用时添加 disabled 属性', () => {
      const wrapper = mount(MobileButton, {
        props: { disabled: true },
      })

      const button = wrapper.find('button')
      expect(button.attributes('disabled')).toBeDefined()
    })

    it('应该在禁用时应用正确的样式', () => {
      const wrapper = mount(MobileButton, {
        props: { disabled: true },
      })

      const button = wrapper.find('button')
      expect(button.classes()).toContain('cursor-not-allowed')
    })

    it('禁用时点击不应该触发事件', async () => {
      const wrapper = mount(MobileButton, {
        props: { disabled: true },
      })

      await wrapper.find('button').trigger('click')
      expect(wrapper.emitted('click')).toBeUndefined()
    })
  })

  describe('加载状态', () => {
    it('应该在加载时显示加载图标', () => {
      const wrapper = mount(MobileButton, {
        props: { loading: true },
      })

      const svg = wrapper.find('svg')
      expect(svg.exists()).toBe(true)
      expect(svg.classes()).toContain('animate-spin')
    })

    it('应该在加载时禁用按钮', () => {
      const wrapper = mount(MobileButton, {
        props: { loading: true },
      })

      const button = wrapper.find('button')
      expect(button.attributes('disabled')).toBeDefined()
    })

    it('加载时点击不应该触发事件', async () => {
      const wrapper = mount(MobileButton, {
        props: { loading: true },
      })

      await wrapper.find('button').trigger('click')
      expect(wrapper.emitted('click')).toBeUndefined()
    })
  })

  describe('交互', () => {
    it('应该触发点击事件', async () => {
      const wrapper = mount(MobileButton)

      await wrapper.find('button').trigger('click')
      expect(wrapper.emitted('click')).toHaveLength(1)
    })

    it('应该在触摸开始时添加按压效果', async () => {
      const wrapper = mount(MobileButton)

      await wrapper.find('button').trigger('touchstart')
      const button = wrapper.find('button')
      expect(button.classes()).toContain('scale-95')
    })

    it('应该在触摸结束时移除按压效果', async () => {
      const wrapper = mount(MobileButton)

      await wrapper.find('button').trigger('touchstart')
      await wrapper.find('button').trigger('touchend')
      const button = wrapper.find('button')
      expect(button.classes()).toContain('scale-100')
    })

    it('应该在鼠标按下时添加按压效果', async () => {
      const wrapper = mount(MobileButton)

      await wrapper.find('button').trigger('mousedown')
      const button = wrapper.find('button')
      expect(button.classes()).toContain('scale-95')
    })

    it('应该在鼠标释放时移除按压效果', async () => {
      const wrapper = mount(MobileButton)

      await wrapper.find('button').trigger('mousedown')
      await wrapper.find('button').trigger('mouseup')
      const button = wrapper.find('button')
      expect(button.classes()).toContain('scale-100')
    })

    it('应该在鼠标离开时移除按压效果', async () => {
      const wrapper = mount(MobileButton)

      await wrapper.find('button').trigger('mousedown')
      await wrapper.find('button').trigger('mouseleave')
      const button = wrapper.find('button')
      expect(button.classes()).toContain('scale-100')
    })

    it('应该在触摸取消时移除按压效果', async () => {
      const wrapper = mount(MobileButton)

      await wrapper.find('button').trigger('touchstart')
      await wrapper.find('button').trigger('touchcancel')
      const button = wrapper.find('button')
      expect(button.classes()).toContain('scale-100')
    })
  })

  describe('插槽', () => {
    it('应该渲染默认插槽内容', () => {
      const wrapper = mount(MobileButton, {
        slots: {
          default: '<span>自定义内容</span>',
        },
      })

      expect(wrapper.find('span').exists()).toBe(true)
      expect(wrapper.text()).toContain('自定义内容')
    })

    it('应该渲染复杂的插槽内容', () => {
      const wrapper = mount(MobileButton, {
        slots: {
          default: `
            <span class="icon">🚀</span>
            <span class="text">启动</span>
          `,
        },
      })

      expect(wrapper.find('.icon').exists()).toBe(true)
      expect(wrapper.find('.text').exists()).toBe(true)
    })
  })

  describe('可访问性', () => {
    it('应该有正确的最小尺寸', () => {
      const wrapper = mount(MobileButton)

      const button = wrapper.find('button')
      expect(button.classes()).toContain('min-w-[44px]')
      expect(button.classes()).toContain('min-h-[44px]')
    })

    it('禁用状态应该有视觉提示', () => {
      const wrapper = mount(MobileButton, {
        props: { disabled: true },
      })

      const button = wrapper.find('button')
      expect(button.classes()).toContain('cursor-not-allowed')
    })
  })

  describe('类型样式', () => {
    it('primary 类型应该有正确的样式', () => {
      const wrapper = mount(MobileButton, {
        props: { type: 'primary' },
      })

      const button = wrapper.find('button')
      expect(button.classes()).toContain('bg-primary')
    })

    it('secondary 类型应该有正确的样式', () => {
      const wrapper = mount(MobileButton, {
        props: { type: 'secondary' },
      })

      const button = wrapper.find('button')
      expect(button.classes()).toContain('bg-secondary')
    })

    it('danger 类型应该有正确的样式', () => {
      const wrapper = mount(MobileButton, {
        props: { type: 'danger' },
      })

      const button = wrapper.find('button')
      expect(button.classes()).toContain('bg-destructive')
    })

    it('text 类型应该有正确的样式', () => {
      const wrapper = mount(MobileButton, {
        props: { type: 'text' },
      })

      const button = wrapper.find('button')
      expect(button.classes()).toContain('bg-transparent')
    })
  })

  describe('尺寸样式', () => {
    it('small 尺寸应该有正确的样式', () => {
      const wrapper = mount(MobileButton, {
        props: { size: 'small' },
      })

      const button = wrapper.find('button')
      expect(button.classes()).toContain('text-sm')
    })

    it('medium 尺寸应该有正确的样式', () => {
      const wrapper = mount(MobileButton, {
        props: { size: 'medium' },
      })

      const button = wrapper.find('button')
      expect(button.classes()).toContain('text-base')
    })

    it('large 尺寸应该有正确的样式', () => {
      const wrapper = mount(MobileButton, {
        props: { size: 'large' },
      })

      const button = wrapper.find('button')
      expect(button.classes()).toContain('text-lg')
    })
  })
})
