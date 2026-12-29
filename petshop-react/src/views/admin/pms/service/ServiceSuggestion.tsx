import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Eye, Lightbulb, CheckCircle, Clock, MessageSquare } from 'lucide-react';
import { Card, CardContent, Button, Badge, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label, Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface Suggestion {
  id: number;
  serviceName: string;
  merchantName: string;
  suggestionType: 'improvement' | 'complaint' | 'feature' | 'other';
  content: string;
  status: 'pending' | 'reviewed' | 'adopted' | 'rejected';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  reviewer?: string;
  reviewNote?: string;
}

const ServiceSuggestion: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [suggestionList, setSuggestionList] = useState<Suggestion[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [currentSuggestion, setCurrentSuggestion] = useState<Suggestion | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);
  const [statistics, setStatistics] = useState({ totalSuggestions: 0, pendingCount: 0, adoptedCount: 0, highPriorityCount: 0 });

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = { pending: 'secondary', reviewed: 'default', adopted: 'default', rejected: 'destructive' };
    return variants[status] || 'default';
  };

  const loadSuggestions = async () => {
    setLoading(true);
    try {
      const mockData: Suggestion[] = [
        { id: 1, serviceName: 'Pet Grooming', merchantName: 'Happy Pet Shop', suggestionType: 'improvement', content: 'Add weekend appointment slots', status: 'pending', priority: 'high', createdAt: new Date().toLocaleString() },
        { id: 2, serviceName: 'Veterinary Checkup', merchantName: 'Pet Care Center', suggestionType: 'feature', content: 'Add online consultation feature', status: 'reviewed', priority: 'medium', createdAt: new Date().toLocaleString(), reviewer: 'Admin', reviewNote: 'Under consideration' },
        { id: 3, serviceName: 'Pet Boarding', merchantName: 'Pet Paradise', suggestionType: 'complaint', content: 'Need better communication about pet status', status: 'adopted', priority: 'high', createdAt: new Date().toLocaleString(), reviewer: 'Admin', reviewNote: 'Implemented daily photo updates' },
      ];
      setSuggestionList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalSuggestions: 89, pendingCount: 25, adoptedCount: 42, highPriorityCount: 15 });
    } catch (error) {
      console.error('Error loading suggestions:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadSuggestionsRef = useRef(loadSuggestions)
  loadSuggestionsRef.current = loadSuggestions

  const handleViewDetail = (suggestion: Suggestion) => { setCurrentSuggestion(suggestion); setReviewNote(''); setDialogVisible(true); };
  const handleReview = (status: 'reviewed' | 'adopted' | 'rejected') => {
    if (!currentSuggestion) return;
    console.log('Reviewing:', currentSuggestion.id, status, reviewNote);
    setDialogVisible(false);
    loadSuggestionsRef.current();
  };

  useEffect(() => { loadSuggestionsRef.current(); }, []);

  return (
    <div className="service-suggestion p-5">
      <div className="grid grid-cols-4 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"><Lightbulb size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Total Suggestions</div><div className="text-2xl font-bold">{statistics.totalSuggestions}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0"><Clock size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Pending</div><div className="text-2xl font-bold text-amber-500">{statistics.pendingCount}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"><CheckCircle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Adopted</div><div className="text-2xl font-bold text-green-500">{statistics.adoptedCount}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0"><MessageSquare size={28} /></div>
            <div><div className="text-sm text-muted-foreground">High Priority</div><div className="text-2xl font-bold text-red-500">{statistics.highPriorityCount}</div></div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-5">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2"><Label>Keyword Search</Label><Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Enter keyword" className="w-48" /></div>
            <div className="flex items-center gap-2"><Label>Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-28"><SelectValue placeholder="All" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="reviewed">Reviewed</SelectItem>
                  <SelectItem value="adopted">Adopted</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={loadSuggestions}><Search className="h-4 w-4 mr-2" />Search</Button>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setStatusFilter(''); loadSuggestionsRef.current(); }}><RefreshCw className="h-4 w-4 mr-2" />Reset</Button>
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
                  <th className="px-4 py-3 text-left font-medium">Service</th>
                  <th className="px-4 py-3 text-left font-medium">Merchant</th>
                  <th className="px-4 py-3 text-left font-medium">Type</th>
                  <th className="px-4 py-3 text-left font-medium">Content</th>
                  <th className="px-4 py-3 text-left font-medium">Priority</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Created At</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr> :
                 suggestionList.length === 0 ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">No data available</td></tr> :
                 suggestionList.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-muted/30">
                    <td className="px-4 py-3">{item.id}</td>
                    <td className="px-4 py-3">{item.serviceName}</td>
                    <td className="px-4 py-3">{item.merchantName}</td>
                    <td className="px-4 py-3"><Badge variant="outline">{item.suggestionType}</Badge></td>
                    <td className="px-4 py-3 max-w-xs truncate">{item.content}</td>
                    <td className="px-4 py-3"><Badge variant={item.priority === 'high' ? 'destructive' : item.priority === 'medium' ? 'default' : 'secondary'}>{item.priority}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={getStatusVariant(item.status)}>{item.status}</Badge></td>
                    <td className="px-4 py-3">{item.createdAt}</td>
                    <td className="px-4 py-3"><Button size="sm" variant="ghost" onClick={() => handleViewDetail(item)}><Eye className="h-4 w-4" /></Button></td>
                  </tr>
                ))}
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
          <DialogHeader><DialogTitle>Suggestion Details</DialogTitle></DialogHeader>
          {currentSuggestion && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1"><Label className="text-muted-foreground">Service</Label><div>{currentSuggestion.serviceName}</div></div>
                <div className="space-y-1"><Label className="text-muted-foreground">Merchant</Label><div>{currentSuggestion.merchantName}</div></div>
                <div className="space-y-1"><Label className="text-muted-foreground">Type</Label><div><Badge variant="outline">{currentSuggestion.suggestionType}</Badge></div></div>
                <div className="space-y-1"><Label className="text-muted-foreground">Priority</Label><div><Badge variant={currentSuggestion.priority === 'high' ? 'destructive' : 'default'}>{currentSuggestion.priority}</Badge></div></div>
                <div className="space-y-1"><Label className="text-muted-foreground">Status</Label><div><Badge variant={getStatusVariant(currentSuggestion.status)}>{currentSuggestion.status}</Badge></div></div>
                <div className="space-y-1"><Label className="text-muted-foreground">Created At</Label><div>{currentSuggestion.createdAt}</div></div>
              </div>
              <div className="space-y-1"><Label className="text-muted-foreground">Content</Label><div className="whitespace-pre-wrap">{currentSuggestion.content}</div></div>
              {currentSuggestion.reviewNote && <div className="space-y-1"><Label className="text-muted-foreground">Review Note</Label><div>{currentSuggestion.reviewNote}</div></div>}
              {currentSuggestion.status === 'pending' && (
                <>
                  <div className="space-y-2"><Label>Review Note</Label><textarea value={reviewNote} onChange={(e) => setReviewNote(e.target.value)} className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Enter review note" /></div>
                  <div className="flex gap-2">
                    <Button onClick={() => handleReview('adopted')}>Adopt</Button>
                    <Button variant="outline" onClick={() => handleReview('reviewed')}>Mark Reviewed</Button>
                    <Button variant="destructive" onClick={() => handleReview('rejected')}>Reject</Button>
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ServiceSuggestion;
