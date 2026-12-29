import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  RefreshCw,
  Eye,
  Star,
  TrendingUp,
  TrendingDown,
  Minus,
  Award,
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

interface ScoreRecord {
  id: number;
  merchantName: string;
  serviceName: string;
  score: number;
  level: 'excellent' | 'good' | 'qualified' | 'unqualified';
  trend: 'up' | 'down' | 'stable';
  scoreTime: string;
  scorerName?: string;
  dimensions?: Record<string, number>;
  comment?: string;
}

const QualityScore: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [scoreList, setScoreList] = useState<ScoreRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [trendFilter, setTrendFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [currentScore, setCurrentScore] = useState<ScoreRecord | null>(null);

  const [statistics, setStatistics] = useState({
    totalCount: 0,
    avgScore: 0,
    excellentCount: 0,
    passRate: 0,
    improvedCount: 0,
  });

  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);

  const filteredList = useMemo(() => {
    let result = scoreList;

    if (levelFilter) {
      result = result.filter((item) => item.level === levelFilter);
    }

    if (trendFilter) {
      result = result.filter((item) => item.trend === trendFilter);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.merchantName?.toLowerCase().includes(query) ||
          item.serviceName?.toLowerCase().includes(query)
      );
    }

    return result;
  }, [scoreList, levelFilter, trendFilter, searchQuery]);

  const paginatedList = useMemo(() => {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return filteredList.slice(start, end);
  }, [filteredList, page, pageSize]);

  const getLevelBadgeVariant = (level: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      excellent: 'default',
      good: 'secondary',
      qualified: 'outline',
      unqualified: 'destructive',
    };
    return variants[level] || 'outline';
  };

  const getLevelText = (level: string): string => {
    const texts: Record<string, string> = {
      excellent: 'Excellent',
      good: 'Good',
      qualified: 'Qualified',
      unqualified: 'Unqualified',
    };
    return texts[level] || level;
  };

  const getTrendIcon = (trend: string) => {
    const icons: Record<string, typeof TrendingUp> = {
      up: TrendingUp,
      down: TrendingDown,
      stable: Minus,
    };
    return icons[trend] || Minus;
  };

  const getTrendColor = (trend: string): string => {
    const colors: Record<string, string> = {
      up: 'text-green-500',
      down: 'text-red-500',
      stable: 'text-gray-500',
    };
    return colors[trend] || 'text-gray-500';
  };

  const getScoreColor = (score: number): string => {
    if (score >= 90) return 'text-green-500';
    if (score >= 70) return 'text-amber-500';
    return 'text-red-500';
  };

  const handleSearch = () => {
    setPage(1);
    setTotal(filteredList.length);
  };

  const handleReset = () => {
    setSearchQuery('');
    setLevelFilter('');
    setTrendFilter('');
    loadScoreRecordsRef.current();
  };

  const handleViewDetail = (score: ScoreRecord) => {
    setCurrentScore(score);
    setDialogVisible(true);
  };

  const loadScoreRecords = async () => {
    setLoading(true);
    try {
      const mockData: ScoreRecord[] = [
        {
          id: 1,
          merchantName: 'Happy Pet Shop',
          serviceName: 'Pet Grooming',
          score: 92,
          level: 'excellent',
          trend: 'up',
          scoreTime: new Date().toLocaleString(),
          scorerName: 'System',
          dimensions: { Service: 95, Cleanliness: 90, Attitude: 92, Efficiency: 91 },
          comment: 'Excellent service quality, highly recommended.',
        },
        {
          id: 2,
          merchantName: 'Pet Care Center',
          serviceName: 'Veterinary Checkup',
          score: 78,
          level: 'good',
          trend: 'stable',
          scoreTime: new Date().toLocaleString(),
          scorerName: 'Admin',
          dimensions: { Service: 80, Cleanliness: 75, Attitude: 78, Efficiency: 79 },
        },
        {
          id: 3,
          merchantName: 'Pet Paradise',
          serviceName: 'Pet Boarding',
          score: 55,
          level: 'unqualified',
          trend: 'down',
          scoreTime: new Date().toLocaleString(),
          scorerName: 'System',
          dimensions: { Service: 50, Cleanliness: 60, Attitude: 55, Efficiency: 55 },
          comment: 'Needs improvement in service quality.',
        },
      ];
      setScoreList(mockData);
      setTotal(mockData.length);
      loadStatistics();
    } catch (error) {
      console.error('Error loading score records:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadScoreRecordsRef = useRef(loadScoreRecords)
  loadScoreRecordsRef.current = loadScoreRecords

  const loadStatistics = async () => {
    try {
      setStatistics({
        totalCount: 256,
        avgScore: 82.5,
        excellentCount: 98,
        passRate: 89.5,
        improvedCount: 45,
      });
    } catch (error) {
      console.error('Error loading statistics:', error);
    }
  };

  useEffect(() => {
    loadScoreRecordsRef.current();
  }, []);

  return (
    <div className="quality-score p-5">
      <div className="grid grid-cols-5 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0">
              <Star size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Total Scores</div>
              <div className="text-2xl font-bold">{statistics.totalCount}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white shrink-0">
              <Award size={28} />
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
              <Star size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Excellent Count</div>
              <div className="text-2xl font-bold text-green-500">{statistics.excellentCount}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0">
              <TrendingUp size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Pass Rate</div>
              <div className="text-2xl font-bold">{statistics.passRate}%</div>
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white shrink-0">
              <TrendingUp size={28} />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Improved Count</div>
              <div className="text-2xl font-bold">{statistics.improvedCount}</div>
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
                  placeholder="Enter merchant or service name"
                  className="w-64 pl-9"
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Label>Level</Label>
              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger className="w-28">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="excellent">Excellent</SelectItem>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="qualified">Qualified</SelectItem>
                  <SelectItem value="unqualified">Unqualified</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Label>Trend</Label>
              <Select value={trendFilter} onValueChange={setTrendFilter}>
                <SelectTrigger className="w-28">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="up">Up</SelectItem>
                  <SelectItem value="down">Down</SelectItem>
                  <SelectItem value="stable">Stable</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSearch}>
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
              <Button variant="outline" onClick={handleReset}>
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
                  <th className="px-4 py-3 text-left font-medium">Score ID</th>
                  <th className="px-4 py-3 text-left font-medium">Merchant Name</th>
                  <th className="px-4 py-3 text-left font-medium">Service Name</th>
                  <th className="px-4 py-3 text-left font-medium">Score</th>
                  <th className="px-4 py-3 text-left font-medium">Level</th>
                  <th className="px-4 py-3 text-left font-medium">Trend</th>
                  <th className="px-4 py-3 text-left font-medium">Score Time</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      Loading...
                    </td>
                  </tr>
                ) : paginatedList.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      No data available
                    </td>
                  </tr>
                ) : (
                  paginatedList.map((item) => {
                    const TrendIcon = getTrendIcon(item.trend);
                    return (
                      <tr key={item.id} className="border-b hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">{item.id}</td>
                        <td className="px-4 py-3">{item.merchantName}</td>
                        <td className="px-4 py-3">{item.serviceName}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full ${item.score >= 90 ? 'bg-green-500' : item.score >= 70 ? 'bg-amber-500' : 'bg-red-500'}`}
                                style={{ width: `${item.score}%` }}
                              />
                            </div>
                            <span className={`font-bold ${getScoreColor(item.score)}`}>{item.score}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={getLevelBadgeVariant(item.level)}>{getLevelText(item.level)}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <TrendIcon size={16} className={getTrendColor(item.trend)} />
                        </td>
                        <td className="px-4 py-3">{item.scoreTime}</td>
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
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                Previous
              </Button>
              <span className="text-sm">{page}</span>
              <Button size="sm" variant="outline" disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(page + 1)}>
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Score Details</DialogTitle>
          </DialogHeader>
          {currentScore && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1">
                <Label className="text-muted-foreground">Score ID</Label>
                <div>{currentScore.id}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Merchant Name</Label>
                <div>{currentScore.merchantName}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Service Name</Label>
                <div>{currentScore.serviceName}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Score</Label>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${currentScore.score >= 90 ? 'bg-green-500' : currentScore.score >= 70 ? 'bg-amber-500' : 'bg-red-500'}`}
                      style={{ width: `${currentScore.score}%` }}
                    />
                  </div>
                  <span className={`font-bold text-lg ${getScoreColor(currentScore.score)}`}>{currentScore.score}</span>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Level</Label>
                <div>
                  <Badge variant={getLevelBadgeVariant(currentScore.level)}>{getLevelText(currentScore.level)}</Badge>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Trend</Label>
                <div className="flex items-center gap-1">
                  {React.createElement(getTrendIcon(currentScore.trend), { size: 16, className: getTrendColor(currentScore.trend) })}
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Score Time</Label>
                <div>{currentScore.scoreTime}</div>
              </div>
              <div className="space-y-1">
                <Label className="text-muted-foreground">Scorer</Label>
                <div>{currentScore.scorerName || '-'}</div>
              </div>
              {currentScore.dimensions && (
                <div className="space-y-1 col-span-2">
                  <Label className="text-muted-foreground">Dimension Scores</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(currentScore.dimensions).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span>{key}:</span>
                        <span className={getScoreColor(value)}>{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {currentScore.comment && (
                <div className="space-y-1 col-span-2">
                  <Label className="text-muted-foreground">Comment</Label>
                  <div className="whitespace-pre-wrap">{currentScore.comment}</div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default QualityScore;
