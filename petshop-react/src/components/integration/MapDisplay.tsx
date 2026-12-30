import * as React from 'react'
import { toast } from 'sonner'
import { ZoomIn, ZoomOut, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { searchPlaces, type PlaceResult } from '@/api/map'

export interface MapMarker {
  id: string
  name: string
  lng: number
  lat: number
  icon?: string
  data?: any
}

export interface MapDisplayHandle {
  mapInstance: any
  addMarkers: () => void
  clearMarkers: () => void
  zoomIn: () => void
  zoomOut: () => void
  resetCenter: () => void
}

export interface MapDisplayProps {
  center?: { lng: number; lat: number }
  zoom?: number
  mapHeight?: string
  showControls?: boolean
  showSearch?: boolean
  showInfo?: boolean
  markers?: MapMarker[]
  provider?: 'amap' | 'baidu'
  onMapClick?: (point: { lng: number; lat: number }) => void
  onMarkerClick?: (marker: MapMarker) => void
  onPlaceSelect?: (place: PlaceResult) => void
  onProviderChange?: (provider: 'amap' | 'baidu') => void
}

type MapProvider = 'amap' | 'baidu'

const providers: Array<{ label: string; value: MapProvider }> = [
  { label: '高德地图', value: 'amap' },
  { label: '百度地图', value: 'baidu' },
]

const scriptPromises = new Map<string, Promise<void>>()

function loadScript(src: string): Promise<void> {
  const cached = scriptPromises.get(src)
  if (cached) return cached
  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.onload = () => resolve()
    script.onerror = reject
    document.head.appendChild(script)
  })
  scriptPromises.set(src, promise)
  return promise
}

const formatDistance = (distance: number): string =>
  distance < 1000 ? `${distance.toFixed(0)}米` : `${(distance / 1000).toFixed(1)}公里`

