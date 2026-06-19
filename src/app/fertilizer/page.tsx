'use client';
import { useState } from 'react';
import { useLocalStorage, addRecord, deleteRecord } from '@/lib/storage';
import { FertilizerRecord } from '@/lib/types';
import { formatDate, formatCurrency, formatNumber, todayISO } from '@/lib/utils';
import { Sprout, Plus, Trash2, X, DollarSign, Scale } from 'lucide-react';

const FORMULAS = ['15-15-15', '46-0-0 ยูเรีย', '0-0-60 โพแทสเซียม', '0-46-0 DAP', '16-16-16', 'อินทรีย์', 'อื่นๆ'];
const defaultForm = { date: todayISO(), formula: '15-15-15', amount: '', cost: '', notes: '' };

export default function FertilizerPage() {
  const [records, setRecords] = useLocalStorage<FertilizerRecord[]>('fertilizer', []);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultForm);

  const totalAmount = records.reduce((s, r) => s + r.amount, 0);
  const totalCost = records.reduce((s, r) => s + r.cost, 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRecords((prev) => addRecord(prev, {
      date: form.date, formula: form.formula,
      amount: Number(form.amount), cost: Number(form.cost), notes: form.notes,
    }));
    setForm(defaultForm);
    setShowModal(false);
  }

  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="page-enter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h2>🌱 การใส่ปุ๋ย</h2>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>บันทึกการใส่ปุ๋ยและค่าใช้จ่าย</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> บันทึก</button>
      </div>

      <div className="stat-grid mb-6">
        {[
          { icon: <Scale size={20} />, label: 'ปริมาณปุ๋ยรวม', value: formatNumber(totalAmount, 1), unit: 'กก.', color: 'var(--green)', bg: 'var(--green-dim)' },
          { icon: <DollarSign size={20} />, label: 'ค่าปุ๋ยรวม', value: formatCurrency(totalCost), unit: '', color: 'var(--accent)', bg: 'var(--accent-dim)' },
          { icon: <Sprout size={20} />, label: 'ครั้งทั้งหมด', value: records.length, unit: 'ครั้ง', color: 'var(--info)', bg: 'rgba(76,201,240,0.15)' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            {s.unit && <div className="stat-unit">{s.unit}</div>}
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>วันที่</th><th>สูตรปุ๋ย</th><th>ปริมาณ (กก.)</th><th>ค่าใช้จ่าย</th><th>หมายเหตุ</th><th></th>
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 && (
              <tr><td colSpan={6}><div className="empty-state"><Sprout size={40} /><p>ยังไม่มีข้อมูลการใส่ปุ๋ย</p></div></td></tr>
            )}
            {sorted.map((r) => (
              <tr key={r.id}>
                <td style={{ fontWeight: 500 }}>{formatDate(r.date)}</td>
                <td><span className="badge badge-green">{r.formula}</span></td>
                <td><span style={{ color: 'var(--green)', fontWeight: 600 }}>{formatNumber(r.amount, 1)}</span> กก.</td>
                <td><span style={{ color: 'var(--accent)', fontWeight: 600 }}>{formatCurrency(r.cost)}</span></td>
                <td style={{ color: 'var(--text3)', fontSize: 13 }}>{r.notes || '—'}</td>
                <td>
                  <button className="btn btn-danger btn-sm btn-icon" onClick={() => { if (confirm('ลบรายการนี้?')) setRecords((p) => deleteRecord(p, r.id)); }}>
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>🌱 บันทึกการใส่ปุ๋ย</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>วันที่</label>
                  <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>สูตรปุ๋ย</label>
                  <select value={form.formula} onChange={(e) => setForm({ ...form, formula: e.target.value })}>
                    {FORMULAS.map((f) => <option key={f}>{f}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>ปริมาณ (กก.) *</label>
                  <input required type="number" step="0.1" min="0" placeholder="50" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>ค่าใช้จ่าย (฿) *</label>
                  <input required type="number" min="0" placeholder="1250" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} />
                </div>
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
