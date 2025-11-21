'use client';
import React, { useState } from 'react';

type Props = {
  onSaved?: () => void;
};

export default function ExpenseForm({ onSaved }: Props) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title || amount === '') return alert('Title and amount required');
    setLoading(true);
    const payload = { title, amount: Number(amount), category, date: new Date(date).toISOString() };

    const res = await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    setLoading(false);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return alert(err?.error || 'Failed to save');
    }

    // call parent callback (safe — both are client components)
    onSaved?.();

    // reset inputs
    setTitle('');
    setAmount('');
    setCategory('');
    setDate(new Date().toISOString().slice(0, 10));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Title" className="w-full p-2 border rounded" />
      <input value={amount} onChange={e=>setAmount(e.target.value === '' ? '' : Number(e.target.value))} placeholder="Amount" type="number" className="w-full p-2 border rounded" />
      <input value={category} onChange={e=>setCategory(e.target.value)} placeholder="Category" className="w-full p-2 border rounded" />
      <input value={date} onChange={e=>setDate(e.target.value)} type="date" className="w-full p-2 border rounded" />
      <div>
        <button type="submit" disabled={loading} className="px-4 py-2 rounded bg-blue-600 text-white">
          {loading ? 'Saving...' : 'Add Expense'}
        </button>
      </div>
    </form>
  );
}
