import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Card from '@/components/Card.vue'

describe('Card.vue', () => {
  it('should render card with default props', () => {
    const wrapper = mount(Card, {
      slots: {
        default: 'Card Content',
      },
    })

    expect(wrapper.classes()).toContain('pet-card')
    expect(wrapper.text()).toContain('Card Content')
  })

  it('should render card with title', () => {
    const wrapper = mount(Card, {
      props: {
        title: 'Card Title',
      },
      slots: {
        default: 'Card Content',
      },
    })

    expect(wrapper.find('.pet-card__title-text').text()).toBe('Card Title')
  })

  it('should render card with subtitle', () => {
    const wrapper = mount(Card, {
      props: {
        title: 'Card Title',
        subtitle: 'Card Subtitle',
      },
      slots: {
        default: 'Card Content',
      },
    })

    expect(wrapper.find('.pet-card__subtitle').text()).toBe('Card Subtitle')
  })

  it('should render card with shadow', () => {
    const wrapper = mount(Card, {
      props: {
        shadow: true,
      },
      slots: {
        default: 'Card Content',
      },
    })

    expect(wrapper.classes()).toContain('pet-card--shadow')
  })

  it('should render custom header slot', () => {
    const wrapper = mount(Card, {
      slots: {
        header: '<div>Custom Header</div>',
        default: 'Card Content',
      },
    })

    expect(wrapper.find('.pet-card__header').text()).toContain('Custom Header')
  })

  it('should render custom footer slot', () => {
    const wrapper = mount(Card, {
      slots: {
        footer: '<div>Custom Footer</div>',
        default: 'Card Content',
      },
    })

    expect(wrapper.find('.pet-card__footer').text()).toContain('Custom Footer')
  })

  it('should render header slot with higher priority than title prop', () => {
    const wrapper = mount(Card, {
      props: {
        title: 'Title Prop',
      },
      slots: {
        header: '<div>Custom Header Slot</div>',
        default: 'Card Content',
      },
    })

    expect(wrapper.find('.pet-card__header').text()).toContain('Custom Header Slot')
    expect(wrapper.find('.pet-card__title-text').exists()).toBe(false)
  })

  it('should not render header when no title and no header slot', () => {
    const wrapper = mount(Card, {
      slots: {
        default: 'Card Content',
      },
    })

    expect(wrapper.find('.pet-card__header').exists()).toBe(false)
  })

  it('should not render footer when no footer slot', () => {
    const wrapper = mount(Card, {
      slots: {
        default: 'Card Content',
      },
    })

    expect(wrapper.find('.pet-card__footer').exists()).toBe(false)
  })

  it('should apply both base class and shadow class when shadow is true', () => {
    const wrapper = mount(Card, {
      props: {
        shadow: true,
      },
      slots: {
        default: 'Card Content',
      },
    })

    const classes = wrapper.classes()
    expect(classes).toContain('pet-card')
    expect(classes).toContain('pet-card--shadow')
  })
})
