
export interface CompanyInfo {
  name: string;
  address: string;
  gstin: string;
  logo?: string;
  email?: string;
  phone?: string;
}

export interface Customer {
  id: string;
  name: string;
  address: string;
  gstin: string;
  state: string;
  stateCode: string;
}

export interface Product {
  id: string;
  name: string;
  hsn: string;
  rate: number;
  unit: string;
  gstPercent: number;
}

export interface InvoiceItem {
  id: string;
  productId: string;
  description: string;
  hsn: string;
  qty: number;
  rate: number;
  amount: number;
  gstPercent: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
}

export interface Invoice {
  invoiceNo: string;
  date: string;
  customer: Customer | null;
  items: InvoiceItem[];
  reverseCharge: boolean;
  placeOfSupply: string;
}

export type AppView = 'DASHBOARD' | 'MASTER_COMPANY' | 'MASTER_CUSTOMERS' | 'MASTER_PRODUCTS' | 'CREATE_INVOICE' | 'VIEW_INVOICE';