/** 对应 Vue MapDisplay.vue：高德/百度动态脚本加载、markers 图层、地点搜索与导航 */
export const MapDisplay = React.forwardRef<MapDisplayHandle, MapDisplayProps>(
  (
    {
      center = { lng: 116.397428, lat: 39.90923 },
      zoom = 13,
      mapHeight = '400px',
      showControls = true,
      showSearch = false,
      showInfo = true,
      markers = [],
      provider = 'amap',
      onMapClick,
      onMarkerClick,
      onPlaceSelect,
      onProviderChange,
    },
    ref
  ) => {
    const containerRef = React.useRef<HTMLDivElement>(null)
    const mapInstanceRef = React.useRef<any>(null)
    const markersLayerRef = React.useRef<any>(null)
    const mapClickCleanupRef = React.useRef<(() => void) | null>(null)
    const markerCleanupsRef = React.useRef<Array<() => void>>([])
    const [currentProvider, setCurrentProvider] = React.useState<MapProvider>(provider)
    const [searchKeyword, setSearchKeyword] = React.useState('')
    const [searchResults, setSearchResults] = React.useState<PlaceResult[]>([])
    const [selectedPlace, setSelectedPlace] = React.useState<PlaceResult | null>(null)

    const propsRef = React.useRef({ center, zoom, markers, onMapClick, onMarkerClick })
    propsRef.current = { center, zoom, markers, onMapClick, onMarkerClick }

    const clearMarkers = React.useCallback(() => {
      markerCleanupsRef.current.forEach((cleanup) => cleanup())
      markerCleanupsRef.current = []
      const map = mapInstanceRef.current
      const layer = markersLayerRef.current
      if (!map || !layer) return
      if (currentProvider === 'amap') {
        map.remove(layer)
      } else {
        layer.forEach((marker: any) => map.removeOverlay(marker))
      }
      markersLayerRef.current = null
    }, [currentProvider])

    const addMarkers = React.useCallback(() => {
      const map = mapInstanceRef.current
      const currentMarkers = propsRef.current.markers
      if (!map || !currentMarkers.length) return
      clearMarkers()

      if (currentProvider === 'amap') {
        const AMap = (window as any).AMap
        const layer = new AMap.OverlayGroup()
        currentMarkers.forEach((marker) => {
          const instance = new AMap.Marker({
            position: [marker.lng, marker.lat],
            title: marker.name,
            icon: marker.icon,
          })
          const handleClick = () => propsRef.current.onMarkerClick?.(marker)
          instance.on('click', handleClick)
          markerCleanupsRef.current.push(() => instance.off('click', handleClick))
          layer.addOverlay(instance)
        })
        markersLayerRef.current = layer
        map.add(layer)
      } else {
        const BMap = (window as any).BMap
        const layer: any[] = []
        currentMarkers.forEach((marker) => {
          const point = new BMap.Point(marker.lng, marker.lat)
          const instance = new BMap.Marker(point)
          if (marker.icon) instance.setIcon(new BMap.Icon(marker.icon, new BMap.Size(32, 32)))
          const handleClick = () => propsRef.current.onMarkerClick?.(marker)
          instance.addEventListener('click', handleClick)
          markerCleanupsRef.current.push(() => instance.removeEventListener('click', handleClick))
          map.addOverlay(instance)
          layer.push(instance)
        })
        markersLayerRef.current = layer
      }
    }, [clearMarkers, currentProvider])

    const zoomIn = React.useCallback(() => {
      const map = mapInstanceRef.current
      if (!map) return
      if (currentProvider === 'amap') map.zoomIn()
      else map.zoomIn()
    }, [currentProvider])

    const zoomOut = React.useCallback(() => {
      mapInstanceRef.current?.zoomOut()
    }, [])

    const resetCenter = React.useCallback(() => {
      const map = mapInstanceRef.current
      if (!map) return
      const { center: currentCenter, zoom: currentZoom } = propsRef.current
      if (currentProvider === 'amap') {
        map.setCenter([currentCenter.lng, currentCenter.lat])
        map.setZoom(currentZoom)
      } else {
        const BMap = (window as any).BMap
        map.centerAndZoom(new BMap.Point(currentCenter.lng, currentCenter.lat), currentZoom)
      }
    }, [currentProvider])

    React.useImperativeHandle(
      ref,
      () => ({
        get mapInstance() {
          return mapInstanceRef.current
        },
        addMarkers,
        clearMarkers,
        zoomIn,
        zoomOut,
        resetCenter,
      }),
      [addMarkers, clearMarkers, zoomIn, zoomOut, resetCenter]
    )

    React.useEffect(() => {
      let cancelled = false
      const initMap = async () => {
        try {
          const { center: currentCenter, zoom: currentZoom } = propsRef.current
          if (currentProvider === 'amap') {
            if (!(window as any).AMap) {
              await loadScript(`https://webapi.amap.com/maps?v=2.0&key=${import.meta.env.VITE_AMAP_KEY || ''}`)
            }
            if (cancelled || !containerRef.current) return
            const AMap = (window as any).AMap
            const map = new AMap.Map(containerRef.current, {
              zoom: currentZoom,
              center: [currentCenter.lng, currentCenter.lat],
            })
            const handleClick = (e: any) => {
              propsRef.current.onMapClick?.({ lng: e.lnglat.lng, lat: e.lnglat.lat })
            }
            map.on('click', handleClick)
            mapClickCleanupRef.current = () => map.off('click', handleClick)
            mapInstanceRef.current = map
          } else {
            if (!(window as any).BMap) {
              await loadScript(`https://api.map.baidu.com/api?v=3.0&ak=${import.meta.env.VITE_BAIDU_AK || ''}`)
            }
            if (cancelled || !containerRef.current) return
            const BMap = (window as any).BMap
            const map = new BMap.Map(containerRef.current)
            map.centerAndZoom(new BMap.Point(currentCenter.lng, currentCenter.lat), currentZoom)
            map.enableScrollWheelZoom()
            const handleClick = (e: any) => {
              propsRef.current.onMapClick?.({ lng: e.point.lng, lat: e.point.lat })
            }
            map.addEventListener('click', handleClick)
            mapClickCleanupRef.current = () => map.removeEventListener('click', handleClick)
            mapInstanceRef.current = map
          }
          addMarkers()
        } catch (error) {
          console.error('地图初始化失败:', error)
          toast.error('地图加载失败')
        }
      }
      void initMap()
      return () => {
        cancelled = true
        clearMarkers()
        mapClickCleanupRef.current?.()
        mapClickCleanupRef.current = null
        const map = mapInstanceRef.current
        if (map) {
          if (currentProvider === 'amap') map.destroy()
          mapInstanceRef.current = null
        }
      }
    }, [currentProvider, addMarkers, clearMarkers])

    const [prevProvider, setPrevProvider] = React.useState(provider)
    if (provider !== prevProvider) {
      setPrevProvider(provider)
      setCurrentProvider(provider)
    }

    React.useEffect(() => {
      addMarkers()
    }, [markers, addMarkers])

    React.useEffect(() => {
      resetCenter()
    }, [center, zoom, resetCenter])

    const handleProviderChange = (next: MapProvider) => {
      setCurrentProvider(next)
      onProviderChange?.(next)
    }

    const handleSearch = async () => {
      if (!searchKeyword.trim()) return
      try {
        const results = await searchPlaces({
          keywords: searchKeyword,
          longitude: center.lng,
          latitude: center.lat,
          radius: 5000,
        })
        setSearchResults(results)
      } catch (error) {
        console.error('搜索失败:', error)
        toast.error('搜索失败')
      }
    }

    const selectSearchResult = (result: PlaceResult) => {
      setSelectedPlace(result)
      setSearchResults([])
      const map = mapInstanceRef.current
      if (map) {
        if (currentProvider === 'amap') {
          map.setCenter([result.longitude, result.latitude])
          map.setZoom(16)
        } else {
          const BMap = (window as any).BMap
          map.centerAndZoom(new BMap.Point(result.longitude, result.latitude), 16)
        }
      }
      onPlaceSelect?.(result)
    }

    const getNavigationUrl = (destLng: number, destLat: number): string => {
      if (currentProvider === 'amap') {
        return `https://uri.amap.com/marker?position=${destLng},${destLat}&name=${selectedPlace?.name || '目的地'}`
      }
      return `http://api.map.baidu.com/marker?location=${destLat},${destLng}&title=${selectedPlace?.name || '目的地'}&output=html`
    }

    const navigateTo = (place: PlaceResult) => {
      window.open(getNavigationUrl(place.longitude, place.latitude), '_blank')
    }

    return (
      <div className="relative w-full">
        <div ref={containerRef} className="w-full rounded-lg overflow-hidden" style={{ height: mapHeight }} />

        {showControls && (
          <div className="absolute top-2.5 right-2.5 z-10 bg-white p-2 rounded shadow-lg">
            <div className="flex border rounded overflow-hidden">
              {providers.map((item) => (
                <Button
                  key={item.value}
                  variant={currentProvider === item.value ? 'default' : 'ghost'}
                  size="sm"
                  className="rounded-none"
                  onClick={() => handleProviderChange(item.value)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
            <div className="flex border rounded overflow-hidden mt-2">
              <Button size="sm" variant="ghost" className="rounded-none" aria-label="放大地图" onClick={zoomIn}>
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="ghost" className="rounded-none border-l" aria-label="缩小地图" onClick={zoomOut}>
                <ZoomOut className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="ghost" className="rounded-none border-l" onClick={resetCenter}>
                重置
              </Button>
            </div>
          </div>
        )}

        {showSearch && (
          <div className="absolute top-2.5 left-2.5 z-10 w-72 bg-white p-2 rounded shadow-lg">
            <div className="flex gap-2">
              <Input
                value={searchKeyword}
                onChange={(event) => setSearchKeyword(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter') void handleSearch() }}
                placeholder="搜索地点"
              />
              <Button size="sm" aria-label="搜索地点" onClick={() => void handleSearch()}>
                <Search className="h-4 w-4" />
              </Button>
            </div>
            {searchResults.length > 0 && (
              <div className="mt-2 max-h-72 overflow-y-auto">
                {searchResults.map((result) => (
                  <div
                    key={result.id}
                    className="p-2 cursor-pointer border-b last:border-b-0 hover:bg-muted transition-colors"
                    onClick={() => selectSearchResult(result)}
                  >
                    <div className="font-medium">{result.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">{result.address}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {showInfo && selectedPlace && (
          <div className="absolute bottom-2.5 left-2.5 z-10 w-72 bg-white p-3 rounded shadow-lg">
            <div className="flex justify-between items-center mb-2">
              <h4 className="font-medium">{selectedPlace.name}</h4>
              <Button size="sm" variant="ghost" aria-label="关闭地点信息" onClick={() => setSelectedPlace(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="text-sm text-muted-foreground">
              <p className="mb-1"><strong>地址：</strong>{selectedPlace.address}</p>
              {selectedPlace.distance ? (
                <p className="mb-1"><strong>距离：</strong>{formatDistance(selectedPlace.distance)}</p>
              ) : null}
              {selectedPlace.tel ? <p><strong>电话：</strong>{selectedPlace.tel}</p> : null}
            </div>
            <div className="mt-3">
              <Button size="sm" onClick={() => navigateTo(selectedPlace)}>导航</Button>
            </div>
          </div>
        )}
      </div>
    )
  }
)
MapDisplay.displayName = 'MapDisplay'
