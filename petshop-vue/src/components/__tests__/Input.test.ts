import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Input from '@/components/ui/input/Input.vue'

describe('Input', () => {
  describe('rendering', () => {
    it('renders correctly', () => {
      const wrapper = mount(Input)
      expect(wrapper.exists()).toBe(true)
      expect(wrapper.find('input').exists()).toBe(true)
    })

    it('renders with correct element', () => {
      const wrapper = mount(Input)
      expect(wrapper.find('input').isVisible()).toBe(true)
    })

    it('renders with placeholder', () => {
      const wrapper = mount(Input, {
        props: {
          placeholder: 'Enter text here'
        }
      })
      const input = wrapper.find('input')
      expect(input.attributes('placeholder')).toBe('Enter text here')
    })

    it('renders with custom class', () => {
      const wrapper = mount(Input, {
        props: {
          class: 'custom-input'
        }
      })
      const input = wrapper.find('input')
      expect(input.classes()).toContain('custom-input')
    })
  })

  describe('v-model binding', () => {
    it('binds modelValue correctly', () => {
      const wrapper = mount(Input, {
        props: {
          modelValue: 'test value'
        }
      })
      const input = wrapper.find('input')
      expect((input.element as HTMLInputElement).value).toBe('test value')
    })

    it('emits update:modelValue on input', async () => {
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      await input.setValue('new value')
      expect(wrapper.emitted('update:modelValue')).toBeDefined()
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['new value'])
    })

    it('emits correct value on input change', async () => {
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      await input.setValue('changed')
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['changed'])
    })

    it('handles empty string input', async () => {
      const wrapper = mount(Input, {
        props: {
          modelValue: 'initial'
        }
      })
      const input = wrapper.find('input')
      await input.setValue('')
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([''])
    })

    it('handles numeric input', async () => {
      const wrapper = mount(Input, {
        props: {
          modelValue: 123
        }
      })
      const input = wrapper.find('input')
      expect((input.element as HTMLInputElement).value).toBe('123')
    })
  })

  describe('type prop', () => {
    it('has text type by default', () => {
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      expect(input.attributes('type')).toBe('text')
    })

    it('accepts email type', () => {
      const wrapper = mount(Input, {
        props: { type: 'email' }
      })
      const input = wrapper.find('input')
      expect(input.attributes('type')).toBe('email')
    })

    it('accepts password type', () => {
      const wrapper = mount(Input, {
        props: { type: 'password' }
      })
      const input = wrapper.find('input')
      expect(input.attributes('type')).toBe('password')
    })

    it('accepts number type', () => {
      const wrapper = mount(Input, {
        props: { type: 'number' }
      })
      const input = wrapper.find('input')
      expect(input.attributes('type')).toBe('number')
    })

    it('accepts tel type', () => {
      const wrapper = mount(Input, {
        props: { type: 'tel' }
      })
      const input = wrapper.find('input')
      expect(input.attributes('type')).toBe('tel')
    })

    it('accepts url type', () => {
      const wrapper = mount(Input, {
        props: { type: 'url' }
      })
      const input = wrapper.find('input')
      expect(input.attributes('type')).toBe('url')
    })
  })

  describe('disabled state', () => {
    it('is not disabled by default', () => {
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      expect(input.attributes('disabled')).toBeUndefined()
    })

    it('is disabled when disabled prop is true', () => {
      const wrapper = mount(Input, {
        props: { disabled: true }
      })
      const input = wrapper.find('input')
      expect(input.attributes('disabled')).toBeDefined()
    })

    it('has disabled cursor style when disabled', () => {
      const wrapper = mount(Input, {
        props: { disabled: true }
      })
      const input = wrapper.find('input')
      expect(input.classes()).toContain('disabled:cursor-not-allowed')
      expect(input.classes()).toContain('disabled:opacity-50')
    })
  })

  describe('focus styling', () => {
    it('has focus-visible ring classes', () => {
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      expect(input.classes()).toContain('focus-visible:outline-none')
      expect(input.classes()).toContain('focus-visible:ring-2')
      expect(input.classes()).toContain('focus-visible:ring-ring')
    })
  })

  describe('input events', () => {
    it('handles input event', async () => {
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      await input.trigger('input')
      expect(wrapper.emitted('input')).toBeDefined()
    })

    it('handles focus event', async () => {
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      await input.trigger('focus')
      expect(wrapper.emitted('focus')).toBeDefined()
    })

    it('handles blur event', async () => {
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      await input.trigger('blur')
      expect(wrapper.emitted('blur')).toBeDefined()
    })

    it('handles keydown event', async () => {
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      await input.trigger('keydown')
      expect(wrapper.emitted('keydown')).toBeDefined()
    })

    it('handles keyup event', async () => {
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      await input.trigger('keyup')
      expect(wrapper.emitted('keyup')).toBeDefined()
    })
  })

  describe('placeholder', () => {
    it('displays placeholder text', () => {
      const wrapper = mount(Input, {
        props: {
          placeholder: '请输入内容'
        }
      })
      const input = wrapper.find('input')
      expect(input.attributes('placeholder')).toBe('请输入内容')
    })

    it('placeholder has muted foreground color', () => {
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      expect(input.classes()).toContain('placeholder:text-muted-foreground')
    })
  })

  describe('validation scenarios', () => {
    it('accepts long text input', async () => {
      const longText = 'a'.repeat(1000)
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      await input.setValue(longText)
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([longText])
    })

    it('accepts special characters', async () => {
      const specialChars = '!@#$%^&*()_+-=[]{}|;:,.<>?'
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      await input.setValue(specialChars)
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([specialChars])
    })

    it('accepts unicode characters', async () => {
      const unicodeText = '中文测试 😀 é'
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      await input.setValue(unicodeText)
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([unicodeText])
    })

    it('accepts whitespace input', async () => {
      const whitespaceText = '   spaces   '
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      await input.setValue(whitespaceText)
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([whitespaceText])
    })
  })

  describe('accessibility', () => {
    it('can be typed into', async () => {
      const wrapper = mount(Input)
      const input = wrapper.find('input')
      await input.setValue('test')
      expect((input.element as HTMLInputElement).value).toBe('test')
    })
  })
})