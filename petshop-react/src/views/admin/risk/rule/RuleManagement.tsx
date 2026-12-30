import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, Plus, Edit2, Trash2, FileText, CheckCircle, AlertTriangle } from 'lucide-react';
import { Card, CardContent, Button, Badge, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Label, Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui';
import { usePagination } from '@/hooks/usePagination';

interface RiskRule {
  id: number;
  ruleName: string;
  ruleType: 'content' | 'transaction' | 'behavior' | 'system';
  description: string;
  conditions: string;
  action: 'warn' | 'block' | 'review' | 'notify';
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'inactive';
  triggerCount: number;
  createdAt: string;
}

const RuleManagement: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [ruleList, setRuleList] = useState<RiskRule[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [editingRule, setEditingRule] = useState<RiskRule | null>(null);
  const [formData, setFormData] = useState({ ruleName: '', ruleType: 'content', description: '', conditions: '', action: 'warn' as 'warn' | 'block' | 'review' | 'notify', severity: 'medium' as 'low' | 'medium' | 'high' | 'critical', status: 'active' as 'active' | 'inactive' });
  const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10);
  const [statistics, setStatistics] = useState({ totalRules: 0, activeRules: 0, totalTriggers: 0 });

  const loadRules = async () => {
    setLoading(true);
    try {
      const mockData: RiskRule[] = [
        { id: 1, ruleName: 'Inappropriate Content Filter', ruleType: 'content', description: 'Detect inappropriate language in reviews', conditions: 'Contains banned words', action: 'block', severity: 'high', status: 'active', triggerCount: 156, createdAt: new Date().toLocaleString() },
        { id: 2, ruleName: 'Suspicious Transaction Alert', ruleType: 'transaction', description: 'Flag transactions above threshold', conditions: 'Amount > 10000', action: 'review', severity: 'critical', status: 'active', triggerCount: 45, createdAt: new Date().toLocaleString() },
        { id: 3, ruleName: 'Rate Limiting', ruleType: 'behavior', description: 'Prevent API abuse', conditions: 'Requests > 100/min', action: 'block', severity: 'medium', status: 'active', triggerCount: 890, createdAt: new Date().toLocaleString() },
      ];
      setRuleList(mockData);
      setTotal(mockData.length);
      setStatistics({ totalRules: 36, activeRules: 32, totalTriggers: 5678 });
    } catch (error) {
      console.error('Error loading rules:', error);
    } finally {
      setLoading(false);
    }
  };
  const loadRulesRef = useRef(loadRules)
  loadRulesRef.current = loadRules

  const handleOpenCreate = () => { setEditingRule(null); setFormData({ ruleName: '', ruleType: 'content', description: '', conditions: '', action: 'warn', severity: 'medium', status: 'active' }); setDialogVisible(true); };
  const handleOpenEdit = (rule: RiskRule) => { setEditingRule(rule); setFormData({ ruleName: rule.ruleName, ruleType: rule.ruleType, description: rule.description, conditions: rule.conditions, action: rule.action, severity: rule.severity, status: rule.status }); setDialogVisible(true); };
  const handleSubmit = async () => { if (!formData.ruleName) { alert('Please enter rule name'); return; } console.log('Submitting:', editingRule ? 'Edit' : 'Create', formData); setDialogVisible(false); loadRulesRef.current(); };
  const handleDelete = (rule: RiskRule) => { if (!confirm(`Are you sure you want to delete "${rule.ruleName}"?`)) return; console.log('Deleting:', rule.id); loadRulesRef.current(); };

  useEffect(() => { loadRulesRef.current(); }, []);

  return (
    <div className="rule-management p-5">
      <div className="grid grid-cols-3 gap-4 mb-5">
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center text-white shrink-0"><FileText size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Total Rules</div><div className="text-2xl font-bold">{statistics.totalRules}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white shrink-0"><CheckCircle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Active Rules</div><div className="text-2xl font-bold text-green-500">{statistics.activeRules}</div></div>
          </CardContent>
        </Card>
        <Card className="stat-card hover:shadow-lg transition-shadow">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shrink-0"><AlertTriangle size={28} /></div>
            <div><div className="text-sm text-muted-foreground">Total Triggers</div><div className="text-2xl font-bold">{statistics.totalTriggers}</div></div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-5">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2"><Label>Keyword Search</Label><Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Enter keyword" className="w-48" /></div>
            <div className="flex gap-2">
              <Button onClick={loadRules}><Search className="h-4 w-4 mr-2" />Search</Button>
              <Button variant="outline" onClick={() => { setSearchQuery(''); loadRulesRef.current(); }}><RefreshCw className="h-4 w-4 mr-2" />Reset</Button>
            </div>
            <Button onClick={handleOpenCreate}><Plus className="h-4 w-4 mr-2" />New Rule</Button>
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
                  <th className="px-4 py-3 text-left font-medium">Rule Name</th>
                  <th className="px-4 py-3 text-left font-medium">Type</th>
                  <th className="px-4 py-3 text-left font-medium">Action</th>
                  <th className="px-4 py-3 text-left font-medium">Severity</th>
                  <th className="px-4 py-3 text-left font-medium">Triggers</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr> :
                 ruleList.length === 0 ? <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">No data available</td></tr> :
                 ruleList.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-muted/30">
                    <td className="px-4 py-3">{item.id}</td>
                    <td className="px-4 py-3 font-medium">{item.ruleName}</td>
                    <td className="px-4 py-3"><Badge variant="outline">{item.ruleType}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={item.action === 'block' ? 'destructive' : 'default'}>{item.action}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={item.severity === 'critical' ? 'destructive' : item.severity === 'high' ? 'default' : 'secondary'}>{item.severity}</Badge></td>
                    <td className="px-4 py-3">{item.triggerCount}</td>
                    <td className="px-4 py-3"><Badge variant={item.status === 'active' ? 'default' : 'secondary'}>{item.status}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => handleOpenEdit(item)}><Edit2 className="h-4 w-4" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(item)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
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
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editingRule ? 'Edit Rule' : 'New Rule'}</DialogTitle><DialogDescription>Fill in the rule information</DialogDescription></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Rule Name *</Label><Input value={formData.ruleName} onChange={(e) => setFormData(prev => ({ ...prev, ruleName: e.target.value }))} placeholder="Enter rule name" /></div>
            <div className="space-y-2"><Label>Rule Type</Label>
              <Select value={formData.ruleType} onValueChange={(v) => setFormData(prev => ({ ...prev, ruleType: v as 'content' | 'transaction' | 'behavior' | 'system' }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="content">Content</SelectItem><SelectItem value="transaction">Transaction</SelectItem><SelectItem value="behavior">Behavior</SelectItem><SelectItem value="system">System</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Description</Label><textarea value={formData.description} onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))} className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" /></div>
            <div className="space-y-2"><Label>Conditions</Label><Input value={formData.conditions} onChange={(e) => setFormData(prev => ({ ...prev, conditions: e.target.value }))} placeholder="Enter conditions" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Action</Label>
                <Select value={formData.action} onValueChange={(v) => setFormData(prev => ({ ...prev, action: v as 'warn' | 'block' | 'review' | 'notify' }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="warn">Warn</SelectItem><SelectItem value="block">Block</SelectItem><SelectItem value="review">Review</SelectItem><SelectItem value="notify">Notify</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Severity</Label>
                <Select value={formData.severity} onValueChange={(v) => setFormData(prev => ({ ...prev, severity: v as 'low' | 'medium' | 'high' | 'critical' }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="low">Low</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="critical">Critical</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2"><Label>Status</Label>
              <Select value={formData.status} onValueChange={(v) => setFormData(prev => ({ ...prev, status: v as 'active' | 'inactive' }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogVisible(false)}>Cancel</Button><Button onClick={handleSubmit}>Submit</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RuleManagement;
