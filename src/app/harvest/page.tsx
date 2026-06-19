'use client';
import { useState } from 'react';
import { useLocalStorage, addRecord, deleteRecord } from '@/lib/storage';
import { HarvestRecord } from '@/lib/types';
import { formatDate, formatCurrency, formatNumber, getGradeColor, todayISO } from '@/lib/utils';
import { Package, Plus, Trash2, X, TrendingUp, Scale, BadgeDollarSign } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const defaultForm = { date: todayISO(), count: '', weight: '', grade: 'A' as 'A'|'B'|'C', pricePerKg: '', notes: '' };

export default function HarvestPage() {
  const [records, setRecords] = useLocalStorage<HarvestRecord[]>('harvest', []);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultForm);

  const totalWeight = records.reduce((s, r) => s + r.weight, 0);
  const totalRevenue = records.reduce((s, r) => s + r.totalRevenue, 0);
  const totalCount = records.reduce((s, r) => s + r.count, 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const weight = Number(form.weight);
    const pricePerKg = Number(form.pricePerKg);
    setRecords((prev) => addRecord(prev, {
      date: form.date, count: Number(form.count), weight,
      grade: form.grade, pricePerKg, totalRevenue: weight * pricePerKg, notes: form.notes,
    }));
    setForm(defaultForm);
    setShowModal(false);
  }

  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));
  const chartData = [...records].sort((a, b) => a.date.localeCompare(b.date)).map((r) => ({
    date: r.date.slice(5), weight: r.weight, revenue: Math.round(r.totalRevenue / 1000),
  }));

  return (
    <div className="page-enter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h2>🍈 ผลผลิต</h2>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>บันทึกการเก็บเกี่ยวและรายได้จากการขาย</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> บันทึก</button>
      </div>

      {/* Stats */}
      <div className="stat-grid mb-6">
        {[
          { icon: <Package size={20} />, label: 'จำนวนผลรวม', value: formatNumber(totalCount, 0), unit: 'ผล', color: 'var(--green)', bg: 'var(--green-dim)' },
          { icon: <Scale size={20} />, label: 'น้ำหนักรวม', value: formatNumber(totalWeight, 1), unit: 'กก.', color: 'var(--accent)', bg: 'var(--accent-dim)' },
          { icon: <BadgeDollarSign size={20} />, label: 'รายได้รวม', value: formatCurrency(totalRevenue), unit: '', color: '#52b788', bg: 'var(--green-dim)' },
          { icon: <TrendingUp size={20} />, label: 'เก็บเกี่ยวแล้ว', value: records.length, unit: 'ครั้ง', color: 'var(--info)', bg: 'rgba(76,201,240,0.15)' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            {s.unit && <div className="stat-unit">{s.unit}</div>}
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="card mb-6">
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>ประวัติการเก็บเกี่ยว</h3>
          <div className="chart-container">
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text2)' }} />
                <Bar yAxisId="left" dataKey="weight" name="น้ำหนัก(กก.)" fill="#52b788" radius={[4,4,0,0]} />
                <Bar yAxisId="right" dataKey="revenue" name="รายได้(พัน฿)" fill="#f0b429" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>วันที่เก็บเกี่ยว</th><th>จำนวนผล</th><th>น้ำหนัก (กก.)</th>
              <th>เกรด</th><th>ราคา/กก.</th><th>รายได้รวม</th><th>หมายเหตุ</th><th></th>
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 && (
              <tr><td colSpan={8}><div className="empty-state"><Package size={40} /><p>ยังไม่มีข้อมูลผลผลิต</p></div></td></tr>
            )}
            {sorted.map((r) => (
              <tr key={r.id}>
                <td style={{ fontWeight: 500 }}>{formatDate(r.date)}</td>
                <td>{formatNumber(r.count, 0)} ผล</td>
                <td style={{ color: 'var(--accent)', fontWeight: 600 }}>{formatNumber(r.weight, 1)}</td>
                <td>
                  <span className="badge" style={{ background: `color-mix(in srgb, ${getGradeColor(r.grade)} 15%, transparent)`, color: getGradeColor(r.grade) }}>
                    เกรด {r.grade}
                  </span>
                </td>
                <td>{formatCurrency(r.pricePerKg)}/กก.</td>
                <td style={{ color: 'var(--green)', fontWeight: 700 }}>{formatCurrency(r.totalRevenue)}</td>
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
              <h3>🍈 บันทึกผลผลิต</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>วันที่เก็บเกี่ยว</label>
                  <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>จำนวนผล *</label>
                  <input required type="number" min="1" placeholder="85" value={form.count} onChange={(e) => setForm({ ...form, count: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>น้ำหนักรวม (กก.) *</label>
                  <input required type="number" step="0.1" min="0" placeholder="280" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>เกรด</label>
                  <select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value as 'A'|'B'|'C' })}>
                    <option value="A">เกรด A</option>
                    <option value="B">เกรด B</option>
                    <option value="C">เกรด C</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>ราคา/กก. (฿) *</label>
                  <input required type="number" min="0" placeholder="150" value={form.pricePerKg} onChange={(e) => setForm({ ...form, pricePerKg: e.target.value })} />
                </div>
                {form.weight && form.pricePerKg && (
                  <div className="form-group">
                    <label>รายได้รวม (ประมาณ)</label>
                    <div style={{ padding: '9px 12px', background: 'var(--green-dim)', borderRadius: 'var(--radius-sm)', color: 'var(--green)', fontWeight: 700 }}>
                      {formatCurrency(Number(form.weight) * Number(form.pricePerKg))}
                    </div>
                  </div>
                )}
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
