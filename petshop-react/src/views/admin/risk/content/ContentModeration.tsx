import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Eye, FileText, AlertTriangle, CheckCircle, Clock, Shield } from 'lucide-react';
import { Card, CardContent, Button, Badge, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label, Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface ContentModeration {
  id: number;
  contentType: 'review' | 'comment' | 'image' | 'video';
  contentTitle: string;
  merchantName: string;
  userName: string;
  status: 'pending' | 'approved' | 'rejected' | 'flagged';
  riskLevel: 'low' | 'medium' | 'high';
  reason?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewer?: string;
}

const ContentModeration: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [contentList, setContentList] = useState<ContentModeration[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [currentContent, setCurrentContent] = useState<ContentModeration | null>(null);
  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);
  const [statistics, setStatistics] = useState({ totalContent: 0, pendingCount: 0, approvedCount: 0, flaggedCount: 0 });

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = { pending: 'secondary', approved: 'default', rejected: 'destructive', flagged: 'destructive' };
    return variants[status] || 'default';
  };

  const loadContent = async () => {
    setLoading(true);
    try {
      const mockData: ContentModeration[] = [
        { id: 1, contentType: 'review', contentTitle: 'Great service!', merchantName: 'Happy Pet Shop', userName: 'John Doe', status: 'approved', riskLevel: 'low', createdAt: new Date().toLocaleString(), reviewedAt: new Date().toLocaleString(), reviewer: 'Admin' },
        { id: 2, contentType: 'comment', contentTitle: 'Inappropriate comment', merchantName: 'Pet Care Center', userName: 'Jane Smith', status: 'flagged', riskLevel: 'high', reason: 'Contains inappropriate language', createdAt: new Date().toLocaleString() },
        { id: 3, contentType: 'image', contentTitle: 'Pet photo', merchantName: 'Pet Paradise', userName: 'Mike Johnson', status: 'pending', riskLevel: 'medium', createdAt: new Date().toLocaleString() },
      ];
      setContentList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalContent: 1256, pendingCount: 45, approvedCount: 1180, flaggedCount: 31 });
    } catch (error) {
      console.error('Error loading content:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadContentRef = useRef(loadContent)
  loadContentRef.current = loadContent

  const handleViewDetail = (content: ContentModeration) => { setCurrentContent(content); setDialogVisible(true); };
  const handleApprove = (content: ContentModeration) => { if (!confirm('Approve this content?')) return; console.log('Approving:', content.id); loadContentRef.current(); };
  const handleReject = (content: ContentModeration) => { const reason = prompt('Enter rejection reason:'); if (!reason) return; console.log('Rejecting:', content.id, reason); loadContentRef.current(); };

  useEffect(() => { loadContentRef.current(); }, []);

  return (
    <div className="content-moderation p-5">
      <div className="grid grid-cols-4 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"><FileText size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Total Content</div><div className="text-2xl font-bold">{statistics.totalContent}</div></div>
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
            <div><div className="text-sm text-muted-foreground">Approved</div><div className="text-2xl font-bold text-green-500">{statistics.approvedCount}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white shrink-0"><AlertTriangle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Flagged</div><div className="text-2xl font-bold text-red-500">{statistics.flaggedCount}</div></div>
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
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="flagged">Flagged</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={loadContent}><Search className="h-4 w-4 mr-2" />Search</Button>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setStatusFilter(''); loadContentRef.current(); }}><RefreshCw className="h-4 w-4 mr-2" />Reset</Button>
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
                  <th className="px-4 py-3 text-left font-medium">Type</th>
                  <th className="px-4 py-3 text-left font-medium">Title</th>
                  <th className="px-4 py-3 text-left font-medium">Merchant</th>
                  <th className="px-4 py-3 text-left font-medium">User</th>
                  <th className="px-4 py-3 text-left font-medium">Risk Level</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Created At</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr> :
                 contentList.length === 0 ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">No data available</td></tr> :
                 contentList.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-muted/30">
                    <td className="px-4 py-3">{item.id}</td>
                    <td className="px-4 py-3"><Badge variant="outline">{item.contentType}</Badge></td>
                    <td className="px-4 py-3">{item.contentTitle}</td>
                    <td className="px-4 py-3">{item.merchantName}</td>
                    <td className="px-4 py-3">{item.userName}</td>
                    <td className="px-4 py-3"><Badge variant={item.riskLevel === 'high' ? 'destructive' : item.riskLevel === 'medium' ? 'default' : 'secondary'}>{item.riskLevel}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={getStatusVariant(item.status)}>{item.status}</Badge></td>
                    <td className="px-4 py-3">{item.createdAt}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => handleViewDetail(item)}><Eye className="h-4 w-4" /></Button>
                        {item.status === 'pending' && (
                          <>
                            <Button size="sm" variant="ghost" onClick={() => handleApprove(item)}><CheckCircle className="h-4 w-4 text-green-500" /></Button>
                            <Button size="sm" variant="ghost" onClick={() => handleReject(item)}><AlertTriangle className="h-4 w-4 text-red-500" /></Button>
                          </>
                        )}
                      </div>
                    </td>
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
          <DialogHeader><DialogTitle>Content Details</DialogTitle></DialogHeader>
          {currentContent && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1"><Label className="text-muted-foreground">Content Type</Label><div><Badge variant="outline">{currentContent.contentType}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Title</Label><div>{currentContent.contentTitle}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Merchant</Label><div>{currentContent.merchantName}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">User</Label><div>{currentContent.userName}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Risk Level</Label><div><Badge variant={currentContent.riskLevel === 'high' ? 'destructive' : 'default'}>{currentContent.riskLevel}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Status</Label><div><Badge variant={getStatusVariant(currentContent.status)}>{currentContent.status}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Created At</Label><div>{currentContent.createdAt}</div></div>
              {currentContent.reviewer && <div className="space-y-1"><Label className="text-muted-foreground">Reviewer</Label><div>{currentContent.reviewer}</div></div>}
              {currentContent.reason && <div className="space-y-1 col-span-2"><Label className="text-muted-foreground">Reason</Label><div>{currentContent.reason}</div></div>}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ContentModeration;
