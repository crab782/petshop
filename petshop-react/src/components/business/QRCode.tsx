import * as React from 'react'
import QRCodeLib from 'qrcode'

export interface QRCodeProps {
  value: string
  size?: number
  level?: 'L' | 'M' | 'Q' | 'H'
  options?: { margin?: number; color?: { dark?: string; light?: string } }
  className?: string
  style?: React.CSSProperties
}

/** 对应 Vue qrcode.vue：value/size/level/options → canvas dataURL */
export const QRCode = ({ value, size = 260, level = 'H', options, className, style }: QRCodeProps) => {
  const [dataUrl, setDataUrl] = React.useState('')

  React.useEffect(() => {
    let active = true
    if (!value) {
      setDataUrl('')
      return
    }
    QRCodeLib.toDataURL(value, {
      width: size,
      errorCorrectionLevel: level,
      margin: options?.margin ?? 1,
      color: options?.color,
    })
      .then((url) => {
        if (active) setDataUrl(url)
      })
      .catch((error) => console.error('生成二维码失败:', error))
    return () => {
      active = false
    }
  }, [value, size, level, options])

  if (!dataUrl) return null
  return <img src={dataUrl} alt="二维码" width={size} height={size} className={className} style={style} />
}

export default QRCode
