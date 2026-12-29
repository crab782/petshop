import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import {
  Search,
  RefreshCw,
  Eye,
  DollarSign,
  TrendingUp,
  TrendingDown,
  BarChart3,
} from 'lucide-react';
import {
  Card,
  CardContent,
  Button,
  Badge,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface PriceGuide {
  id: number;
  serviceName: string;
  category: string;
  referencePrice: number;
  minPrice: number;
  maxPrice: number;
  avgMarketPrice: number;
  priceTrend: 'up' | 'down' | 'stable';
  lastUpdated: string;
  description?: string;
}

const ServicePriceGuide: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [priceList, setPriceList] = useState<PriceGuide[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [currentPrice, setCurrentPrice] = useState<PriceGuide | null>(null);

  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);

  const [statistics, setStatistics] = useState({
    totalServices: 0,
    avgPrice: 0,
    upTrendCount: 0,
    downTrendCount: 0,
  });

  const formatCurrency = (value: number): string => `¥${value.toFixed(2)}`;

  const handleViewDetail = (price: PriceGuide) => {
    setCurrentPrice(price);
    setDialogVisible(true);
  };

  const loadPrices = async () => {
    setLoading(true);
    try {
      const mockData: PriceGuide[] = [
        { id: 1, serviceName: 'Basic Pet Grooming', category: 'grooming', referencePrice: 150, minPrice: 100, maxPrice: 200, avgMarketPrice: 155, priceTrend: 'up', lastUpdated: new Date().toLocaleString(), description: 'Basic grooming including bath, haircut, and nail trimming' },
        { id: 2, serviceName: 'Premium Pet Grooming', category: 'grooming', referencePrice: 300, minPrice: 250, maxPrice: 400, avgMarketPrice: 310, priceTrend: 'stable', lastUpdated: new Date().toLocaleString() },
        { id: 3, serviceName: 'Veterinary Consultation', category: 'veterinary', referencePrice: 80, minPrice: 50, maxPrice: 150, avgMarketPrice: 85, priceTrend: 'down', lastUpdated: new Date().toLocaleString() },
        { id: 4, serviceName: 'Pet Boarding (Daily)', category: 'boarding', referencePrice: 100, minPrice: 80, maxPrice: 150, avgMarketPrice: 105, priceTrend: 'up', lastUpdated: new Date().toLocaleString() },
      ];
      setPriceList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalServices: 156, avgPrice: 185.5, upTrendCount: 45, downTrendCount: 23 });
    } catch (error) {
      console.error('Error loading prices:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadPricesRef = useRef(loadPrices)
  loadPricesRef.current = loadPrices

  useEffect(() => {
    loadPricesRef.current();
  }, []);

  return (
    <div className="service-price-guide p-5">
      <div className="grid grid-cols-4 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
              <DollarSign size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Total Services</div>
              <div className="text-2xl font-bold">{statistics.totalServices}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
              <BarChart3 size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Average Price</div>
              <div className="text-2xl font-bold">{formatCurrency(statistics.avgPrice)}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
              <TrendingUp size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Price Up</div>
              <div className="text-2xl font-bold text-green-500">{statistics.upTrendCount}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0">
              <TrendingDown size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Price Down</div>
              <div className="text-2xl font-bold text-red-500">{statistics.downTrendCount}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-5">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Label>Keyword Search</Label>
              <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Enter service name" className="w-48" />
            </div>
            <div className="flex items-center gap-2">
              <Label>Category</Label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-28"><SelectValue placeholder="All" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="grooming">Grooming</SelectItem>
                  <SelectItem value="veterinary">Veterinary</SelectItem>
                  <SelectItem value="boarding">Boarding</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={loadPrices}><Search className="h-4 w-4 mr-2" />Search</Button>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setCategoryFilter(''); loadPricesRef.current(); }}><RefreshCw className="h-4 w-4 mr-2" />Reset</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">ID</th>
                  <th className="px-4 py-3 text-left font-medium">Service Name</th>
                  <th className="px-4 py-3 text-left font-medium">Category</th>
                  <th className="px-4 py-3 text-left font-medium">Reference Price</th>
                  <th className="px-4 py-3 text-left font-medium">Price Range</th>
                  <th className="px-4 py-3 text-left font-medium">Market Avg</th>
                  <th className="px-4 py-3 text-left font-medium">Trend</th>
                  <th className="px-4 py-3 text-left font-medium">Last Updated</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>
                ) : priceList.length === 0 ? (
                  <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">No data available</td></tr>
                ) : (
                  priceList.map((item) => (
                    <tr key={item.id} className="border-b hover:bg-muted/30">
                      <td className="px-4 py-3">{item.id}</td>
                      <td className="px-4 py-3 font-medium">{item.serviceName}</td>
                      <td className="px-4 py-3"><Badge variant="outline">{item.category}</Badge></td>
                      <td className="px-4 py-3 font-bold text-green-600">{formatCurrency(item.referencePrice)}</td>
                      <td className="px-4 py-3">{formatCurrency(item.minPrice)} - {formatCurrency(item.maxPrice)}</td>
                      <td className="px-4 py-3">{formatCurrency(item.avgMarketPrice)}</td>
                      <td className="px-4 py-3">
                        {item.priceTrend === 'up' ? <TrendingUp size={16} className="text-green-500" /> : 
                         item.priceTrend === 'down' ? <TrendingDown size={16} className="text-red-500" /> : 
                         <span className="text-gray-500">—</span>}
                      </td>
                      <td className="px-4 py-3">{item.lastUpdated}</td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="ghost" onClick={() => handleViewDetail(item)}><Eye className="h-4 w-4" /></Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between px-4 py-3 border-t">
            <div className="text-sm text-muted-foreground">Total {total} records</div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <span className="text-sm">{page}</span>
              <Button size="sm" variant="outline" disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Price Guide Details</DialogTitle></DialogHeader>
          {currentPrice && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1"><Label className="text-muted-foreground">Service Name</Label><div>{currentPrice.serviceName}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Category</Label><div><Badge variant="outline">{currentPrice.category}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Reference Price</Label><div className="font-bold text-lg text-green-600">{formatCurrency(currentPrice.referencePrice)}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Price Range</Label><div>{formatCurrency(currentPrice.minPrice)} - {formatCurrency(currentPrice.maxPrice)}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Market Average</Label><div>{formatCurrency(currentPrice.avgMarketPrice)}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Price Trend</Label>
                <div>{currentPrice.priceTrend === 'up' ? <TrendingUp size={16} className="text-green-500 inline mr-1" /> : 
                       currentPrice.priceTrend === 'down' ? <TrendingDown size={16} className="text-red-500 inline mr-1" /> : 'Stable'}</div>
              </div>
              <div className="space-y-1"><Label className="text-muted-foreground">Last Updated</Label><div>{currentPrice.lastUpdated}</div></div>
              {currentPrice.description && <div className="space-y-1 col-span-2"><Label className="text-muted-foreground">Description</Label><div>{currentPrice.description}</div></div>}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ServicePriceGuide;
