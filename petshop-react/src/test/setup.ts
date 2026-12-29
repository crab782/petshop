// Node 22+ 的 globalThis.localStorage 访问器会遮蔽 jsdom 实现，导致 Zustand store 初始化失败。
// 在 jsdom 环境下显式注入可用的 localStorage / sessionStorage。
function createMemoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (key: string) => data.get(key) ?? null,
    key: (index: number) => Array.from(data.keys())[index] ?? null,
    removeItem: (key: string) => data.delete(key),
    setItem: (key: string, value: string) => data.set(key, String(value)),
  }
}

if (typeof window !== 'undefined') {
  // jsdom 未实现 scrollIntoView，Radix Select 打开弹层时会调用
  if (typeof Element !== 'undefined' && !Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {}
  }
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver
  }
  if (typeof HTMLCanvasElement !== 'undefined') {
    HTMLCanvasElement.prototype.getContext = (() => ({
      canvas: null,
      dpr: 1,
      save() {}, restore() {}, beginPath() {}, closePath() {}, clearRect() {}, fillRect() {},
      strokeRect() {}, moveTo() {}, lineTo() {}, arc() {}, rect() {}, ellipse() {}, fill() {}, stroke() {},
      translate() {}, scale() {}, rotate() {}, setTransform() {}, clip() {},
      fillText() {}, strokeText() {}, measureText: () => ({ width: 0 }),
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
      createPattern: () => null,
      getImageData: () => ({ data: new Uint8ClampedArray(4) }),
      putImageData() {}, drawImage() {},
    })) as unknown as typeof HTMLCanvasElement.prototype.getContext
  }
  if (typeof globalThis.indexedDB === 'undefined') {
    globalThis.indexedDB = {
      open: () => {
        const req: any = { onerror: null, onsuccess: null, onupgradeneeded: null, error: null, result: null }
        queueMicrotask(() => req.onsuccess?.({ target: req }))
        return req
      },
    } as unknown as IDBFactory
  }
  Object.defineProperty(globalThis, 'localStorage', {
    value: window.localStorage ?? createMemoryStorage(),
    configurable: true,
  })
  Object.defineProperty(globalThis, 'sessionStorage', {
    value: window.sessionStorage ?? createMemoryStorage(),
    configurable: true,
  })
}
