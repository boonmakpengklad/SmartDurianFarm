'use client';
import { useState } from 'react';
import { useLocalStorage, addRecord, deleteRecord } from '@/lib/storage';
import { PestRecord } from '@/lib/types';
import { formatDate, todayISO } from '@/lib/utils';
import { Bug, Plus, Trash2, X, AlertTriangle } from 'lucide-react';

const defaultForm = {
  date: todayISO(), symptoms: '', treatment: '', chemical: '',
  chemicalAmount: '', chemicalUnit: 'ml', notes: '',
};

export default function PestsPage() {
  const [records, setRecords] = useLocalStorage<PestRecord[]>('pests', []);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultForm);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRecords((prev) => addRecord(prev, {
      date: form.date, symptoms: form.symptoms, treatment: form.treatment,
      chemical: form.chemical, chemicalAmount: Number(form.chemicalAmount),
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
          <h2>🐛 โรคและแมลง</h2>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>บันทึกการพบโรค แมลง และการรักษา — {records.length} รายการ</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> บันทึก</button>
      </div>

      {/* Alert banner */}
      {records.length > 0 && (
        <div style={{ background: 'var(--danger-dim)', border: '1px solid var(--danger)', borderRadius: 'var(--radius)', padding: '12px 16px', marginBottom: 16, display: 'flex', gap: 10, alignItems: 'center' }}>
          <AlertTriangle size={18} color="var(--danger)" />
          <span style={{ fontSize: 13, color: 'var(--danger)' }}>พบรายการโรค/แมลง {records.length} รายการ — ติดตามอย่างต่อเนื่อง</span>
        </div>
      )}

      {/* Cards view */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        {sorted.length === 0 && (
          <div className="empty-state card" style={{ gridColumn: '1/-1' }}>
            <Bug size={40} />
            <p>ยังไม่มีข้อมูลโรคและแมลง</p>
          </div>
        )}
        {sorted.map((r) => (
          <div key={r.id} className="card" style={{ borderLeft: '3px solid var(--danger)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: 'var(--text3)' }}>{formatDate(r.date)}</span>
              <button className="btn btn-danger btn-sm btn-icon" onClick={() => { if (confirm('ลบรายการนี้?')) setRecords((p) => deleteRecord(p, r.id)); }}>
                <Trash2 size={13} />
              </button>
            </div>
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 2 }}>อาการ</div>
              <div style={{ fontWeight: 600, color: 'var(--danger)' }}>{r.symptoms}</div>
            </div>
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 2 }}>วิธีแก้ไข</div>
              <div style={{ fontSize: 13, color: 'var(--text2)' }}>{r.treatment}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-red">
                🧪 {r.chemical}
              </span>
              <span className="badge badge-info">
                {r.chemicalAmount} {r.chemicalUnit}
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
              <h3>🐛 บันทึกโรคและแมลง</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>วันที่</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="form-group">
                <label>อาการที่พบ *</label>
                <textarea required placeholder="เช่น ใบไหม้, เพลี้ยไฟระบาด..." value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })} />
              </div>
              <div className="form-group">
                <label>วิธีแก้ไข *</label>
                <textarea required placeholder="เช่น ตัดใบที่เป็นโรค, ฉีดสารป้องกัน..." value={form.treatment} onChange={(e) => setForm({ ...form, treatment: e.target.value })} />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>สารที่ใช้ *</label>
                  <input required placeholder="ชื่อสาร" value={form.chemical} onChange={(e) => setForm({ ...form, chemical: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>ปริมาณสาร *</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input required type="number" step="0.1" min="0" placeholder="30" value={form.chemicalAmount} onChange={(e) => setForm({ ...form, chemicalAmount: e.target.value })} />
                    <select style={{ width: 80, flexShrink: 0 }} value={form.chemicalUnit} onChange={(e) => setForm({ ...form, chemicalUnit: e.target.value })}>
                      <option>ml</option><option>g</option><option>L</option><option>กก.</option>
                    </select>
                  </div>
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
