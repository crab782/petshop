/**
 * 统一下载与导出工具，对应 Vue 各业务页面重复的 Blob / CSV 下载逻辑。
 */
export interface DownloadOptions {
  filename: string
  mimeType?: string
  /** 为 CSV 添加 UTF-8 BOM，避免 Excel 中文乱码 */
  bom?: boolean
}

/** 触发浏览器下载 Blob，并在下一帧回收 objectURL */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  triggerDownload(url, filename)
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

/** 将文本/CSV/JSON 内容下载为文件 */
export function downloadText(content: string, options: DownloadOptions): void {
  const { filename, mimeType = 'text/plain;charset=utf-8', bom = false } = options
  const blob = new Blob([bom ? `\uFEFF${content}` : content], { type: mimeType })
  downloadBlob(blob, filename)
}

/** 将二维数组导出为 CSV（自动转义逗号、引号与换行） */
export function downloadCsv(rows: Array<Array<string | number | null | undefined>>, options: DownloadOptions): void {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => {
          const value = cell === null || cell === undefined ? '' : String(cell)
          return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
        })
        .join(',')
    )
    .join('\r\n')
  downloadText(csv, { mimeType: 'text/csv;charset=utf-8;', bom: true, ...options })
}

/** 通过隐藏 <a> 触发下载，兼容 Blob URL 与服务端文件地址 */
export function triggerDownload(url: string, filename: string): void {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/** 直接下载服务端返回的文件流 */
export function downloadResponse(response: Blob | { data: Blob }, filename: string, mimeType?: string): void {
  const blob = response instanceof Blob ? response : response.data
  const finalBlob = mimeType && blob.type !== mimeType ? new Blob([blob], { type: mimeType }) : blob
  downloadBlob(finalBlob, filename)
}
