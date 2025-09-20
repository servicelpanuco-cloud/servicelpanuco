
import { type RepairOrder, type DeviceData, type Customer, type ProblemCategoryData, type CompanySettings } from '@/lib/types';

export const initialDeviceData: DeviceData = {
  "Celular": {
    "Samsung": {
      "Galaxy S20": ["Pantalla rota", "No enciende", "Carga lento", "Botones dañados", "Cámaras fallando", "Otro..."],
      "Galaxy S21": ["Pantalla rota", "No enciende", "Carga lento", "Batería dura poco", "Cámaras fallando", "Otro..."],
      "Galaxy A52": ["Pantalla rota", "Pin de carga", "No enciende", "Cámaras fallando", "Otro..."],
    },
    "Apple": {
      "iPhone 12": ["Pantalla rota", "Batería", "Face ID no funciona", "No enciende", "Otro..."],
      "iPhone 13": ["Pantalla rota", "Batería", "Face ID no funciona", "Cámaras traseras", "Otro..."],
      "iPhone 14": ["Pantalla rota", "Batería", "Problemas de cobertura", "Cámaras", "Otro..."],
    },
    "Xiaomi": {
        "Redmi Note 10": ["Pantalla rota", "No carga", "Se reinicia solo", "Cámara no enfoca", "Otro..."],
        "Mi 11 Lite": ["Pantalla rota", "Batería se descarga rápido", "Problemas de software", "Otro..."],
    }
  },
  "Tablet": {
    "Apple": {
      "iPad Air": ["Pantalla rota", "No carga", "Botón Home no funciona", "Otro..."],
      "iPad Pro": ["Pantalla rota", "No enciende", "Apple Pencil no conecta", "Otro..."],
    },
    "Samsung": {
      "Galaxy Tab S7": ["Pantalla rota", "Batería", "S-Pen no detectado", "Otro..."],
      "Galaxy Tab A8": ["Pantalla rota", "No carga", "Lentitud", "Otro..."],
    }
  },
  "Computadora": {
    "Dell": {
        "XPS 15": ["Teclado no funciona", "Pantalla azul", "No enciende", "Batería", "Otro..."],
        "Inspiron 15": ["Lenta", "Virus", "Cambio de disco duro a SSD", "No da video", "Otro..."]
    },
    "HP": {
        "Pavilion": ["Sobrecalentamiento", "Teclado", "Cambio de pasta térmica", "Formateo", "Otro..."],
        "Spectre x360": ["Pantalla táctil no responde", "Bisagras rotas", "Batería", "Otro..."]
    }
  }
};

export const initialProblemCategories: ProblemCategoryData = {
  "Pantalla": ["Pantalla rota", "No da video", "Manchas en pantalla", "Líneas en pantalla", "Otro..."],
  "Batería y Carga": ["No carga", "Carga lento", "Batería dura poco", "Pin de carga dañado", "Otro..."],
  "Software": ["Se reinicia solo", "Lento", "Virus", "Formateo", "No pasa del logo", "Otro..."],
  "Componentes": ["No enciende", "Botones dañados", "Cámaras fallando", "Teclado no funciona", "No da audio", "Otro..."],
  "Otros": ["Sobrecalentamiento", "Bisagras rotas", "Cambio de pasta térmica", "Otro..."]
};

export const initialCustomers: Customer[] = [
    { id: '1', name: 'Juan Pérez', phone: '555-1234', email: 'juan.perez@example.com' },
    { id: '2', name: 'Maria Garcia', phone: '555-5678', email: 'maria.garcia@example.com' },
];

export const initialRepairOrders: RepairOrder[] = [
  {
    id: 'T-001',
    customerName: 'Juan Pérez',
    customerPhone: '555-1234',
    customerEmail: 'juan.perez@example.com',
    deviceType: 'Celular',
    deviceBrand: 'Apple',
    deviceModel: 'iPhone 13',
    problemReported: 'Pantalla rota',
    status: 'Listo para Retirar',
    createdAt: new Date(new Date().setDate(new Date().getDate()-5)).toISOString(),
    updatedAt: new Date(new Date().setDate(new Date().getDate()-1)).toISOString(),
    technicianDiagnosis: 'Requiere cambio de módulo de pantalla completo.',
    price: 250,
    paymentStatus: 'Pagado',
    paymentMethod: 'Tarjeta',
    paymentReference: '**** **** **** 1234',
  },
  {
    id: 'T-002',
    customerName: 'Maria Garcia',
    customerPhone: '555-5678',
    customerEmail: 'maria.garcia@example.com',
    deviceType: 'Celular',
    deviceBrand: 'Samsung',
    deviceModel: 'Galaxy S21',
    problemReported: 'Batería dura poco',
    status: 'En Proceso',
    createdAt: new Date(new Date().setDate(new Date().getDate()-2)).toISOString(),
    updatedAt: new Date(new Date().setDate(new Date().getDate()-0)).toISOString(),
    technicianDiagnosis: 'La batería tiene un 80% de vida útil. Se recomienda cambio.',
    price: 80,
    paymentStatus: 'Pendiente',
  },
  {
    id: 'T-003',
    customerName: 'Carlos Sanchez',
    customerPhone: '555-8765',
    customerEmail: 'carlos.sanchez@example.com',
    deviceType: 'Computadora',
    deviceBrand: 'Dell',
    deviceModel: 'XPS 15',
    problemReported: 'Pantalla azul',
    status: 'Pendiente',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    price: 150,
    paymentStatus: 'Pendiente',
  },
];

export const initialCompanySettings: CompanySettings = {
    name: 'Servicel',
    logoDataUrl: '', // Default logo path removed
    phone: '528332892730',
    email: 'contacto@servicel.com',
    address: 'Av. Principal 123, Centro, 12345',
    credits: 'Creado por: CONCEPTOS AI MX- PANUCO VER. 2025 - 52 833 289 2730',
};
