'use client';
import { useState, useMemo } from 'react';
import { useLocalStorage } from '@/lib/storage';
import {
  Plot, WeatherRecord, IrrigationRecord, FertilizerRecord,
  PestRecord, FoliarRecord, HarvestRecord, CostRecord
} from '@/lib/types';
import { formatDate, formatCurrency } from '@/lib/utils';
import { History, Cloud, Droplets, Sprout, Bug, Wind, Package, DollarSign, MapPin, Filter } from 'lucide-react';

type TimelineEvent = {
  id: string;
  date: string;
  type: string;
  title: string;
  detail: string;
  color: string;
  icon: React.ReactNode;
};

const TYPE_META: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  plot: { label: 'แปลงปลูก', color: 'var(--green)', icon: <MapPin size={14} /> },
  weather: { label: 'สภาพอากาศ', color: 'var(--info)', icon: <Cloud size={14} /> },
  irrigation: { label: 'การให้น้ำ', color: '#4cc9f0', icon: <Droplets size={14} /> },
  fertilizer: { label: 'ใส่ปุ๋ย', color: 'var(--accent)', icon: <Sprout size={14} /> },
  pest: { label: 'โรค/แมลง', color: 'var(--danger)', icon: <Bug size={14} /> },
  foliar: { label: 'ฉีดพ่นใบ', color: 'var(--info)', icon: <Wind size={14} /> },
  harvest: { label: 'ผลผลิต', color: 'var(--green)', icon: <Package size={14} /> },
  cost: { label: 'ต้นทุน', color: 'var(--warning)', icon: <DollarSign size={14} /> },
};

