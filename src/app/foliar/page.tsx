'use client';
import { useState } from 'react';
import { useLocalStorage, addRecord, deleteRecord } from '@/lib/storage';
import { FoliarRecord } from '@/lib/types';
import { formatDate, todayISO } from '@/lib/utils';
import { Wind, Plus, Trash2, X, Pipette } from 'lucide-react';

const defaultForm = { date: todayISO(), chemical: '', chemicalAmount: '', chemicalUnit: 'ml', notes: '' };

export default function FoliarPage() {
  const [records, setRecords] = useLocalStorage<FoliarRecord[]>('foliar', []);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultForm);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRecords((prev) => addRecord(prev, {
      date: form.date, chemical: form.chemical,
      chemicalAmount: Number(form.chemicalAmount),
      chemicalUnit: form.chemicalUnit, notes: form.notes,
    }));
    setForm(defaultForm);
    setShowModal(false);
  }

  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="page-enter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h2>🌫️ การฉีดพ่นทางใบ</h2>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>บันทึกสารที่ฉีดพ่นทางใบ — {records.length} รายการ</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> บันทึก</button>
      </div>

      {/* Summary cards */}
      <div className="stat-grid mb-6">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(76,201,240,0.15)', color: 'var(--info)' }}><Wind size={20} /></div>
          <div className="stat-value">{records.length}</div>
          <div className="stat-unit">ครั้ง</div>
          <div className="stat-label">ฉีดพ่นทั้งหมด</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--green-dim)', color: 'var(--green)' }}><Pipette size={20} /></div>
          <div className="stat-value">{new Set(records.map((r) => r.chemical)).size}</div>
          <div className="stat-unit">ชนิด</div>
          <div className="stat-label">ชนิดสารที่ใช้</div>
        </div>
      </div>

      {/* Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {sorted.length === 0 && (
          <div className="empty-state card" style={{ gridColumn: '1/-1' }}>
            <Wind size={40} />
            <p>ยังไม่มีข้อมูลการฉีดพ่นทางใบ</p>
          </div>
        )}
        {sorted.map((r) => (
          <div key={r.id} className="card" style={{ borderLeft: '3px solid var(--info)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: 'var(--text3)' }}>📅 {formatDate(r.date)}</span>
              <button className="btn btn-danger btn-sm btn-icon" onClick={() => { if (confirm('ลบรายการนี้?')) setRecords((p) => deleteRecord(p, r.id)); }}>
                <Trash2 size={13} />
              </button>
            </div>
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4 }}>สารที่ใช้</div>
              <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--info)' }}>{r.chemical}</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <span className="badge badge-info">
                🧪 {r.chemicalAmount} {r.chemicalUnit}
              </span>
            </div>
            {r.notes && <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 8 }}>📝 {r.notes}</p>}
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>🌫️ บันทึกการฉีดพ่นทางใบ</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>วันที่</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="form-group">
                <label>สารที่ใช้ *</label>
                <input required placeholder="เช่น แคลเซียมโบรอน, ธาตุอาหารเสริม..." value={form.chemical} onChange={(e) => setForm({ ...form, chemical: e.target.value })} />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>ปริมาณสาร *</label>
                  <input required type="number" step="0.1" min="0" placeholder="50" value={form.chemicalAmount} onChange={(e) => setForm({ ...form, chemicalAmount: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>หน่วย</label>
                  <select value={form.chemicalUnit} onChange={(e) => setForm({ ...form, chemicalUnit: e.target.value })}>
                    <option>ml</option><option>g</option><option>L</option><option>กก.</option>
                  </select>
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
