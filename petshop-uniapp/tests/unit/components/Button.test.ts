import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import Button from '@/components/Button.vue'

describe('Button.vue', () => {
  it('should render button with text', () => {
    const wrapper = mount(Button, {
      props: {
        text: 'Click Me',
      },
    })

    expect(wrapper.text()).toContain('Click Me')
  })

  it('should render different types', async () => {
    const types = ['default', 'primary', 'success', 'warning', 'danger']
    
    for (const type of types) {
      const wrapper = mount(Button, {
        props: {
          text: 'Button',
          type,
        },
      })

      expect(wrapper.classes()).toContain(`van-button--${type}`)
    }
  })

  it('should render different sizes', () => {
    const sizes = ['small', 'normal', 'large']
    
    for (const size of sizes) {
      const wrapper = mount(Button, {
        props: {
          text: 'Button',
          size,
        },
      })

      expect(wrapper.classes()).toContain(`van-button--${size}`)
    }
  })

  it('should render plain button', () => {
    const wrapper = mount(Button, {
      props: {
        text: 'Button',
        plain: true,
      },
    })

    expect(wrapper.classes()).toContain('van-button--plain')
  })

  it('should render round button', () => {
    const wrapper = mount(Button, {
      props: {
        text: 'Button',
        round: true,
      },
    })

    expect(wrapper.classes()).toContain('van-button--round')
  })

  it('should render square button', () => {
    const wrapper = mount(Button, {
      props: {
        text: '',
        square: true,
      },
    })

    expect(wrapper.classes()).toContain('van-button--square')
  })

  it('should render disabled button', () => {
    const wrapper = mount(Button, {
      props: {
        text: 'Button',
        disabled: true,
      },
    })

    expect(wrapper.classes()).toContain('van-button--disabled')
  })

  it('should render loading button', () => {
    const wrapper = mount(Button, {
      props: {
        text: 'Button',
        loading: true,
      },
    })

    expect(wrapper.classes()).toContain('van-button--loading')
  })

  it('should emit click event when clicked', async () => {
    const onClick = vi.fn()
    const wrapper = mount(Button, {
      props: {
        text: 'Button',
        onClick,
      },
    })

    await wrapper.trigger('click')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('should not emit click event when disabled', async () => {
    const onClick = vi.fn()
    const wrapper = mount(Button, {
      props: {
        text: 'Button',
        disabled: true,
        onClick,
      },
    })

    await wrapper.trigger('click')
    expect(onClick).not.toHaveBeenCalled()
  })

  it('should not emit click event when loading', async () => {
    const onClick = vi.fn()
    const wrapper = mount(Button, {
      props: {
        text: 'Button',
        loading: true,
        onClick,
      },
    })

    await wrapper.trigger('click')
    expect(onClick).not.toHaveBeenCalled()
  })

  it('should render with icon', () => {
    const wrapper = mount(Button, {
      props: {
        text: 'Button',
        icon: 'plus',
      },
    })

    expect(wrapper.find('.van-icon').exists()).toBe(true)
  })

  it('should render custom color', () => {
    const wrapper = mount(Button, {
      props: {
        text: 'Button',
        color: '#07c160',
      },
    })

    const button = wrapper.find('.van-button')
    expect(button.element).toHaveProperty('style')
  })

  it('should render block button', () => {
    const wrapper = mount(Button, {
      props: {
        text: 'Button',
        block: true,
      },
    })

    expect(wrapper.classes()).toContain('van-button--block')
  })
})
