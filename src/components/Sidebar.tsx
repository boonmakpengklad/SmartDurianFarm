'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, MapPin, Cloud, Droplets, Sprout,
  Bug, Wind, Package, DollarSign, History, Leaf
} from 'lucide-react';

const navItems = [
  { href: '/', icon: LayoutDashboard, label: 'แดชบอร์ด' },
  { href: '/plots', icon: MapPin, label: 'แปลงปลูก' },
  { href: '/weather', icon: Cloud, label: 'สภาพอากาศ' },
  { href: '/irrigation', icon: Droplets, label: 'การให้น้ำ' },
  { href: '/fertilizer', icon: Sprout, label: 'การใส่ปุ๋ย' },
  { href: '/pests', icon: Bug, label: 'โรคและแมลง' },
  { href: '/foliar', icon: Wind, label: 'ฉีดพ่นทางใบ' },
  { href: '/harvest', icon: Package, label: 'ผลผลิต' },
  { href: '/costs', icon: DollarSign, label: 'ต้นทุน' },
  { href: '/history', icon: History, label: 'ประวัติย้อนหลัง' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* ── Desktop Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">🌿</div>
          <div className="logo-text">
            <h1>Durian Smart</h1>
            <span>Farm Management</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">เมนูหลัก</div>
          {navItems.slice(0, 2).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href)) ? 'active' : ''}`}
            >
              <item.icon className="nav-icon" />
              {item.label}
            </Link>
          ))}

          <div className="nav-section-label">การจัดการ</div>
          {navItems.slice(2, 7).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${pathname === item.href || pathname.startsWith(item.href) ? 'active' : ''}`}
            >
              <item.icon className="nav-icon" />
              {item.label}
            </Link>
          ))}

          <div className="nav-section-label">รายงาน</div>
          {navItems.slice(7).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${pathname === item.href || pathname.startsWith(item.href) ? 'active' : ''}`}
            >
              <item.icon className="nav-icon" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text3)', fontSize: '12px' }}>
            <Leaf size={14} color="var(--green)" />
            <span>Durian Smart Farm v1.0</span>
          </div>
        </div>
      </aside>

      {/* ── Mobile Bottom Nav ── */}
      <nav className="bottom-nav">
        <div className="bottom-nav-inner">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`bottom-nav-item ${pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href)) ? 'active' : ''}`}
            >
              <item.icon />
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
