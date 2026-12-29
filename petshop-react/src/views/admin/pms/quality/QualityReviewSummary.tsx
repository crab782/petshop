import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import {
  Search,
  RefreshCw,
  Eye,
  FileText,
  TrendingUp,
  TrendingDown,
  Calendar,
  Users,
  Star,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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

interface ReviewSummary {
  id: number;
  merchantName: string;
  period: string;
  totalReviews: number;
  avgScore: number;
  positiveRate: number;
  negativeRate: number;
  trend: 'up' | 'down' | 'stable';
  keyIssues: string[];
  improvements: string[];
  createdAt: string;
}

const QualityReviewSummary: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [summaryList, setSummaryList] = useState<ReviewSummary[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [periodFilter, setPeriodFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [currentSummary, setCurrentSummary] = useState<ReviewSummary | null>(null);

  const [statistics, setStatistics] = useState({
    totalSummaries: 0,
    avgScore: 0,
    avgPositiveRate: 0,
    improvedMerchants: 0,
  });

  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);

  const getTrendIcon = (trend: string) => (trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : TrendingUp);
  const getTrendColor = (trend: string): string => (trend === 'up' ? 'text-green-500' : trend === 'down' ? 'text-red-500' : 'text-gray-500');

  const handleViewDetail = (summary: ReviewSummary) => {
    setCurrentSummary(summary);
    setDialogVisible(true);
  };

  const loadSummaries = async () => {
    setLoading(true);
    try {
      const mockData: ReviewSummary[] = [
        {
          id: 1,
          merchantName: 'Happy Pet Shop',
          period: '2024-05',
          totalReviews: 156,
          avgScore: 4.5,
          positiveRate: 92,
          negativeRate: 8,
          trend: 'up',
          keyIssues: ['Wait time during peak hours', 'Limited parking space'],
          improvements: ['Added more staff on weekends', 'Extended business hours'],
          createdAt: new Date().toLocaleString(),
        },
        {
          id: 2,
          merchantName: 'Pet Care Center',
          period: '2024-05',
          totalReviews: 89,
          avgScore: 4.2,
          positiveRate: 85,
          negativeRate: 15,
          trend: 'stable',
          keyIssues: ['Price transparency', 'Appointment scheduling'],
          improvements: ['Updated price list display', 'New booking system'],
          createdAt: new Date().toLocaleString(),
        },
      ];
      setSummaryList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalSummaries: 48, avgScore: 4.3, avgPositiveRate: 88.5, improvedMerchants: 32 });
    } catch (error) {
      console.error('Error loading summaries:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadSummariesRef = useRef(loadSummaries)
  loadSummariesRef.current = loadSummaries

  useEffect(() => {
    loadSummariesRef.current();
  }, []);

  return (
    <div className="quality-review-summary p-5">
      <div className="grid grid-cols-4 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
              <FileText size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Total Summaries</div>
              <div className="text-2xl font-bold">{statistics.totalSummaries}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
              <Star size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Average Score</div>
              <div className="text-2xl font-bold">{statistics.avgScore}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0">
              <TrendingUp size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Avg Positive Rate</div>
              <div className="text-2xl font-bold">{statistics.avgPositiveRate}%</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
              <Users size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Improved Merchants</div>
              <div className="text-2xl font-bold">{statistics.improvedMerchants}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-5">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Label>Keyword Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter merchant name"
                  className="w-64 pl-9"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Label>Period</Label>
              <Select value={periodFilter} onValueChange={setPeriodFilter}>
                <SelectTrigger className="w-28">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="2024-05">2024-05</SelectItem>
                  <SelectItem value="2024-04">2024-04</SelectItem>
                  <SelectItem value="2024-03">2024-03</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button onClick={loadSummaries}>
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setPeriodFilter(''); loadSummariesRef.current(); }}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset
              </Button>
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
                  <th className="px-4 py-3 text-left font-medium">Merchant Name</th>
                  <th className="px-4 py-3 text-left font-medium">Period</th>
                  <th className="px-4 py-3 text-left font-medium">Total Reviews</th>
                  <th className="px-4 py-3 text-left font-medium">Avg Score</th>
                  <th className="px-4 py-3 text-left font-medium">Positive Rate</th>
                  <th className="px-4 py-3 text-left font-medium">Trend</th>
                  <th className="px-4 py-3 text-left font-medium">Created At</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">Loading...</td>
                  </tr>
                ) : summaryList.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">No data available</td>
                  </tr>
                ) : (
                  summaryList.map((item) => {
                    const TrendIcon = getTrendIcon(item.trend);
                    return (
                      <tr key={item.id} className="border-b hover:bg-muted/30">
                        <td className="px-4 py-3">{item.id}</td>
                        <td className="px-4 py-3">{item.merchantName}</td>
                        <td className="px-4 py-3">{item.period}</td>
                        <td className="px-4 py-3">{item.totalReviews}</td>
                        <td className="px-4 py-3 font-bold">{item.avgScore}</td>
                        <td className="px-4 py-3">{item.positiveRate}%</td>
                        <td className="px-4 py-3">
                          <TrendIcon size={16} className={getTrendColor(item.trend)} />
                        </td>
                        <td className="px-4 py-3">{item.createdAt}</td>
                        <td className="px-4 py-3">
                          <Button size="sm" variant="outline" onClick={() => handleViewDetail(item)}>
                            <Eye className="h-4 w-4 mr-1" />
                            Details
                          </Button>
                        </td>
                      </tr>
                    );
                  })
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
          <DialogHeader>
            <DialogTitle>Review Summary Details</DialogTitle>
          </DialogHeader>
          {currentSummary && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1">
                <Label className="text-muted-foreground">Merchant Name</Label>
                <div>{currentSummary.merchantName}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Period</Label>
                <div>{currentSummary.period}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Total Reviews</Label>
                <div>{currentSummary.totalReviews}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Average Score</Label>
                <div className="font-bold text-lg">{currentSummary.avgScore}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Positive Rate</Label>
                <div>{currentSummary.positiveRate}%</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Negative Rate</Label>
                <div>{currentSummary.negativeRate}%</div>
              </div>
              <div className="space-y-1 col-span-2">
                <Label className="text-muted-foreground">Key Issues</Label>
                <ul className="list-disc list-inside">
                  {currentSummary.keyIssues.map((issue, index) => (
                    <li key={index}>{issue}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-1 col-span-2">
                <Label className="text-muted-foreground">Improvements</Label>
                <ul className="list-disc list-inside">
                  {currentSummary.improvements.map((improvement, index) => (
                    <li key={index}>{improvement}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QualityReviewSummary;
