import * as React from 'react'
import { cn } from '@/lib/utils'

const baseLinkClass =
  'inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground'

function Pagination({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return (
    <nav
      role="navigation"
      aria-label="分页"
      className={cn('mx-auto flex w-full justify-center', className)}
      {...props}
    />
  )
}

function PaginationContent({ className, ...props }: React.HTMLAttributes<HTMLUListElement>) {
  return <ul className={cn('flex flex-row items-center gap-1', className)} {...props} />
}

function PaginationItem(props: React.HTMLAttributes<HTMLLIElement>) {
  return <li {...props} />
}

export interface PaginationLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href?: string
}

function PaginationLink({ className, href = '#', ...props }: PaginationLinkProps) {
  return <a href={href} className={cn(baseLinkClass, className)} {...props} />
}

function PaginationPrevious({ className, ...props }: PaginationLinkProps) {
  return <PaginationLink className={className} {...props}>上一页</PaginationLink>
}

function PaginationNext({ className, ...props }: PaginationLinkProps) {
  return <PaginationLink className={className} {...props}>下一页</PaginationLink>
}

export {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
}
