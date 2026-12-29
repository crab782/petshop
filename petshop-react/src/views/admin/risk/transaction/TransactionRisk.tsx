import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Eye, DollarSign, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { Card, CardContent, Button, Badge, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label, Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface TransactionRisk {
  id: number;
  transactionNo: string;
  merchantName: string;
  userName: string;
  amount: number;
  paymentMethod: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'approved' | 'rejected' | 'reviewing';
  riskReason?: string;
  createdAt: string;
}

const TransactionRisk: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [transactionList, setTransactionList] = useState<TransactionRisk[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [currentTransaction, setCurrentTransaction] = useState<TransactionRisk | null>(null);
  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);
  const [statistics, setStatistics] = useState({ totalTransactions: 0, pendingCount: 0, approvedCount: 0, rejectedCount: 0 });

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = { pending: 'secondary', approved: 'default', rejected: 'destructive', reviewing: 'default' };
    return variants[status] || 'default';
  };

  const formatCurrency = (value: number): string => `¥${value.toFixed(2)}`;

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const mockData: TransactionRisk[] = [
        { id: 1, transactionNo: 'TXN-2024-001', merchantName: 'Happy Pet Shop', userName: 'John Doe', amount: 15000, paymentMethod: 'Credit Card', riskLevel: 'high', status: 'reviewing', riskReason: 'Large amount transaction', createdAt: new Date().toLocaleString() },
        { id: 2, transactionNo: 'TXN-2024-002', merchantName: 'Pet Care Center', userName: 'Jane Smith', amount: 500, paymentMethod: 'WeChat Pay', riskLevel: 'low', status: 'approved', createdAt: new Date().toLocaleString() },
        { id: 3, transactionNo: 'TXN-2024-003', merchantName: 'Pet Paradise', userName: 'Mike Johnson', amount: 50000, paymentMethod: 'Bank Transfer', riskLevel: 'critical', status: 'pending', riskReason: 'Unusual transaction pattern', createdAt: new Date().toLocaleString() },
      ];
      setTransactionList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalTransactions: 2560, pendingCount: 45, approvedCount: 2450, rejectedCount: 65 });
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadTransactionsRef = useRef(loadTransactions)
  loadTransactionsRef.current = loadTransactions

  const handleViewDetail = (transaction: TransactionRisk) => { setCurrentTransaction(transaction); setDialogVisible(true); };

  useEffect(() => { loadTransactionsRef.current(); }, []);

  return (
    <div className="transaction-risk p-5">
      <div className="grid grid-cols-4 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"><DollarSign size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Total Transactions</div><div className="text-2xl font-bold">{statistics.totalTransactions}</div></div>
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
            <div><div className="text-sm text-muted-foreground">Rejected</div><div className="text-2xl font-bold text-red-500">{statistics.rejectedCount}</div></div>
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
                  <SelectItem value="reviewing">Reviewing</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={loadTransactions}><Search className="h-4 w-4 mr-2" />Search</Button>
              <Button variant="outline" onClick={() => { setSearchQuery(''); setStatusFilter(''); loadTransactionsRef.current(); }}><RefreshCw className="h-4 w-4 mr-2" />Reset</Button>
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
                  <th className="px-4 py-3 text-left font-medium">Transaction No</th>
                  <th className="px-4 py-3 text-left font-medium">Merchant</th>
                  <th className="px-4 py-3 text-left font-medium">User</th>
                  <th className="px-4 py-3 text-left font-medium">Amount</th>
                  <th className="px-4 py-3 text-left font-medium">Payment Method</th>
                  <th className="px-4 py-3 text-left font-medium">Risk Level</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr> :
                 transactionList.length === 0 ? <tr><td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">No data available</td></tr> :
                 transactionList.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-muted/30">
                    <td className="px-4 py-3">{item.id}</td>
                    <td className="px-4 py-3">{item.transactionNo}</td>
                    <td className="px-4 py-3">{item.merchantName}</td>
                    <td className="px-4 py-3">{item.userName}</td>
                    <td className="px-4 py-3 font-bold text-green-600">{formatCurrency(item.amount)}</td>
                    <td className="px-4 py-3">{item.paymentMethod}</td>
                    <td className="px-4 py-3"><Badge variant={item.riskLevel === 'critical' ? 'destructive' : item.riskLevel === 'high' ? 'default' : 'secondary'}>{item.riskLevel}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={getStatusVariant(item.status)}>{item.status}</Badge></td>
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
          <DialogHeader><DialogTitle>Transaction Details</DialogTitle></DialogHeader>
          {currentTransaction && (
            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="space-y-1"><Label className="text-muted-foreground">Transaction No</Label><div>{currentTransaction.transactionNo}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Merchant</Label><div>{currentTransaction.merchantName}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">User</Label><div>{currentTransaction.userName}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Amount</Label><div className="font-bold text-lg text-green-600">{formatCurrency(currentTransaction.amount)}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Payment Method</Label><div>{currentTransaction.paymentMethod}</div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Risk Level</Label><div><Badge variant={currentTransaction.riskLevel === 'critical' ? 'destructive' : 'default'}>{currentTransaction.riskLevel}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Status</Label><div><Badge variant={getStatusVariant(currentTransaction.status)}>{currentTransaction.status}</Badge></div></div>
              <div className="space-y-1"><Label className="text-muted-foreground">Created At</Label><div>{currentTransaction.createdAt}</div></div>
              {currentTransaction.riskReason && <div className="space-y-1 col-span-2"><Label className="text-muted-foreground">Risk Reason</Label><div className="text-red-500">{currentTransaction.riskReason}</div></div>}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TransactionRisk;
