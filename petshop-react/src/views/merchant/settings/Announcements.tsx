import { useRef } from 'react'
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface Announcement {
  id: number;
  title: string;
  content: string;
  status: number;
  createdAt: string;
}

const Announcements: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [form, setForm] = useState({ title: '', content: '' });
  const [dialogVisible, setDialogVisible] = useState(false);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/merchant/announcements');
      const data = await res.json();
      setAnnouncements(data.data || []);
    } catch (error) {
      toast.error('获取公告列表失败');
    } finally {
      setLoading(false);
    }
  };
  const fetchAnnouncementsRef = useRef(fetchAnnouncements)
  fetchAnnouncementsRef.current = fetchAnnouncements

  const handleSubmit = async () => {
    try {
      await fetch('/api/merchant/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      toast.success('发布成功');
      setDialogVisible(false);
      setForm({ title: '', content: '' });
      fetchAnnouncementsRef.current();
    } catch (error) {
      toast.error('发布失败');
    }
  };

  useEffect(() => {
    fetchAnnouncementsRef.current();
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">公告管理</h1>
        <Button onClick={() => setDialogVisible(true)}>发布公告</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : announcements.length === 0 ? (
            <div className="text-center py-12 text-gray-500">暂无公告</div>
          ) : (
            <div className="divide-y">
              {announcements.map((item) => (
                <div key={item.id} className="p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold">{item.title}</h3>
                    <Badge variant={item.status === 1 ? 'default' : 'secondary'}>
                      {item.status === 1 ? '已发布' : '草稿'}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500 mb-2">{item.content}</p>
                  <div className="text-xs text-gray-400">{new Date(item.createdAt).toLocaleString('zh-CN')}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {dialogVisible && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full p-6 max-h-[80vh] overflow-auto">
            <h2 className="text-lg font-semibold mb-4">发布公告</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>标题</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="请输入公告标题"
                />
              </div>
              <div className="space-y-2">
                <Label>内容</Label>
                <textarea
                  value={form.content}
                  onChange={(e) => setForm(prev => ({ ...prev, content: e.target.value }))}
                  className="w-full border rounded p-2 min-h-[200px]"
                  placeholder="请输入公告内容"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
              <Button onClick={handleSubmit}>发布</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Announcements;
