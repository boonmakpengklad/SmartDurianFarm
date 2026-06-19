'use client';
import { useState, useRef, useEffect } from 'react';
import { useLocalStorage, addRecord, deleteRecord } from '@/lib/storage';
import { Plot } from '@/lib/types';
import { calculateAge, formatDate, todayISO } from '@/lib/utils';
import { MapPin, Plus, Search, QrCode, Trash2, Eye, X, Printer } from 'lucide-react';
import Link from 'next/link';

const VARIETIES = ['หมอนทอง', 'ชะนี', 'กระดุม', 'พวงมณี', 'ก้านยาว', 'อื่นๆ'];

export default function PlotsPage() {
  const [plots, setPlots] = useLocalStorage<Plot[]>('plots', []);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ plotName: '', treeCode: '', variety: 'หมอนทอง', plantingDate: todayISO(), notes: '' });

  const filtered = plots.filter(
    (p) =>
      p.treeCode.toLowerCase().includes(search.toLowerCase()) ||
      p.plotName.toLowerCase().includes(search.toLowerCase()) ||
      p.variety.toLowerCase().includes(search.toLowerCase())
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPlots((prev) => addRecord(prev, form));
    setForm({ plotName: '', treeCode: '', variety: 'หมอนทอง', plantingDate: todayISO(), notes: '' });
    setShowModal(false);
  }

  function handleDelete(id: string) {
    if (confirm('ลบข้อมูลต้นนี้?')) setPlots((prev) => deleteRecord(prev, id));
  }

  const plotGroups = filtered.reduce<Record<string, Plot[]>>((acc, p) => {
    acc[p.plotName] = [...(acc[p.plotName] ?? []), p];
    return acc;
  }, {});

  return (
    <div className="page-enter">
      <div className="page-header flex justify-between items-center" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>🌳 แปลงปลูก</h2>
          <p>จัดการข้อมูลต้นทุเรียนทั้งหมด — {plots.length} ต้น</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> เพิ่มต้น
        </button>
      </div>

      {/* Search */}
      <div className="search-bar">
        <div className="search-input-wrap">
          <Search size={16} />
          <input
            placeholder="ค้นหารหัสต้น, ชื่อแปลง, พันธุ์..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Summary cards */}
      <div className="stat-grid mb-6">
        {Object.entries(plotGroups).map(([name, trees]) => (
          <div key={name} className="stat-card">
            <div className="stat-icon" style={{ background: 'var(--green-dim)', color: 'var(--green)' }}>
              <MapPin size={20} />
            </div>
            <div className="stat-value">{trees.length}</div>
            <div className="stat-unit">ต้น</div>
            <div className="stat-label">{name}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>รหัสต้น</th>
              <th>ชื่อแปลง</th>
              <th>พันธุ์</th>
              <th>วันที่ปลูก</th>
              <th>อายุ</th>
              <th>หมายเหตุ</th>
              <th>การจัดการ</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7}>
                  <div className="empty-state">
                    <MapPin size={40} />
                    <p>ยังไม่มีข้อมูลต้นทุเรียน</p>
                  </div>
                </td>
              </tr>
            )}
            {filtered.map((p) => (
              <tr key={p.id}>
                <td>
                  <span className="badge badge-green" style={{ fontFamily: 'monospace' }}>{p.treeCode}</span>
                </td>
                <td>{p.plotName}</td>
                <td>
                  <span className="badge badge-yellow">{p.variety}</span>
                </td>
                <td style={{ color: 'var(--text2)', fontSize: 13 }}>{formatDate(p.plantingDate)}</td>
                <td style={{ color: 'var(--green)', fontWeight: 600 }}>{calculateAge(p.plantingDate)}</td>
                <td style={{ color: 'var(--text3)', fontSize: 13 }}>{p.notes || '—'}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Link href={`/plots/${p.id}`} className="btn btn-ghost btn-sm btn-icon" title="ดูรายละเอียด">
                      <Eye size={14} />
                    </Link>
                    <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(p.id)} title="ลบ">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>➕ เพิ่มต้นทุเรียน</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>ชื่อแปลง *</label>
                  <input required placeholder="เช่น แปลง A" value={form.plotName}
                    onChange={(e) => setForm({ ...form, plotName: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>รหัสต้น *</label>
                  <input required placeholder="เช่น A-001" value={form.treeCode}
                    onChange={(e) => setForm({ ...form, treeCode: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>พันธุ์</label>
                  <select value={form.variety} onChange={(e) => setForm({ ...form, variety: e.target.value })}>
                    {VARIETIES.map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>วันที่ปลูก</label>
                  <input type="date" value={form.plantingDate}
                    onChange={(e) => setForm({ ...form, plantingDate: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>หมายเหตุ</label>
                <textarea placeholder="บันทึกเพิ่มเติม..." value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })} />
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
