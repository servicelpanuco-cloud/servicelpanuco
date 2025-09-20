
export type RepairStatus = 'Pendiente' | 'En Proceso' | 'Esperando Pieza' | 'Listo para Retirar' | 'Entregado' | 'Cancelado';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
}

export interface Part {
  id: string;
  name: string;
  price: number;
}

export interface RepairOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deviceType: string;
  deviceBrand: string;
  deviceModel: string;
  problemReported: string;
  problemDetails?: string;
  technicianDiagnosis?: string;
  status: RepairStatus;
  createdAt: string;
  updatedAt: string;
  deliveryDate?: string;
  notes?: string;
  price?: number;
  paymentStatus?: 'Pagado' | 'Pendiente';
  paymentMethod?: 'Efectivo' | 'Tarjeta' | 'Transferencia' | 'Otro';
  paymentReference?: string;
  parts?: Part[];
}

export interface DeviceData {
  [deviceType: string]: {
    [brand: string]: {
      [model: string]: string[];
    };
  };
}

export interface ProblemCategoryData {
  [category: string]: string[];
}

export interface CompanySettings {
  name: string;
  logoDataUrl: string;
  phone: string;
  email: string;
  address: string;
  credits: string;
  companyDescription?: string;
}
