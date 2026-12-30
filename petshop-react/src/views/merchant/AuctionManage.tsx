import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react';
import { Search, Plus, Edit, Trash2, Clock, Coins, Banknote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface AuctionItem {
  id: number;
  name: string;
  description: string;
  image: string;
  startingPrice: number;
  minimumBid: number;
  depositAmount: number;
  startTime: string;
  endTime: string;
  status: 'pending' | 'active' | 'ended';
  bidCount: number;
  currentPrice: number;
  winnerId?: number;
  winnerName?: string;
  createdAt: string;
}

interface BidRecord {
  id: number;
  auctionId: number;
  userId: number;
  userName: string;
  bidPrice: number;
  bidTime: string;
}

const AuctionManage: React.FC = () => {
  const [auctionList, setAuctionList] = useState<AuctionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'active' | 'ended'>('all');
  const [selectedAuction, setSelectedAuction] = useState<AuctionItem | null>(null);
  const [bidRecords, setBidRecords] = useState<BidRecord[]>([]);
  const [bidsDialogVisible, setBidsDialogVisible] = useState(false);
  const [editDialogVisible, setEditDialogVisible] = useState(false);
  const [createDialogVisible, setCreateDialogVisible] = useState(false);
  const [auctionForm, setAuctionForm] = useState({
    name: '',
    description: '',
    startingPrice: 0,
    minimumBid: 0,
    depositAmount: 0,
    startTime: '',
    endTime: '',
    image: ''
  });

  const filteredList = useMemo(() => {
    let list = [...auctionList];
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase();
      list = list.filter(item =>
        item.name.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword)
      );
    }
    if (statusFilter !== 'all') {
      list = list.filter(item => item.status === statusFilter);
    }
    return list;
  }, [auctionList, searchKeyword, statusFilter]);

  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    setTotal(filteredList.length);
    return filteredList.slice(start, end);
  }, [filteredList, currentPage, pageSize]);

  const fetchAuctions = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/merchant/auctions');
      const data = await res.json();
      setAuctionList(data.data || data || []);
    } catch (error) {
      toast.error('获取拍卖列表失败');
      setAuctionList([]);
    } finally {
      setLoading(false);
    }
  };
  const fetchAuctionsRef = useRef(fetchAuctions)
  fetchAuctionsRef.current = fetchAuctions

  const handleSearch = () => {
    setCurrentPage(1);
  };

  const handleCreate = () => {
    setAuctionForm({
      name: '',
      description: '',
      startingPrice: 0,
      minimumBid: 0,
      depositAmount: 0,
      startTime: '',
      endTime: '',
      image: ''
    });
    setCreateDialogVisible(true);
  };

  const handleEdit = (auction: AuctionItem) => {
    setSelectedAuction(auction);
    setAuctionForm({
      name: auction.name,
      description: auction.description,
      startingPrice: auction.startingPrice,
      minimumBid: auction.minimumBid,
      depositAmount: auction.depositAmount,
      startTime: auction.startTime,
      endTime: auction.endTime,
      image: auction.image
    });
    setEditDialogVisible(true);
  };

  const handleDelete = async (auction: AuctionItem) => {
    if (!confirm(`确定要删除拍卖商品"${auction.name}"吗？`)) return;
    
    try {
      await fetch(`/api/merchant/auctions/${auction.id}`, {
        method: 'DELETE'
      });
      toast.success('删除成功');
      fetchAuctionsRef.current();
    } catch (error) {
      toast.error('删除失败');
    }
  };

  const handleViewBids = async (auction: AuctionItem) => {
    setSelectedAuction(auction);
    try {
      const res = await fetch(`/api/merchant/auctions/${auction.id}/bids`);
      const data = await res.json();
      setBidRecords(data.data || data || []);
      setBidsDialogVisible(true);
    } catch (error) {
      toast.error('获取出价记录失败');
    }
  };

  const handleConfirmAuction = async (auction: AuctionItem) => {
    if (!confirm(`确定要确认成交吗？赢家：${auction.winnerName || '未知'}`)) return;
    
    try {
      await fetch(`/api/merchant/auctions/${auction.id}/confirm`, {
        method: 'POST'
      });
      toast.success('成交确认成功');
      fetchAuctionsRef.current();
    } catch (error) {
      toast.error('确认失败');
    }
  };

  const handleSubmitCreate = async () => {
    try {
      await fetch('/api/merchant/auctions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(auctionForm)
      });
      toast.success('创建成功');
      setCreateDialogVisible(false);
      fetchAuctionsRef.current();
    } catch (error) {
      toast.error('创建失败');
    }
  };

  const handleSubmitEdit = async () => {
    if (!selectedAuction) return;
    
    try {
      await fetch(`/api/merchant/auctions/${selectedAuction.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(auctionForm)
      });
      toast.success('更新成功');
      setEditDialogVisible(false);
      fetchAuctionsRef.current();
    } catch (error) {
      toast.error('更新失败');
    }
  };

  const getStatusType = (status: string) => {
    const types: Record<string, 'secondary' | 'success' | 'warning'> = {
      pending: 'secondary',
      active: 'success',
      ended: 'warning'
    };
    return types[status] || 'secondary';
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: '未开始',
      active: '拍卖中',
      ended: '已结束'
    };
    return labels[status] || status;
  };

  const formatCurrency = (value: number) => `¥${value.toFixed(2)}`;
  const formatDateTime = (time: string) => new Date(time).toLocaleString('zh-CN');

  useEffect(() => {
    fetchAuctionsRef.current();
  }, []);

  return (
    <div className="auction-manage-page max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">拍卖管理</h1>
        <Button onClick={handleCreate}>
          <Plus className="w-4 h-4 mr-1" />
          发布拍卖
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4 items-center">
            <div className="flex items-center gap-2">
              <Input
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜索拍卖商品名称"
                className="w-[300px]"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Button onClick={handleSearch} size="icon">
                <Search className="w-4 h-4" />
              </Button>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="border rounded px-3 py-2"
            >
              <option value="all">全部状态</option>
              <option value="pending">未开始</option>
              <option value="active">拍卖中</option>
              <option value="ended">已结束</option>
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="p-3 text-left">ID</th>
                    <th className="p-3 text-left">商品图片</th>
                    <th className="p-3 text-left">商品名称</th>
                    <th className="p-3 text-left">价格信息</th>
                    <th className="p-3 text-left">保证金</th>
                    <th className="p-3 text-left">出价次数</th>
                    <th className="p-3 text-left">时间信息</th>
                    <th className="p-3 text-left">状态</th>
                    <th className="p-3 text-right">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedList.map((row) => (
                    <tr key={row.id} className="border-b hover:bg-gray-50/30">
                      <td className="p-3">{row.id}</td>
                      <td className="p-3">
                        <img
                          src={row.image || 'https://placeholder.com/80x80'}
                          alt={row.name}
                          className="w-[60px] h-[60px] object-cover rounded"
                        />
                      </td>
                      <td className="p-3 font-medium">{row.name}</td>
                      <td className="p-3">
                        <div className="space-y-1">
                          <div>起拍：{formatCurrency(row.startingPrice)}</div>
                          {row.currentPrice > 0 && (
                            <div>当前：{formatCurrency(row.currentPrice)}</div>
                          )}
                        </div>
                      </td>
                      <td className="p-3">{formatCurrency(row.depositAmount)}</td>
                      <td className="p-3">{row.bidCount}</td>
                      <td className="p-3">
                        <div className="space-y-1 text-xs text-gray-500">
                          <div><Clock className="inline w-3 h-3 mr-1" />开始：{formatDateTime(row.startTime)}</div>
                          <div><Clock className="inline w-3 h-3 mr-1" />结束：{formatDateTime(row.endTime)}</div>
                        </div>
                      </td>
                      <td className="p-3">
                        <Badge variant={getStatusType(row.status)}>
                          {getStatusLabel(row.status)}
                        </Badge>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex justify-end gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleViewBids(row)}>
                            <Banknote className="w-3 h-3 mr-1" />
                            出价记录
                          </Button>
                          {row.status === 'pending' && (
                            <Button size="sm" variant="outline" onClick={() => handleEdit(row)}>
                              <Edit className="w-3 h-3 mr-1" />
                              编辑
                            </Button>
                          )}
                          {row.status === 'ended' && row.winnerId && (
                            <Button size="sm" variant="outline" onClick={() => handleConfirmAuction(row)}>
                              确认成交
                            </Button>
                          )}
                          {row.status === 'pending' && (
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}>
                              <Trash2 className="w-3 h-3 mr-1" />
                              删除
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {paginatedList.length === 0 && (
                    <tr>
                      <td colSpan={9} className="text-center py-12 text-gray-500">暂无数据</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {total > 0 && (
            <div className="flex justify-between items-center p-4 border-t">
              <span className="text-sm text-gray-500">共 {total} 条</span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => prev - 1)}
                >
                  上一页
                </Button>
                <span className="flex items-center px-3 text-sm">{currentPage}</span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage * pageSize >= total}
                  onClick={() => setCurrentPage(prev => prev + 1)}
                >
                  下一页
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={bidsDialogVisible} onOpenChange={setBidsDialogVisible}>
        <DialogContent className="max-w-[700px]">
          <DialogHeader>
            <DialogTitle>出价记录</DialogTitle>
          </DialogHeader>
          {selectedAuction && (
            <div className="p-4 bg-gray-50 rounded mb-4">
              <h4 className="font-semibold mb-2">{selectedAuction.name}</h4>
              <div className="flex gap-4 text-sm">
                <span>当前价：{formatCurrency(selectedAuction.currentPrice)}</span>
                <span>出价次数：{selectedAuction.bidCount}</span>
                {selectedAuction.winnerName && <span>赢家：{selectedAuction.winnerName}</span>}
              </div>
            </div>
          )}
          {bidRecords.length > 0 ? (
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-2 text-left">出价人</th>
                  <th className="p-2 text-left">出价金额</th>
                  <th className="p-2 text-left">出价时间</th>
                </tr>
              </thead>
              <tbody>
                {bidRecords.map((record) => (
                  <tr key={record.id} className="border-b">
                    <td className="p-2">{record.userName}</td>
                    <td className="p-2 font-medium text-red-600">{formatCurrency(record.bidPrice)}</td>
                    <td className="p-2">{formatDateTime(record.bidTime)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-8 text-gray-500">暂无出价记录</div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setBidsDialogVisible(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={createDialogVisible} onOpenChange={setCreateDialogVisible}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>发布拍卖</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2">
              <Label>商品名称</Label>
              <Input
                value={auctionForm.name}
                onChange={(e) => setAuctionForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="请输入商品名称"
              />
            </div>
            <div className="space-y-2">
              <Label>商品描述</Label>
              <textarea
                value={auctionForm.description}
                onChange={(e) => setAuctionForm(prev => ({ ...prev, description: e.target.value }))}
                className="w-full border rounded p-2 min-h-[100px]"
                placeholder="请输入商品描述"
              />
            </div>
            <div className="space-y-2">
              <Label>商品图片</Label>
              <Input
                value={auctionForm.image}
                onChange={(e) => setAuctionForm(prev => ({ ...prev, image: e.target.value }))}
                placeholder="请输入图片 URL"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>起拍价格</Label>
                <Input
                  type="number"
                  value={auctionForm.startingPrice}
                  onChange={(e) => setAuctionForm(prev => ({ ...prev, startingPrice: parseFloat(e.target.value) || 0 }))}
                />
              </div>
              <div className="space-y-2">
                <Label>加价幅度</Label>
                <Input
                  type="number"
                  value={auctionForm.minimumBid}
                  onChange={(e) => setAuctionForm(prev => ({ ...prev, minimumBid: parseFloat(e.target.value) || 0 }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>保证金</Label>
              <Input
                type="number"
                value={auctionForm.depositAmount}
                onChange={(e) => setAuctionForm(prev => ({ ...prev, depositAmount: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>开始时间</Label>
                <Input
                  type="datetime-local"
                  value={auctionForm.startTime}
                  onChange={(e) => setAuctionForm(prev => ({ ...prev, startTime: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>结束时间</Label>
                <Input
                  type="datetime-local"
                  value={auctionForm.endTime}
                  onChange={(e) => setAuctionForm(prev => ({ ...prev, endTime: e.target.value }))}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogVisible(false)}>取消</Button>
            <Button onClick={handleSubmitCreate}>发布</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editDialogVisible} onOpenChange={setEditDialogVisible}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>编辑拍卖</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2">
              <Label>商品名称</Label>
              <Input
                value={auctionForm.name}
                onChange={(e) => setAuctionForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="请输入商品名称"
              />
            </div>
            <div className="space-y-2">
              <Label>商品描述</Label>
              <textarea
                value={auctionForm.description}
                onChange={(e) => setAuctionForm(prev => ({ ...prev, description: e.target.value }))}
                className="w-full border rounded p-2 min-h-[100px]"
                placeholder="请输入商品描述"
              />
            </div>
            <div className="space-y-2">
              <Label>商品图片</Label>
              <Input
                value={auctionForm.image}
                onChange={(e) => setAuctionForm(prev => ({ ...prev, image: e.target.value }))}
                placeholder="请输入图片 URL"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>起拍价格</Label>
                <Input
                  type="number"
                  value={auctionForm.startingPrice}
                  onChange={(e) => setAuctionForm(prev => ({ ...prev, startingPrice: parseFloat(e.target.value) || 0 }))}
                />
              </div>
              <div className="space-y-2">
                <Label>加价幅度</Label>
                <Input
                  type="number"
                  value={auctionForm.minimumBid}
                  onChange={(e) => setAuctionForm(prev => ({ ...prev, minimumBid: parseFloat(e.target.value) || 0 }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>保证金</Label>
              <Input
                type="number"
                value={auctionForm.depositAmount}
                onChange={(e) => setAuctionForm(prev => ({ ...prev, depositAmount: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>开始时间</Label>
                <Input
                  type="datetime-local"
                  value={auctionForm.startTime}
                  onChange={(e) => setAuctionForm(prev => ({ ...prev, startTime: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>结束时间</Label>
                <Input
                  type="datetime-local"
                  value={auctionForm.endTime}
                  onChange={(e) => setAuctionForm(prev => ({ ...prev, endTime: e.target.value }))}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogVisible(false)}>取消</Button>
            <Button onClick={handleSubmitEdit}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AuctionManage;
