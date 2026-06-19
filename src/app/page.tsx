'use client';
import { useMemo, useEffect, useState } from 'react';
import { useLocalStorage } from '@/lib/storage';
import { Plot, WeatherRecord, HarvestRecord, CostRecord, IrrigationRecord } from '@/lib/types';
import { seedPlots, seedWeather, seedHarvest, seedCosts, seedIrrigation, seedFertilizer, seedPests, seedFoliar } from '@/lib/seedData';
import { formatCurrency, formatNumber, todayISO } from '@/lib/utils';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { Trees, Droplets, Thermometer, Package, BadgeDollarSign, TrendingUp, CloudRain, Leaf } from 'lucide-react';

export default function DashboardPage() {
  const [plots, setPlots] = useLocalStorage<Plot[]>('plots', []);
  const [weather] = useLocalStorage<WeatherRecord[]>('weather', []);
  const [harvest] = useLocalStorage<HarvestRecord[]>('harvest', []);
  const [costs] = useLocalStorage<CostRecord[]>('costs', []);
  const [irrigation] = useLocalStorage<IrrigationRecord[]>('irrigation', []);
  const [mounted, setMounted] = useState(false);

  // Seed demo data on first load
  useEffect(() => {
    setMounted(true);
    const hasData = localStorage.getItem('plots');
    if (!hasData) {
      localStorage.setItem('plots', JSON.stringify(seedPlots));
      localStorage.setItem('weather', JSON.stringify(seedWeather));
      localStorage.setItem('harvest', JSON.stringify(seedHarvest));
      localStorage.setItem('costs', JSON.stringify(seedCosts));
      localStorage.setItem('irrigation', JSON.stringify(seedIrrigation));
      localStorage.setItem('fertilizer', JSON.stringify(seedFertilizer));
      localStorage.setItem('pests', JSON.stringify(seedPests));
      localStorage.setItem('foliar', JSON.stringify(seedFoliar));
      window.location.reload();
    }
  }, []);

  const today = todayISO();
  const todayWeather = weather.find((w) => w.date === today) ?? weather[0];

  const totalHarvestWeight = useMemo(() => harvest.reduce((s, h) => s + h.weight, 0), [harvest]);
  const totalHarvestRevenue = useMemo(() => harvest.reduce((s, h) => s + h.totalRevenue, 0), [harvest]);
  const totalCosts = useMemo(() => costs.reduce((s, c) => s + c.amount, 0), [costs]);

  // Monthly rainfall data (last 5 weather records)
  const rainfallData = useMemo(() =>
    [...weather].sort((a, b) => a.date.localeCompare(b.date)).slice(-7).map((w) => ({
      date: w.date.slice(5),
      rain: w.rainfall,
      temp: w.temperature,
    })),
    [weather]
  );

  // Monthly harvest data
  const harvestData = useMemo(() =>
    [...harvest].sort((a, b) => a.date.localeCompare(b.date)).map((h) => ({
      date: h.date.slice(5),
      weight: h.weight,
      revenue: h.totalRevenue / 1000,
    })),
    [harvest]
  );

  // Cost breakdown for pie
  const costByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    costs.forEach((c) => { map[c.category] = (map[c.category] ?? 0) + c.amount; });
    const labels: Record<string, string> = { labor: 'ค่าแรง', fertilizer: 'ปุ๋ย', chemical: 'สารเคมี', fuel: 'น้ำมัน', other: 'อื่นๆ' };
    return Object.entries(map).map(([k, v]) => ({ name: labels[k] ?? k, value: v }));
  }, [costs]);

  const PIE_COLORS = ['#52b788', '#f0b429', '#4cc9f0', '#e84855', '#a8c5b0'];

  const statsCards = [
    {
      icon: <Trees size={20} />, label: 'จำนวนต้นทั้งหมด', value: plots.length, unit: 'ต้น',
      color: 'var(--green)', bg: 'var(--green-dim)',
    },
    {
      icon: <CloudRain size={20} />, label: 'ปริมาณฝนวันนี้', value: todayWeather?.rainfall ?? 0, unit: 'มม.',
      color: 'var(--info)', bg: 'rgba(76,201,240,0.15)',
    },
    {
      icon: <Thermometer size={20} />, label: 'อุณหภูมิ', value: todayWeather?.temperature ?? '—', unit: '°C',
      color: 'var(--warning)', bg: 'rgba(244,162,97,0.15)',
    },
    {
      icon: <Package size={20} />, label: 'ผลผลิตสะสม', value: formatNumber(totalHarvestWeight, 1), unit: 'กก.',
      color: 'var(--accent)', bg: 'var(--accent-dim)',
    },
    {
      icon: <TrendingUp size={20} />, label: 'รายได้รวม', value: formatCurrency(totalHarvestRevenue), unit: '',
      color: '#52b788', bg: 'var(--green-dim)',
    },
    {
      icon: <BadgeDollarSign size={20} />, label: 'ต้นทุนรวม', value: formatCurrency(totalCosts), unit: '',
      color: 'var(--danger)', bg: 'var(--danger-dim)',
    },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
        <p style={{ color: 'var(--text2)', marginBottom: 4 }}>{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ color: p.color }}>{p.name}: {p.value}</p>
        ))}
      </div>
    );
  };

  if (!mounted) return null;

  return (
    <div className="page-enter">
      {/* Header */}
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Leaf size={28} color="var(--green)" />
          <div>
            <h2>แดชบอร์ด</h2>
            <p>ภาพรวมสวนทุเรียน — วันที่ {new Date().toLocaleDateString('th-TH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid">
        {statsCards.map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div className="stat-value" style={{ color: typeof s.value === 'string' && s.value.includes('฿') ? s.color : 'var(--text)' }}>
              {s.value}
            </div>
            {s.unit && <div className="stat-unit">{s.unit}</div>}
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid-2 mb-6">
        {/* Rainfall & Temp */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>อุณหภูมิ & ปริมาณฝน</h3>
            <span style={{ fontSize: 12, color: 'var(--text3)' }}>7 วันล่าสุด</span>
          </div>
          <div className="chart-container">
            <ResponsiveContainer>
              <BarChart data={rainfallData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text2)' }} />
                <Bar yAxisId="left" dataKey="rain" name="ฝน(มม.)" fill="#4cc9f0" radius={[4,4,0,0]} />
                <Bar yAxisId="right" dataKey="temp" name="อุณหภูมิ(°C)" fill="#f0b429" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Harvest */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>ผลผลิต</h3>
            <span style={{ fontSize: 12, color: 'var(--text3)' }}>รายการเก็บเกี่ยว</span>
          </div>
          <div className="chart-container">
            <ResponsiveContainer>
              <LineChart data={harvestData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="date" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text2)' }} />
                <Line yAxisId="left" type="monotone" dataKey="weight" name="น้ำหนัก(กก.)" stroke="#52b788" strokeWidth={2} dot={{ fill: '#52b788' }} />
                <Line yAxisId="right" type="monotone" dataKey="revenue" name="รายได้(พัน฿)" stroke="#f0b429" strokeWidth={2} dot={{ fill: '#f0b429' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid-2">
        {/* Cost Pie */}
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>สัดส่วนต้นทุน</h3>
          <div className="chart-container" style={{ height: 220 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={costByCategory}
                  cx="50%" cy="50%"
                  innerRadius={55} outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: 'var(--text3)' }}
                >
                  {costByCategory.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Weather */}
        <div className="card">
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>สภาพอากาศล่าสุด</h3>
          {weather.slice(0, 5).map((w) => (
            <div key={w.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 13, color: 'var(--text2)' }}>{w.date}</span>
              <div style={{ display: 'flex', gap: 16, fontSize: 13 }}>
                <span style={{ color: 'var(--warning)' }}>🌡️ {w.temperature}°C</span>
                <span style={{ color: 'var(--info)' }}>💧 {w.rainfall}มม.</span>
                <span style={{ color: 'var(--text2)' }}>💦 {w.humidity}%</span>
              </div>
            </div>
          ))}
          {weather.length === 0 && (
            <div className="empty-state"><p>ยังไม่มีข้อมูลสภาพอากาศ</p></div>
          )}
        </div>
      </div>
    </div>
  );
}
