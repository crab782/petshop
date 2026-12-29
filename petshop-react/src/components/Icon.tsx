import * as React from 'react'
import {
  AlertTriangle,
  VideoOff,
  MapPin,
  CheckCircle,
  Search,
  LogOut,
  Lock,
  KeyRound,
  Bell,
  Timer,
  type LucideIcon,
} from 'lucide-react'

const icons: Record<string, LucideIcon> = {
  'alert-triangle': AlertTriangle,
  'video-off': VideoOff,
  'map-pin': MapPin,
  'check-circle': CheckCircle,
  search: Search,
  'log-out': LogOut,
  lock: Lock,
  key: KeyRound,
  bell: Bell,
  timer: Timer,
}

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  name: string
}

/** 对应 Vue Icon.vue：动态组件映射，未知名称回退 AlertTriangle */
export function Icon({ name, ...props }: IconProps) {
  const Component = icons[name] || AlertTriangle
  return <Component {...props} />
}
