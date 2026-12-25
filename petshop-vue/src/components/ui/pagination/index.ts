import { defineComponent, h } from 'vue'

const baseLinkClass =
  'inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground'

export const Pagination = defineComponent({
  name: 'Pagination',
  setup(_, { slots }) {
    return () => h('nav', { role: 'navigation', 'aria-label': '分页', class: 'mx-auto flex w-full justify-center' }, slots.default?.())
  }
})

export const PaginationContent = defineComponent({
  name: 'PaginationContent',
  setup(_, { slots }) {
    return () => h('ul', { class: 'flex flex-row items-center gap-1' }, slots.default?.())
  }
})

export const PaginationItem = defineComponent({
  name: 'PaginationItem',
  setup(_, { slots }) {
    return () => h('li', {}, slots.default?.())
  }
})

export const PaginationLink = defineComponent({
  name: 'PaginationLink',
  props: {
    href: { type: String, default: '#' }
  },
  setup(props, { slots }) {
    return () => h('a', { href: props.href, class: baseLinkClass }, slots.default?.())
  }
})

export const PaginationPrevious = defineComponent({
  name: 'PaginationPrevious',
  props: {
    href: { type: String, default: '#' }
  },
  setup(props) {
    return () => h('a', { href: props.href, class: baseLinkClass }, '上一页')
  }
})

export const PaginationNext = defineComponent({
  name: 'PaginationNext',
  props: {
    href: { type: String, default: '#' }
  },
  setup(props) {
    return () => h('a', { href: props.href, class: baseLinkClass }, '下一页')
  }
})
