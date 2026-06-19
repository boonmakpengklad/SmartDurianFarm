'use client';
import { useState } from 'react';
import { useLocalStorage, addRecord, deleteRecord } from '@/lib/storage';
import { IrrigationRecord } from '@/lib/types';
import { formatDate, formatNumber, todayISO } from '@/lib/utils';
import { Droplets, Plus, Trash2, X, Clock, Waves } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const defaultForm = { date: todayISO(), duration: '', waterAmount: '', notes: '' };

export default function IrrigationPage() {
  const [records, setRecords] = useLocalStorage<IrrigationRecord[]>('irrigation', []);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultForm);

  const totalWater = records.reduce((s, r) => s + r.waterAmount, 0);
  const totalDuration = records.reduce((s, r) => s + r.duration, 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRecords((prev) => addRecord(prev, {
      date: form.date, duration: Number(form.duration),
      waterAmount: Number(form.waterAmount), notes: form.notes,
    }));
    setForm(defaultForm);
    setShowModal(false);
  }

  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));
  const chartData = [...records].sort((a, b) => a.date.localeCompare(b.date)).slice(-7).map((r) => ({
    date: r.date.slice(5), water: r.waterAmount, duration: r.duration,
  }));

  return (
    <div className="page-enter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h2>💧 การให้น้ำ</h2>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>บันทึกการให้น้ำและปริมาณน้ำที่ใช้</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> บันทึก</button>
      </div>

      {/* Stats */}
      <div className="stat-grid mb-6">
        {[
          { icon: <Waves size={20} />, label: 'ปริมาณน้ำรวม', value: formatNumber(totalWater, 0), unit: 'ลิตร', color: 'var(--info)', bg: 'rgba(76,201,240,0.15)' },
          { icon: <Clock size={20} />, label: 'เวลารวม', value: formatNumber(totalDuration, 0), unit: 'นาที', color: 'var(--green)', bg: 'var(--green-dim)' },
          { icon: <Droplets size={20} />, label: 'ครั้งทั้งหมด', value: records.length, unit: 'ครั้ง', color: 'var(--accent)', bg: 'var(--accent-dim)' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-unit">{s.unit}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="card mb-6">
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>ปริมาณน้ำ 7 วันล่าสุด</h3>
          <div className="chart-container" style={{ height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8 }} />
                <Bar dataKey="water" name="น้ำ(ลิตร)" fill="#4cc9f0" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>วันที่</th><th>ระยะเวลา (นาที)</th><th>ปริมาณน้ำ (ลิตร)</th><th>หมายเหตุ</th><th></th>
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 && (
              <tr><td colSpan={5}><div className="empty-state"><Droplets size={40} /><p>ยังไม่มีข้อมูลการให้น้ำ</p></div></td></tr>
            )}
            {sorted.map((r) => (
              <tr key={r.id}>
                <td style={{ fontWeight: 500 }}>{formatDate(r.date)}</td>
                <td><span style={{ color: 'var(--green)', fontWeight: 600 }}>{r.duration}</span> นาที</td>
                <td><span style={{ color: 'var(--info)', fontWeight: 600 }}>{formatNumber(r.waterAmount, 0)}</span> ลิตร</td>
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
              <h3>💧 บันทึกการให้น้ำ</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>วันที่</label>
                  <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>ระยะเวลา (นาที) *</label>
                  <input required type="number" min="1" placeholder="45" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>ปริมาณน้ำ (ลิตร) *</label>
                  <input required type="number" min="0" placeholder="1200" value={form.waterAmount} onChange={(e) => setForm({ ...form, waterAmount: e.target.value })} />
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
