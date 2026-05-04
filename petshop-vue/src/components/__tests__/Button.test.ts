import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import Button from '@/components/ui/button/Button.vue'

describe('Button', () => {
  describe('rendering', () => {
    it('renders correctly', () => {
      const wrapper = mount(Button)
      expect(wrapper.exists()).toBe(true)
      expect(wrapper.find('button').exists()).toBe(true)
    })

    it('renders with default variant and size', () => {
      const wrapper = mount(Button)
      const button = wrapper.find('button')
      expect(button.exists()).toBe(true)
    })

    it('renders slot content', () => {
      const wrapper = mount(Button, {
        slots: {
          default: 'Click me'
        }
      })
      expect(wrapper.text()).toContain('Click me')
    })

    it('renders with custom class', () => {
      const wrapper = mount(Button, {
        props: {
          class: 'custom-class'
        }
      })
      const button = wrapper.find('button')
      expect(button.classes()).toContain('custom-class')
    })
  })

  describe('variant prop', () => {
    it('applies default variant by default', () => {
      const wrapper = mount(Button)
      const button = wrapper.find('button')
      expect(button.classes()).toContain('bg-primary')
    })

    it('applies destructive variant', () => {
      const wrapper = mount(Button, {
        props: { variant: 'destructive' }
      })
      const button = wrapper.find('button')
      expect(button.classes()).toContain('bg-destructive')
    })

    it('applies outline variant', () => {
      const wrapper = mount(Button, {
        props: { variant: 'outline' }
      })
      const button = wrapper.find('button')
      expect(button.classes()).toContain('border')
      expect(button.classes()).toContain('border-input')
    })

    it('applies secondary variant', () => {
      const wrapper = mount(Button, {
        props: { variant: 'secondary' }
      })
      const button = wrapper.find('button')
      expect(button.classes()).toContain('bg-secondary')
    })

    it('applies ghost variant', () => {
      const wrapper = mount(Button, {
        props: { variant: 'ghost' }
      })
      const button = wrapper.find('button')
      expect(button.classes()).toContain('hover:bg-accent')
    })

    it('applies link variant', () => {
      const wrapper = mount(Button, {
        props: { variant: 'link' }
      })
      const button = wrapper.find('button')
      expect(button.classes()).toContain('text-primary')
      expect(button.classes()).toContain('underline-offset-4')
    })
  })

  describe('size prop', () => {
    it('applies default size by default', () => {
      const wrapper = mount(Button)
      const button = wrapper.find('button')
      expect(button.classes()).toContain('h-10')
      expect(button.classes()).toContain('px-4')
    })

    it('applies sm size', () => {
      const wrapper = mount(Button, {
        props: { size: 'sm' }
      })
      const button = wrapper.find('button')
      expect(button.classes()).toContain('h-9')
      expect(button.classes()).toContain('px-3')
    })

    it('applies lg size', () => {
      const wrapper = mount(Button, {
        props: { size: 'lg' }
      })
      const button = wrapper.find('button')
      expect(button.classes()).toContain('h-11')
      expect(button.classes()).toContain('px-8')
    })

    it('applies icon size', () => {
      const wrapper = mount(Button, {
        props: { size: 'icon' }
      })
      const button = wrapper.find('button')
      expect(button.classes()).toContain('h-10')
      expect(button.classes()).toContain('w-10')
    })
  })

  describe('disabled state', () => {
    it('is not disabled by default', () => {
      const wrapper = mount(Button)
      const button = wrapper.find('button')
      expect(button.attributes('disabled')).toBeUndefined()
    })

    it('is disabled when disabled prop is true', () => {
      const wrapper = mount(Button, {
        props: { disabled: true }
      })
      const button = wrapper.find('button')
      expect(button.attributes('disabled')).toBeDefined()
    })

    it('is disabled when loading prop is true', () => {
      const wrapper = mount(Button, {
        props: { loading: true }
      })
      const button = wrapper.find('button')
      expect(button.attributes('disabled')).toBeDefined()
    })

    it('is disabled when both disabled and loading are true', () => {
      const wrapper = mount(Button, {
        props: { disabled: true, loading: true }
      })
      const button = wrapper.find('button')
      expect(button.attributes('disabled')).toBeDefined()
    })
  })

  describe('loading state', () => {
    it('does not show spinner by default', () => {
      const wrapper = mount(Button)
      expect(wrapper.find('.animate-spin').exists()).toBe(false)
    })

    it('shows spinner when loading', () => {
      const wrapper = mount(Button, {
        props: { loading: true }
      })
      expect(wrapper.find('.animate-spin').exists()).toBe(true)
    })

    it('shows loading text with spinner', () => {
      const wrapper = mount(Button, {
        props: { loading: true },
        slots: { default: 'Loading...' }
      })
      expect(wrapper.find('.animate-spin').exists()).toBe(true)
      expect(wrapper.text()).toContain('Loading...')
    })
  })

  describe('type prop', () => {
    it('has button type by default', () => {
      const wrapper = mount(Button)
      const button = wrapper.find('button')
      expect(button.attributes('type')).toBe('button')
    })

    it('accepts submit type', () => {
      const wrapper = mount(Button, {
        props: { type: 'submit' }
      })
      const button = wrapper.find('button')
      expect(button.attributes('type')).toBe('submit')
    })

    it('accepts reset type', () => {
      const wrapper = mount(Button, {
        props: { type: 'reset' }
      })
      const button = wrapper.find('button')
      expect(button.attributes('type')).toBe('reset')
    })
  })

  describe('click interaction', () => {
    it('emits click event when clicked', async () => {
      const wrapper = mount(Button)
      await wrapper.trigger('click')
      expect(wrapper.emitted('click')).toBeDefined()
    })

    it('does not emit click when disabled', async () => {
      const wrapper = mount(Button, {
        props: { disabled: true }
      })
      await wrapper.trigger('click')
      expect(wrapper.emitted('click')).toBeUndefined()
    })

    it('does not emit click when loading', async () => {
      const wrapper = mount(Button, {
        props: { loading: true }
      })
      await wrapper.trigger('click')
      expect(wrapper.emitted('click')).toBeUndefined()
    })
  })

  describe('focus and accessibility', () => {
    it('can receive focus', async () => {
      const wrapper = mount(Button)
      const button = wrapper.find('button')
      await button.focus()
      expect(document.activeElement).toBe(button.element)
    })

    it('has focus-visible outline', () => {
      const wrapper = mount(Button)
      const button = wrapper.find('button')
      expect(button.classes()).toContain('focus-visible:outline-none')
    })
  })
})