export default function HistoryPage() {
  const [plots] = useLocalStorage<Plot[]>('plots', []);
  const [weather] = useLocalStorage<WeatherRecord[]>('weather', []);
  const [irrigation] = useLocalStorage<IrrigationRecord[]>('irrigation', []);
  const [fertilizer] = useLocalStorage<FertilizerRecord[]>('fertilizer', []);
  const [pests] = useLocalStorage<PestRecord[]>('pests', []);
  const [foliar] = useLocalStorage<FoliarRecord[]>('foliar', []);
  const [harvest] = useLocalStorage<HarvestRecord[]>('harvest', []);
  const [costs] = useLocalStorage<CostRecord[]>('costs', []);
  const [filterType, setFilterType] = useState('all');
  const [filterDate, setFilterDate] = useState('');

  const allEvents: TimelineEvent[] = useMemo(() => {
    const events: TimelineEvent[] = [];

    plots.forEach((r) => events.push({
      id: r.id, date: r.plantingDate, type: 'plot',
      title: `ปลูกต้น ${r.treeCode}`,
      detail: `${r.plotName} · พันธุ์ ${r.variety}`,
      color: 'var(--green)', icon: <MapPin size={14} />,
    }));

    weather.forEach((r) => events.push({
      id: r.id, date: r.date, type: 'weather',
      title: `อุณหภูมิ ${r.temperature}°C · ความชื้น ${r.humidity}%`,
      detail: `ฝน ${r.rainfall} มม. · ความชื้นดิน ${r.soilMoisture}%`,
      color: 'var(--info)', icon: <Cloud size={14} />,
    }));

    irrigation.forEach((r) => events.push({
      id: r.id, date: r.date, type: 'irrigation',
      title: `ให้น้ำ ${r.waterAmount.toLocaleString()} ลิตร`,
      detail: `ระยะเวลา ${r.duration} นาที${r.notes ? ' · ' + r.notes : ''}`,
      color: '#4cc9f0', icon: <Droplets size={14} />,
    }));

    fertilizer.forEach((r) => events.push({
      id: r.id, date: r.date, type: 'fertilizer',
      title: `ใส่ปุ๋ย ${r.formula}`,
      detail: `${r.amount} กก. · ${formatCurrency(r.cost)}`,
      color: 'var(--accent)', icon: <Sprout size={14} />,
    }));

    pests.forEach((r) => events.push({
      id: r.id, date: r.date, type: 'pest',
      title: `โรค/แมลง: ${r.symptoms}`,
      detail: `สาร: ${r.chemical} ${r.chemicalAmount} ${r.chemicalUnit}`,
      color: 'var(--danger)', icon: <Bug size={14} />,
    }));

    foliar.forEach((r) => events.push({
      id: r.id, date: r.date, type: 'foliar',
      title: `ฉีดพ่นใบ: ${r.chemical}`,
      detail: `${r.chemicalAmount} ${r.chemicalUnit}${r.notes ? ' · ' + r.notes : ''}`,
      color: 'var(--info)', icon: <Wind size={14} />,
    }));

    harvest.forEach((r) => events.push({
      id: r.id, date: r.date, type: 'harvest',
      title: `เก็บเกี่ยว ${r.count} ผล · ${r.weight} กก.`,
      detail: `เกรด ${r.grade} · ราคา ${formatCurrency(r.pricePerKg)}/กก. · รายได้ ${formatCurrency(r.totalRevenue)}`,
      color: 'var(--green)', icon: <Package size={14} />,
    }));

    costs.forEach((r) => events.push({
      id: r.id, date: r.date, type: 'cost',
      title: `ต้นทุน: ${r.description}`,
      detail: `${formatCurrency(r.amount)}${r.notes ? ' · ' + r.notes : ''}`,
      color: 'var(--warning)', icon: <DollarSign size={14} />,
    }));

    return events
      .filter((e) => filterType === 'all' || e.type === filterType)
      .filter((e) => !filterDate || e.date >= filterDate)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [plots, weather, irrigation, fertilizer, pests, foliar, harvest, costs, filterType, filterDate]);

  // Group by date
  const grouped = useMemo(() => {
    const map: Record<string, TimelineEvent[]> = {};
    allEvents.forEach((e) => {
      const key = e.date;
      map[key] = [...(map[key] ?? []), e];
    });
    return Object.entries(map).sort(([a], [b]) => b.localeCompare(a));
  }, [allEvents]);

  return (
    <div className="page-enter">
      <div className="page-header">
        <h2>📋 ประวัติย้อนหลัง</h2>
        <p>รวมกิจกรรมทั้งหมดในสวน — {allEvents.length} รายการ</p>
      </div>

      {/* Filters */}
      <div className="card mb-6" style={{ padding: '14px 16px' }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <Filter size={16} color="var(--text3)" />
          <button className={`btn btn-sm ${filterType === 'all' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilterType('all')}>
            ทั้งหมด
          </button>
          {Object.entries(TYPE_META).map(([key, meta]) => (
            <button key={key} className={`btn btn-sm ${filterType === key ? 'btn-primary' : 'btn-ghost'}`}
              style={{ display: 'flex', alignItems: 'center', gap: 4, color: filterType === key ? undefined : meta.color }}
              onClick={() => setFilterType(filterType === key ? 'all' : key)}>
              {meta.icon} {meta.label}
            </button>
          ))}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text3)' }}>ตั้งแต่:</span>
            <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)}
              style={{ width: 140, padding: '6px 10px', fontSize: 13 }} />
          </div>
        </div>
      </div>

      {/* Timeline */}
      {grouped.length === 0 ? (
        <div className="empty-state card">
          <History size={48} />
          <p>ไม่พบข้อมูลในช่วงที่เลือก</p>
        </div>
      ) : (
        <div className="timeline">
          {grouped.map(([date, events]) => (
            <div key={date} style={{ marginBottom: 24 }}>
              {/* Date header */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                marginBottom: 12, position: 'relative', left: '-24px',
              }}>
                <div style={{
                  background: 'var(--primary)', color: '#fff',
                  padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}>
                  {formatDate(date)}
                </div>
                <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              </div>

              {/* Events for this date */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {events.map((event) => (
                  <div key={event.id} className="timeline-item">
                    <div className="timeline-dot" style={{ background: event.color }} />
                    <div className="timeline-card">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={{ color: event.color, display: 'flex', alignItems: 'center' }}>{event.icon}</span>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{event.title}</span>
                        <span className="badge" style={{ background: `${event.color}20`, color: event.color, fontSize: 10, marginLeft: 'auto' }}>
                          {TYPE_META[event.type]?.label}
                        </span>
                      </div>
                      <p style={{ fontSize: 12, color: 'var(--text3)', paddingLeft: 22 }}>{event.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
