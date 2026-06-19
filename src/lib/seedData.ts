import {
  Plot, WeatherRecord, IrrigationRecord, FertilizerRecord,
  PestRecord, FoliarRecord, HarvestRecord, CostRecord
} from './types';
import { generateId } from './storage';

function id() { return generateId(); }
const now = new Date().toISOString();

export const seedPlots: Plot[] = [
  { id: id(), plotName: 'แปลง A', treeCode: 'A-001', variety: 'หมอนทอง', plantingDate: '2020-03-15', notes: 'ต้นสมบูรณ์ดี', createdAt: now },
  { id: id(), plotName: 'แปลง A', treeCode: 'A-002', variety: 'หมอนทอง', plantingDate: '2020-03-15', notes: '', createdAt: now },
  { id: id(), plotName: 'แปลง A', treeCode: 'A-003', variety: 'ชะนี', plantingDate: '2021-06-10', notes: '', createdAt: now },
  { id: id(), plotName: 'แปลง B', treeCode: 'B-001', variety: 'กระดุม', plantingDate: '2019-11-01', notes: 'ออกผลดี', createdAt: now },
  { id: id(), plotName: 'แปลง B', treeCode: 'B-002', variety: 'หมอนทอง', plantingDate: '2019-11-01', notes: '', createdAt: now },
  { id: id(), plotName: 'แปลง C', treeCode: 'C-001', variety: 'พวงมณี', plantingDate: '2022-02-20', notes: 'ต้นอ่อน', createdAt: now },
];

export const seedWeather: WeatherRecord[] = [
  { id: id(), date: '2026-06-19', temperature: 34, humidity: 72, rainfall: 12.5, soilMoisture: 65, createdAt: now },
  { id: id(), date: '2026-06-18', temperature: 33, humidity: 68, rainfall: 0, soilMoisture: 58, createdAt: now },
  { id: id(), date: '2026-06-17', temperature: 31, humidity: 80, rainfall: 25.3, soilMoisture: 75, createdAt: now },
  { id: id(), date: '2026-06-16', temperature: 29, humidity: 85, rainfall: 38.0, soilMoisture: 82, createdAt: now },
  { id: id(), date: '2026-06-15', temperature: 32, humidity: 70, rainfall: 5.2, soilMoisture: 62, createdAt: now },
];

export const seedIrrigation: IrrigationRecord[] = [
  { id: id(), date: '2026-06-19', duration: 45, waterAmount: 1200, notes: 'รดน้ำแปลง A', createdAt: now },
  { id: id(), date: '2026-06-17', duration: 60, waterAmount: 1600, notes: 'รดน้ำแปลง B และ C', createdAt: now },
  { id: id(), date: '2026-06-14', duration: 30, waterAmount: 800, notes: 'รดน้ำแปลง A', createdAt: now },
];

export const seedFertilizer: FertilizerRecord[] = [
  { id: id(), date: '2026-06-10', formula: '15-15-15', amount: 50, cost: 1250, notes: 'ใส่ปุ๋ยทุกต้น', createdAt: now },
  { id: id(), date: '2026-05-20', formula: '46-0-0 ยูเรีย', amount: 30, cost: 650, notes: '', createdAt: now },
  { id: id(), date: '2026-04-15', formula: '0-0-60 โพแทสเซียม', amount: 20, cost: 800, notes: 'เสริมโพแทส', createdAt: now },
];

export const seedPests: PestRecord[] = [
  { id: id(), date: '2026-06-05', symptoms: 'ใบไหม้ขอบใบ', treatment: 'ตัดใบที่เป็นโรคออก ฉีดสารป้องกัน', chemical: 'มาเน็บ', chemicalAmount: 30, chemicalUnit: 'g', notes: '', createdAt: now },
  { id: id(), date: '2026-05-28', symptoms: 'เพลี้ยไฟระบาด', treatment: 'ฉีดสารฆ่าแมลง', chemical: 'อิมิดาคลอพริด', chemicalAmount: 20, chemicalUnit: 'ml', notes: 'ระบาดหนักแปลง B', createdAt: now },
];

export const seedFoliar: FoliarRecord[] = [
  { id: id(), date: '2026-06-12', chemical: 'แคลเซียมโบรอน', chemicalAmount: 50, chemicalUnit: 'ml', notes: 'ฉีดพ่นทั้งสวน', createdAt: now },
  { id: id(), date: '2026-05-30', chemical: 'ธาตุอาหารเสริม 0-52-34', chemicalAmount: 100, chemicalUnit: 'g', notes: '', createdAt: now },
];

export const seedHarvest: HarvestRecord[] = [
  { id: id(), date: '2026-06-01', count: 85, weight: 280.5, grade: 'A', pricePerKg: 150, totalRevenue: 42075, notes: 'แปลง A และ B', createdAt: now },
  { id: id(), date: '2026-04-15', count: 62, weight: 195.0, grade: 'B', pricePerKg: 120, totalRevenue: 23400, notes: 'แปลง B', createdAt: now },
  { id: id(), date: '2026-02-20', count: 110, weight: 340.0, grade: 'A', pricePerKg: 160, totalRevenue: 54400, notes: 'แปลงทุกแปลง', createdAt: now },
];

export const seedCosts: CostRecord[] = [
  { id: id(), date: '2026-06-15', category: 'labor', description: 'ค่าแรงดูแลสวน', amount: 3000, notes: '', createdAt: now },
  { id: id(), date: '2026-06-10', category: 'fertilizer', description: 'ซื้อปุ๋ย 15-15-15', amount: 1250, notes: '', createdAt: now },
  { id: id(), date: '2026-06-05', category: 'chemical', description: 'ยาฆ่าแมลง-สารป้องกันโรค', amount: 850, notes: '', createdAt: now },
  { id: id(), date: '2026-06-01', category: 'fuel', description: 'น้ำมันรถไถ', amount: 600, notes: '', createdAt: now },
  { id: id(), date: '2026-05-25', category: 'labor', description: 'ค่าแรงเก็บเกี่ยว', amount: 2500, notes: '', createdAt: now },
  { id: id(), date: '2026-05-20', category: 'other', description: 'ค่าบำรุงรักษาอุปกรณ์', amount: 450, notes: '', createdAt: now },
];
