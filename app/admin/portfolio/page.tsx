"use client";
import { FormEvent, useEffect, useState } from 'react';
import { apiClient } from '@/services/apiClient';
import type { PortfolioItem } from '@/lib/portfolio';

const empty = { id: '', title: '', summary: '', metric: '', tech: '', imageUrl: '', liveUrl: '', published: true };
const fields = [['title', 'Project name'], ['metric', 'Headline result (optional)'], ['tech', 'Technologies, comma separated'], ['imageUrl', 'Image link (https://…)'], ['liveUrl', 'Live site link (https://…)']] as const;
const input = 'w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-white';

export default function PortfolioAdmin() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [form, setForm] = useState(empty);
  const [note, setNote] = useState('Loading…');
  const load = () => apiClient('/portfolio/all').then(d => { setItems(d); setNote(''); }).catch(() => setNote('Could not load projects. Sign in as the director and try again.'));
  useEffect(() => { load(); }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault(); setNote('Saving…');
    const { id, tech, ...rest } = form;
    try {
      await apiClient(id ? `/portfolio/${id}` : '/portfolio', { method: id ? 'PATCH' : 'POST', data: { ...rest, techStack: tech.split(',').map(t => t.trim()).filter(Boolean) } });
      setForm(empty); await load();
      setNote('Saved. The public site updates in about a minute.');
    } catch { setNote('Could not save. Check the name and summary, then try again.'); }
  };
  const remove = async (id: string) => {
    if (!confirm('Delete this project from the portfolio?')) return;
    try { await apiClient(`/portfolio/${id}`, { method: 'DELETE' }); await load(); } catch { setNote('Could not delete.'); }
  };

  return <div className="max-w-3xl p-4 sm:p-6 lg:p-8">
    <h1 className="mb-6 text-2xl sm:text-3xl font-bold text-white">Public portfolio</h1>
    <form onSubmit={save} className="space-y-3">
      {fields.map(([key, label]) => <label key={key} className="block text-sm text-slate-400">{label}<input required={key === 'title'} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} className={input} /></label>)}
      <label className="block text-sm text-slate-400">Summary<textarea required rows={3} value={form.summary} onChange={e => setForm({ ...form, summary: e.target.value })} className={input} /></label>
      <label className="flex gap-2 text-slate-300"><input type="checkbox" checked={form.published} onChange={e => setForm({ ...form, published: e.target.checked })} />Show on the public site</label>
      <button className="w-full sm:w-auto rounded-lg bg-blue-600 px-6 py-3 font-bold text-white">{form.id ? 'Save changes' : 'Add project'}</button>
      <p role="status" className="text-sm text-cyan-300">{note}</p>
    </form>
    <ul className="mt-8 space-y-2">{items.map(p => <li key={p.id} className="flex flex-col sm:flex-row sm:justify-between gap-3 rounded-lg border border-slate-800 p-4">
      <span className="text-white break-words">{p.title} <span className="text-slate-500">{p.published ? 'Published' : 'Draft'}</span></span>
      <span className="flex shrink-0 gap-4 text-sm">
        <button className="text-blue-400" onClick={() => setForm({ ...empty, id: p.id, title: p.title, summary: p.summary, published: p.published, metric: p.metric ?? '', tech: p.techStack.join(', '), imageUrl: p.imageUrl ?? '', liveUrl: p.liveUrl ?? '' })}>Edit</button>
        <button className="text-red-400" onClick={() => remove(p.id)}>Delete</button>
      </span>
    </li>)}</ul>
  </div>;
}
