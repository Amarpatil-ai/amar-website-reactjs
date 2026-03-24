import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';

interface Message {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  read: boolean;
  createdAt: string;
}

export function MessagesSection() {
  const toast = useToast();
  const { confirm } = useConfirm();
  const [data, setData] = useState<{ items: Message[]; total: number }>({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Message | null>(null);

  const load = () => {
    api.get<{ items: Message[]; total: number }>('/api/admin/messages').then((r) => {
      if (r.success && r.data) setData(r.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id: string) => {
    await api.patch(`/api/admin/messages/${id}/read`);
    load();
    if (selected?.id === id) setSelected({ ...selected, read: true });
  };

  const handleDelete = async (id: string) => {
    const ok = await confirm({ title: 'Delete Message', message: 'This message will be permanently removed. This action cannot be undone.' });
    if (!ok) return;
    try {
      await api.delete(`/api/admin/messages/${id}`);
      toast.success('Message deleted');
      setSelected(null);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete');
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="flex gap-4">
      <div className="w-80 shrink-0 space-y-2">
        <h2 className="text-lg font-semibold">Messages ({data.total})</h2>
        {data.items.map((m) => (
          <div
            key={m.id}
            onClick={() => {
              setSelected(m);
              if (!m.read) markRead(m.id);
            }}
            className={`cursor-pointer rounded border p-3 ${
              selected?.id === m.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : ''
            } ${!m.read ? 'font-medium' : ''} dark:border-slate-600`}
          >
            <p className="truncate">{m.name}</p>
            <p className="truncate text-sm text-slate-600 dark:text-slate-400">{m.email}</p>
          </div>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        {selected ? (
          <div className="rounded border p-4 dark:border-slate-600">
            <div className="flex justify-between">
              <h3 className="font-semibold">{selected.name}</h3>
              <button
                onClick={() => handleDelete(selected.id)}
                className="text-red-600 hover:underline"
              >
                Delete
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">{selected.email}</p>
            {selected.subject && <p className="mt-1 text-sm">Subject: {selected.subject}</p>}
            <p className="mt-4 whitespace-pre-wrap">{selected.message}</p>
            <p className="mt-4 text-xs text-slate-500">
              {new Date(selected.createdAt).toLocaleString()}
            </p>
          </div>
        ) : (
          <p className="text-slate-500">Select a message</p>
        )}
      </div>
    </div>
  );
}
