import * as React from "react"
import { Progress as AntProgress } from 'antd'

export interface ProgressProps {
  value?: number
  className?: string
  style?: React.CSSProperties
}

const Progress: React.FC<ProgressProps> = ({ value, className, style }) => {
  return (
    <AntProgress 
      percent={value} 
      className={className}
      style={style}
      showInfo={false}
      strokeColor="#1890ff"
    />
  )
}

export { Progress }
