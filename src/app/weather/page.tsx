'use client';
import { useState } from 'react';
import { useLocalStorage, addRecord, deleteRecord } from '@/lib/storage';
import { WeatherRecord } from '@/lib/types';
import { formatDate, todayISO } from '@/lib/utils';
import { Cloud, Plus, Trash2, X, Thermometer, Droplets, CloudRain, Activity } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const defaultForm = { date: todayISO(), temperature: '', humidity: '', rainfall: '', soilMoisture: '', notes: '' };

export default function WeatherPage() {
  const [records, setRecords] = useLocalStorage<WeatherRecord[]>('weather', []);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(defaultForm);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRecords((prev) => addRecord(prev, {
      date: form.date,
      temperature: Number(form.temperature),
      humidity: Number(form.humidity),
      rainfall: Number(form.rainfall),
      soilMoisture: Number(form.soilMoisture),
      notes: form.notes,
    }));
    setForm(defaultForm);
    setShowModal(false);
  }

  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));
  const chartData = [...records].sort((a, b) => a.date.localeCompare(b.date)).slice(-10);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', fontSize: 12 }}>
        <p style={{ color: 'var(--text2)', marginBottom: 4 }}>{label}</p>
        {payload.map((p: any, i: number) => <p key={i} style={{ color: p.color }}>{p.name}: {p.value}</p>)}
      </div>
    );
  };

  return (
    <div className="page-enter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h2>☁️ สภาพอากาศ</h2>
          <p>บันทึกข้อมูลอุณหภูมิ ความชื้น และปริมาณฝน</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> บันทึก</button>
      </div>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="card mb-6">
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>แนวโน้มสภาพอากาศ (10 วันล่าสุด)</h3>
          <div className="chart-container">
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text2)' }} />
                <Line type="monotone" dataKey="temperature" name="อุณหภูมิ(°C)" stroke="#f4a261" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="humidity" name="ความชื้น(%)" stroke="#4cc9f0" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="rainfall" name="ฝน(มม.)" stroke="#52b788" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="soilMoisture" name="ความชื้นดิน(%)" stroke="#f0b429" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>วันที่</th>
              <th>🌡️ อุณหภูมิ (°C)</th>
              <th>💧 ความชื้น (%)</th>
              <th>🌧️ ปริมาณฝน (มม.)</th>
              <th>🌱 ความชื้นดิน (%)</th>
              <th>หมายเหตุ</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 && (
              <tr><td colSpan={7}><div className="empty-state"><Cloud size={40} /><p>ยังไม่มีข้อมูลสภาพอากาศ</p></div></td></tr>
            )}
            {sorted.map((r) => (
              <tr key={r.id}>
                <td style={{ fontWeight: 500 }}>{formatDate(r.date)}</td>
                <td><span style={{ color: 'var(--warning)', fontWeight: 600 }}>{r.temperature}</span></td>
                <td><span style={{ color: 'var(--info)' }}>{r.humidity}</span></td>
                <td><span style={{ color: 'var(--green)' }}>{r.rainfall}</span></td>
                <td><span style={{ color: 'var(--accent)' }}>{r.soilMoisture}</span></td>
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
              <h3>☁️ บันทึกสภาพอากาศ</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>วันที่</label>
                  <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>อุณหภูมิ (°C) *</label>
                  <input required type="number" step="0.1" placeholder="34" value={form.temperature} onChange={(e) => setForm({ ...form, temperature: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>ความชื้น (%) *</label>
                  <input required type="number" step="0.1" placeholder="70" value={form.humidity} onChange={(e) => setForm({ ...form, humidity: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>ปริมาณฝน (มม.)</label>
                  <input type="number" step="0.1" placeholder="0" value={form.rainfall} onChange={(e) => setForm({ ...form, rainfall: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>ความชื้นดิน (%)</label>
                  <input type="number" step="0.1" placeholder="65" value={form.soilMoisture} onChange={(e) => setForm({ ...form, soilMoisture: e.target.value })} />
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
