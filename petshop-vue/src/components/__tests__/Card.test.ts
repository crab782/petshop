import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'

describe('Card', () => {
  describe('rendering', () => {
    it('renders correctly', () => {
      const wrapper = mount(Card)
      expect(wrapper.exists()).toBe(true)
    })

    it('renders with default classes', () => {
      const wrapper = mount(Card)
      expect(wrapper.classes()).toContain('rounded-lg')
      expect(wrapper.classes()).toContain('border')
      expect(wrapper.classes()).toContain('bg-card')
    })

    it('renders slot content', () => {
      const wrapper = mount(Card, {
        slots: {
          default: 'Card content'
        }
      })
      expect(wrapper.text()).toContain('Card content')
    })

    it('applies custom class', () => {
      const wrapper = mount(Card, {
        props: {
          class: 'custom-card'
        }
      })
      expect(wrapper.classes()).toContain('custom-card')
    })
  })

  describe('CardHeader', () => {
    it('renders correctly', () => {
      const wrapper = mount(CardHeader)
      expect(wrapper.exists()).toBe(true)
    })

    it('renders slot content', () => {
      const wrapper = mount(CardHeader, {
        slots: {
          default: 'Header content'
        }
      })
      expect(wrapper.text()).toContain('Header content')
    })
  })

  describe('CardTitle', () => {
    it('renders correctly', () => {
      const wrapper = mount(CardTitle)
      expect(wrapper.exists()).toBe(true)
    })

    it('renders with correct classes', () => {
      const wrapper = mount(CardTitle)
      expect(wrapper.classes()).toContain('text-2xl')
      expect(wrapper.classes()).toContain('font-semibold')
    })

    it('renders slot content', () => {
      const wrapper = mount(CardTitle, {
        slots: {
          default: 'Title text'
        }
      })
      expect(wrapper.text()).toContain('Title text')
    })
  })

  describe('CardDescription', () => {
    it('renders correctly', () => {
      const wrapper = mount(CardDescription)
      expect(wrapper.exists()).toBe(true)
    })

    it('renders slot content', () => {
      const wrapper = mount(CardDescription, {
        slots: {
          default: 'Description text'
        }
      })
      expect(wrapper.text()).toContain('Description text')
    })
  })

  describe('CardContent', () => {
    it('renders correctly', () => {
      const wrapper = mount(CardContent)
      expect(wrapper.exists()).toBe(true)
    })

    it('renders slot content', () => {
      const wrapper = mount(CardContent, {
        slots: {
          default: 'Content text'
        }
      })
      expect(wrapper.text()).toContain('Content text')
    })

    it('has pt-0 class by default', () => {
      const wrapper = mount(CardContent)
      expect(wrapper.classes()).toContain('pt-0')
    })
  })

  describe('CardFooter', () => {
    it('renders correctly', () => {
      const wrapper = mount(CardFooter)
      expect(wrapper.exists()).toBe(true)
    })

    it('renders slot content', () => {
      const wrapper = mount(CardFooter, {
        slots: {
          default: 'Footer content'
        }
      })
      expect(wrapper.text()).toContain('Footer content')
    })

    it('has flex and items-center classes', () => {
      const wrapper = mount(CardFooter)
      expect(wrapper.classes()).toContain('flex')
      expect(wrapper.classes()).toContain('items-center')
    })
  })

  describe('composite card layout', () => {
    it('renders complete card structure', () => {
      const wrapper = mount({
        setup() {
          return {}
        },
        template: `
          <Card>
            <CardHeader>
              <CardTitle>Test Title</CardTitle>
              <CardDescription>Test Description</CardDescription>
            </CardHeader>
            <CardContent>Test Content</CardContent>
            <CardFooter>Test Footer</CardFooter>
          </Card>
        `
      }, {
        components: {
          Card,
          CardHeader,
          CardTitle,
          CardDescription,
          CardContent,
          CardFooter
        }
      })

      expect(wrapper.findComponent(Card).exists()).toBe(true)
      expect(wrapper.findComponent(CardHeader).exists()).toBe(true)
      expect(wrapper.findComponent(CardTitle).exists()).toBe(true)
      expect(wrapper.findComponent(CardDescription).exists()).toBe(true)
      expect(wrapper.findComponent(CardContent).exists()).toBe(true)
      expect(wrapper.findComponent(CardFooter).exists()).toBe(true)
    })

    it('renders all card text content', () => {
      const wrapper = mount({
        setup() {
          return {}
        },
        template: `
          <Card>
            <CardHeader>
              <CardTitle>My Title</CardTitle>
              <CardDescription>My Description</CardDescription>
            </CardHeader>
            <CardContent>This is the main content</CardContent>
            <CardFooter>Footer actions</CardFooter>
          </Card>
        `
      }, {
        components: {
          Card,
          CardHeader,
          CardTitle,
          CardDescription,
          CardContent,
          CardFooter
        }
      })

      expect(wrapper.text()).toContain('My Title')
      expect(wrapper.text()).toContain('My Description')
      expect(wrapper.text()).toContain('This is the main content')
      expect(wrapper.text()).toContain('Footer actions')
    })

    it('handles card with only content', () => {
      const wrapper = mount({
        setup() {
          return {}
        },
        template: `
          <Card>
            <CardContent>Simple content only</CardContent>
          </Card>
        `
      }, {
        components: {
          Card,
          CardContent
        }
      })

      expect(wrapper.findComponent(Card).exists()).toBe(true)
      expect(wrapper.findComponent(CardContent).exists()).toBe(true)
      expect(wrapper.text()).toContain('Simple content only')
    })

    it('handles card with multiple children in header', () => {
      const wrapper = mount({
        setup() {
          return {}
        },
        template: `
          <Card>
            <CardHeader>
              <CardTitle>Title</CardTitle>
              <CardDescription>Description</CardDescription>
              <div class="extra">Extra Header Content</div>
            </CardHeader>
          </Card>
        `
      }, {
        components: {
          Card,
          CardHeader,
          CardTitle,
          CardDescription
        }
      })

      expect(wrapper.text()).toContain('Extra Header Content')
    })
  })

  describe('styling', () => {
    it('card has shadow-sm class', () => {
      const wrapper = mount(Card)
      expect(wrapper.classes()).toContain('shadow-sm')
    })

    it('card has text-card-foreground class', () => {
      const wrapper = mount(Card)
      expect(wrapper.classes()).toContain('text-card-foreground')
    })
  })
})