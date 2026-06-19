// ─── Data Types for Durian Smart Farm ───────────────────────────────────────

export interface Plot {
  id: string;
  plotName: string;        // ชื่อแปลง
  treeCode: string;        // รหัสต้น
  variety: string;         // พันธุ์
  plantingDate: string;    // วันที่ปลูก (ISO date)
  notes?: string;
  createdAt: string;
}

export interface WeatherRecord {
  id: string;
  date: string;
  temperature: number;     // °C
  humidity: number;        // %
  rainfall: number;        // mm
  soilMoisture: number;    // %
  notes?: string;
  createdAt: string;
}

export interface IrrigationRecord {
  id: string;
  date: string;
  duration: number;        // minutes
  waterAmount: number;     // liters
  plotId?: string;
  notes?: string;
  createdAt: string;
}

export interface FertilizerRecord {
  id: string;
  date: string;
  formula: string;         // สูตรปุ๋ย
  amount: number;          // kg
  cost: number;            // ฿
  plotId?: string;
  notes?: string;
  createdAt: string;
}

export interface PestRecord {
  id: string;
  date: string;
  symptoms: string;        // อาการ
  treatment: string;       // วิธีแก้ไข
  chemical: string;        // สารที่ใช้
  chemicalAmount: number;  // ปริมาณสาร (ml/g)
  chemicalUnit: string;    // ml or g
  plotId?: string;
  notes?: string;
  createdAt: string;
}

export interface FoliarRecord {
  id: string;
  date: string;
  chemical: string;        // สารที่ใช้
  chemicalAmount: number;  // ปริมาณ
  chemicalUnit: string;    // ml or g or L
  plotId?: string;
  notes?: string;
  createdAt: string;
}

export interface HarvestRecord {
  id: string;
  date: string;
  count: number;           // จำนวนผล
  weight: number;          // น้ำหนัก (kg)
  grade: 'A' | 'B' | 'C'; // เกรด
  pricePerKg: number;      // ราคาต่อกก (฿)
  totalRevenue: number;    // รายได้รวม
  plotId?: string;
  notes?: string;
  createdAt: string;
}

export interface CostRecord {
  id: string;
  date: string;
  category: 'labor' | 'fertilizer' | 'chemical' | 'fuel' | 'other';
  description: string;
  amount: number;          // ฿
  notes?: string;
  createdAt: string;
}

export type ActivityType =
  | 'weather'
  | 'irrigation'
  | 'fertilizer'
  | 'pest'
  | 'foliar'
  | 'harvest'
  | 'cost'
  | 'plot';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  date: string;
  title: string;
  description: string;
  createdAt: string;
}
