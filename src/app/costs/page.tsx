'use client';
import { useState } from 'react';
import { useLocalStorage, addRecord, deleteRecord } from '@/lib/storage';
import { CostRecord } from '@/lib/types';
import { formatDate, formatCurrency, getCategoryLabel, todayISO } from '@/lib/utils';
import { DollarSign, Plus, Trash2, X, Users, Sprout, FlaskConical, Fuel, Package } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

type Category = 'labor' | 'fertilizer' | 'chemical' | 'fuel' | 'other';
const CATEGORIES: { value: Category; label: string; icon: React.ReactNode; color: string }[] = [
  { value: 'labor', label: 'ค่าแรง', icon: <Users size={16} />, color: '#52b788' },
  { value: 'fertilizer', label: 'ปุ๋ย', icon: <Sprout size={16} />, color: '#f0b429' },
  { value: 'chemical', label: 'สารเคมี', icon: <FlaskConical size={16} />, color: '#4cc9f0' },
  { value: 'fuel', label: 'น้ำมัน', icon: <Fuel size={16} />, color: '#f4a261' },
  { value: 'other', label: 'อื่นๆ', icon: <Package size={16} />, color: '#a8c5b0' },
];

const defaultForm = { date: todayISO(), category: 'labor' as Category, description: '', amount: '', notes: '' };

export default function CostsPage() {
  const [records, setRecords] = useLocalStorage<CostRecord[]>('costs', []);
  const [showModal, setShowModal] = useState(false);
  const [filterCat, setFilterCat] = useState<string>('all');
  const [form, setForm] = useState(defaultForm);

  const totalCost = records.reduce((s, r) => s + r.amount, 0);

  const costByCategory = CATEGORIES.map((cat) => ({
    ...cat,
    value: records.filter((r) => r.category === cat.value).reduce((s, r) => s + r.amount, 0),
  })).filter((c) => c.value > 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRecords((prev) => addRecord(prev, {
      date: form.date, category: form.category,
      description: form.description, amount: Number(form.amount), notes: form.notes,
    }));
    setForm(defaultForm);
    setShowModal(false);
  }

  const filtered = (filterCat === 'all' ? records : records.filter((r) => r.category === filterCat))
    .sort((a, b) => b.date.localeCompare(a.date));

  // chart data by month (last 5 records grouped by category)
  const barData = CATEGORIES.map((cat) => ({
    name: cat.label,
    value: records.filter((r) => r.category === cat.value).reduce((s, r) => s + r.amount, 0),
    fill: cat.color,
  }));

  return (
    <div className="page-enter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h2>💰 ต้นทุน</h2>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>ติดตามค่าใช้จ่ายทั้งหมดของสวน</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> บันทึก</button>
      </div>

      {/* Total cost banner */}
      <div style={{
        background: 'linear-gradient(135deg, var(--primary), var(--teal))',
        borderRadius: 'var(--radius-lg)', padding: '20px 24px', marginBottom: 24,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        boxShadow: 'var(--shadow-glow)',
      }}>
        <div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 4 }}>ต้นทุนรวมทั้งหมด</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: '#fff' }}>{formatCurrency(totalCost)}</div>
        </div>
        <DollarSign size={48} style={{ opacity: 0.3, color: '#fff' }} />
      </div>

      {/* Category summary cards */}
      <div className="stat-grid mb-6">
        {CATEGORIES.map((cat) => {
          const total = records.filter((r) => r.category === cat.value).reduce((s, r) => s + r.amount, 0);
          return (
            <div key={cat.value} className="stat-card" style={{ cursor: 'pointer', borderColor: filterCat === cat.value ? cat.color : 'var(--border)' }}
              onClick={() => setFilterCat(filterCat === cat.value ? 'all' : cat.value)}>
              <div className="stat-icon" style={{ background: `${cat.color}20`, color: cat.color }}>{cat.icon}</div>
              <div className="stat-value" style={{ fontSize: 18 }}>{formatCurrency(total)}</div>
              <div className="stat-label">{cat.label}</div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid-2 mb-6">
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>สัดส่วนต้นทุน</h3>
          <div style={{ height: 220 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={costByCategory} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={{ stroke: 'var(--text3)' }}>
                  {costByCategory.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>ต้นทุนแยกหมวด</h3>
          <div style={{ height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={barData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fill: 'var(--text3)', fontSize: 11 }} tickFormatter={(v) => `฿${(v/1000).toFixed(0)}K`} />
                <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text3)', fontSize: 11 }} width={55} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8 }} />
                <Bar dataKey="value" radius={[0,4,4,0]}>
                  {barData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <button className={`btn btn-sm ${filterCat === 'all' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilterCat('all')}>ทั้งหมด</button>
        {CATEGORIES.map((cat) => (
          <button key={cat.value} className={`btn btn-sm ${filterCat === cat.value ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilterCat(cat.value)}>
            {cat.label}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>วันที่</th><th>หมวด</th><th>รายการ</th><th>จำนวนเงิน</th><th>หมายเหตุ</th><th></th></tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={6}><div className="empty-state"><DollarSign size={40} /><p>ยังไม่มีข้อมูลต้นทุน</p></div></td></tr>
            )}
            {filtered.map((r) => {
              const cat = CATEGORIES.find((c) => c.value === r.category);
              return (
                <tr key={r.id}>
                  <td style={{ fontWeight: 500 }}>{formatDate(r.date)}</td>
                  <td>
                    <span className="badge" style={{ background: `${cat?.color}20`, color: cat?.color, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      {cat?.icon} {cat?.label}
                    </span>
                  </td>
                  <td>{r.description}</td>
                  <td style={{ color: 'var(--danger)', fontWeight: 700 }}>{formatCurrency(r.amount)}</td>
                  <td style={{ color: 'var(--text3)', fontSize: 13 }}>{r.notes || '—'}</td>
                  <td>
                    <button className="btn btn-danger btn-sm btn-icon" onClick={() => { if (confirm('ลบรายการนี้?')) setRecords((p) => deleteRecord(p, r.id)); }}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>💰 บันทึกต้นทุน</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>วันที่</label>
                  <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>หมวดหมู่</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })}>
                    {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>รายการ *</label>
                <input required placeholder="ระบุรายการ..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label>จำนวนเงิน (฿) *</label>
                <input required type="number" min="0" placeholder="1000" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              </div>
              <div className="form-group">
                <label>หมายเหตุ</label>
                <textarea placeholder="บันทึกเพิ่มเติม..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>ยกเลิก</button>
                <button type="submit" className="btn btn-primary"><Plus size={14} /> บันทึก</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
