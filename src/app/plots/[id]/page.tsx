'use client';
import { useEffect, useRef, useState } from 'react';
import { useLocalStorage } from '@/lib/storage';
import { Plot } from '@/lib/types';
import { calculateAge, formatDate } from '@/lib/utils';
import { ArrowLeft, QrCode, Printer, MapPin, Calendar, Leaf, Clock } from 'lucide-react';
import Link from 'next/link';
import { use } from 'react';

export default function PlotDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [plots] = useLocalStorage<Plot[]>('plots', []);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const plot = plots.find((p) => p.id === id);

  useEffect(() => {
    if (!plot) return;
    import('qrcode').then((QRCode) => {
      const url = typeof window !== 'undefined' ? `${window.location.origin}/plots/${id}` : `/plots/${id}`;
      QRCode.toDataURL(url, {
        width: 200,
        margin: 2,
        color: { dark: '#1a2f22', light: '#ffffff' },
      }).then(setQrDataUrl);
    });
  }, [plot, id]);

  if (!plot) {
    return (
      <div className="page-enter">
        <Link href="/plots" className="btn btn-ghost mb-4" style={{ display: 'inline-flex' }}>
          <ArrowLeft size={16} /> กลับ
        </Link>
        <div className="empty-state card" style={{ marginTop: 40 }}>
          <MapPin size={48} />
          <p>ไม่พบข้อมูลต้นนี้</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Link href="/plots" className="btn btn-ghost">
          <ArrowLeft size={16} /> กลับ
        </Link>
        <button className="btn btn-ghost" onClick={() => window.print()}>
          <Printer size={16} /> พิมพ์
        </button>
      </div>

      <div className="grid-2">
        {/* Info Card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <div style={{
              width: 56, height: 56,
              background: 'linear-gradient(135deg, var(--primary), var(--teal))',
              borderRadius: 14,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 28, boxShadow: 'var(--shadow-glow)'
            }}>🌳</div>
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 700 }}>{plot.treeCode}</h2>
              <span className="badge badge-yellow">{plot.variety}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { icon: <MapPin size={16} />, label: 'ชื่อแปลง', value: plot.plotName },
              { icon: <Leaf size={16} />, label: 'พันธุ์', value: plot.variety },
              { icon: <Calendar size={16} />, label: 'วันที่ปลูก', value: formatDate(plot.plantingDate) },
              { icon: <Clock size={16} />, label: 'อายุต้น', value: calculateAge(plot.plantingDate) },
            ].map((row, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ color: 'var(--green)', flexShrink: 0 }}>{row.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 2 }}>{row.label}</div>
                  <div style={{ fontWeight: 600 }}>{row.value}</div>
                </div>
              </div>
            ))}
            {plot.notes && (
              <div style={{ padding: '10px 12px', background: 'var(--surface2)', borderRadius: 8, fontSize: 13, color: 'var(--text2)' }}>
                📝 {plot.notes}
              </div>
            )}
          </div>
        </div>

        {/* QR Code Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <QrCode size={20} color="var(--accent)" />
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>QR Code ต้นทุเรียน</h3>
          </div>

          {qrDataUrl ? (
            <div className="qr-wrap">
              <img src={qrDataUrl} alt={`QR Code ${plot.treeCode}`} style={{ width: 200, height: 200 }} />
              <p style={{ textAlign: 'center', fontSize: 12, color: '#555' }}>
                📍 {plot.treeCode} — {plot.variety}<br />
                {plot.plotName}
              </p>
            </div>
          ) : (
            <div style={{ width: 200, height: 200, background: 'var(--surface2)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: 'var(--text3)' }}>กำลังสร้าง QR...</span>
            </div>
          )}

          <p style={{ fontSize: 12, color: 'var(--text3)', textAlign: 'center', marginTop: 12, maxWidth: 220 }}>
            สแกน QR Code เพื่อดูข้อมูลต้นนี้บนมือถือ
          </p>

          {qrDataUrl && (
            <a
              href={qrDataUrl}
              download={`qr-${plot.treeCode}.png`}
              className="btn btn-ghost btn-sm"
              style={{ marginTop: 12 }}
            >
              ⬇️ ดาวน์โหลด QR
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
