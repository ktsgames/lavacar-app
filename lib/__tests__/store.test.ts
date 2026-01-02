import { describe, it, expect, beforeEach, vi } from 'vitest';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock AsyncStorage
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
  },
}));

import {
  getClients,
  saveClient,
  getEmployees,
  saveEmployee,
  getServiceOrders,
  saveServiceOrder,
  getTransactions,
  saveTransaction,
  getSettings,
  saveSettings,
  calculateServicePrice,
  calculateEmployeeCommission,
  calculateDailySummary,
} from '../store';

import { VehicleType, VehicleSize, DirtLevel, Settings } from '../types';

describe('Store - Clients', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (AsyncStorage.getItem as any).mockResolvedValue(null);
    (AsyncStorage.setItem as any).mockResolvedValue(undefined);
  });

  it('should return empty array when no clients exist', async () => {
    const clients = await getClients();
    expect(clients).toEqual([]);
  });

  it('should save a new client', async () => {
    const client = await saveClient({
      name: 'João Silva',
      phone: '(11) 99999-9999',
      plate: 'ABC-1234',
    });

    expect(client).toHaveProperty('id');
    expect(client.name).toBe('João Silva');
    expect(client.phone).toBe('(11) 99999-9999');
    expect(client.plate).toBe('ABC-1234');
    expect(client.totalServices).toBe(0);
    expect(AsyncStorage.setItem).toHaveBeenCalled();
  });
});

describe('Store - Employees', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (AsyncStorage.getItem as any).mockResolvedValue(null);
    (AsyncStorage.setItem as any).mockResolvedValue(undefined);
  });

  it('should return empty array when no employees exist', async () => {
    const employees = await getEmployees();
    expect(employees).toEqual([]);
  });

  it('should save a new employee with percentage commission', async () => {
    const employee = await saveEmployee({
      name: 'Carlos',
      role: 'funcionario',
      commissionType: 'percentual',
      commissionValue: 10,
    });

    expect(employee).toHaveProperty('id');
    expect(employee.name).toBe('Carlos');
    expect(employee.role).toBe('funcionario');
    expect(employee.commissionType).toBe('percentual');
    expect(employee.commissionValue).toBe(10);
    expect(employee.isActive).toBe(true);
  });
});

describe('Store - Service Orders', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (AsyncStorage.getItem as any).mockResolvedValue(null);
    (AsyncStorage.setItem as any).mockResolvedValue(undefined);
  });

  it('should return empty array when no orders exist', async () => {
    const orders = await getServiceOrders();
    expect(orders).toEqual([]);
  });

  it('should save a new service order', async () => {
    const order = await saveServiceOrder({
      clientId: 'client-1',
      clientName: 'João Silva',
      employeeId: 'emp-1',
      employeeName: 'Carlos',
      vehicleType: 'carro',
      vehicleSize: 'medio',
      dirtLevel: 'normal',
      services: [{ serviceId: 'svc-1', serviceName: 'Lavagem Simples', price: 30 }],
      basePrice: 30,
      sizeExtra: 0,
      dirtExtra: 0,
      discount: 0,
      discountReason: '',
      totalPrice: 30,
      serviceStatus: 'pendente',
      paymentStatus: 'pendente',
      startTime: new Date().toISOString(),
    });

    expect(order).toHaveProperty('id');
    expect(order).toHaveProperty('number');
    expect(order.clientName).toBe('João Silva');
    expect(order.totalPrice).toBe(30);
    expect(order.serviceStatus).toBe('pendente');
  });
});

describe('Store - Transactions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (AsyncStorage.getItem as any).mockResolvedValue(null);
    (AsyncStorage.setItem as any).mockResolvedValue(undefined);
  });

  it('should save an income transaction', async () => {
    const transaction = await saveTransaction({
      type: 'entrada',
      category: 'OS Paga',
      description: 'Pagamento OS #0001',
      amount: 50,
    });

    expect(transaction).toHaveProperty('id');
    expect(transaction.type).toBe('entrada');
    expect(transaction.amount).toBe(50);
  });

  it('should save an expense transaction', async () => {
    const transaction = await saveTransaction({
      type: 'saida',
      category: 'Produtos',
      description: 'Compra de shampoo',
      amount: 100,
    });

    expect(transaction).toHaveProperty('id');
    expect(transaction.type).toBe('saida');
    expect(transaction.amount).toBe(100);
  });
});

describe('Store - Settings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (AsyncStorage.getItem as any).mockResolvedValue(null);
    (AsyncStorage.setItem as any).mockResolvedValue(undefined);
  });

  it('should return default settings when none exist', async () => {
    const settings = await getSettings();
    
    expect(settings).toHaveProperty('vehiclePrices');
    expect(settings).toHaveProperty('sizeExtras');
    expect(settings).toHaveProperty('dirtExtras');
    expect(settings).toHaveProperty('loyaltyDiscountPercent');
    expect(settings.loyaltyDiscountPercent).toBe(20);
    expect(settings.loyaltyThreshold).toBe(5);
  });

  it('should save custom settings', async () => {
    const customSettings: Settings = {
      vehiclePrices: {
        moto: 20,
        carro: 40,
        caminhonete: 60,
        van: 70,
        caminhao: 100,
        onibus: 150,
        trator: 120,
        outros: 50,
      },
      sizeExtras: { pequeno: 0, medio: 10, grande: 20 },
      dirtExtras: { leve: 0, normal: 5, pesado: 15 },
      loyaltyDiscountPercent: 25,
      loyaltyThreshold: 10,
      services: [],
      companyName: 'Meu Lava Jato',
      companyPhone: '(11) 1234-5678',
      companyAddress: 'Rua Teste, 123',
    };

    await saveSettings(customSettings);
    expect(AsyncStorage.setItem).toHaveBeenCalled();
  });
});

describe('Store - Price Calculation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock settings
    const mockSettings = JSON.stringify({
      vehiclePrices: {
        moto: 20,
        carro: 40,
        caminhonete: 60,
        van: 70,
        caminhao: 100,
        onibus: 150,
        trator: 120,
        outros: 50,
      },
      sizeExtras: { pequeno: 0, medio: 5, grande: 15 },
      dirtExtras: { leve: 0, normal: 5, pesado: 15 },
      loyaltyDiscountPercent: 20,
      loyaltyThreshold: 5,
      services: [
        { id: 'svc-1', name: 'Lavagem Simples', basePrice: 0 },
        { id: 'svc-2', name: 'Cera', basePrice: 20 },
      ],
      companyName: 'LavaCar',
      companyPhone: '',
      companyAddress: '',
    });
    
    (AsyncStorage.getItem as any).mockImplementation((key: string) => {
      if (key === '@lavacar:settings') return Promise.resolve(mockSettings);
      if (key === '@lavacar:clients') return Promise.resolve(null);
      return Promise.resolve(null);
    });
  });

  it('should calculate base price for car', async () => {
    const result = await calculateServicePrice('carro', 'medio', 'normal', []);
    
    expect(result.basePrice).toBe(40);
    expect(result.sizeExtra).toBe(5);
    expect(result.dirtExtra).toBe(5);
    expect(result.total).toBe(50);
  });

  it('should calculate price with extra services', async () => {
    const result = await calculateServicePrice('carro', 'medio', 'normal', ['svc-2']);
    
    expect(result.basePrice).toBe(40);
    expect(result.servicesTotal).toBe(20);
    expect(result.total).toBe(70);
  });

  it('should calculate price for large dirty truck', async () => {
    const result = await calculateServicePrice('caminhonete', 'grande', 'pesado', []);
    
    expect(result.basePrice).toBe(60);
    expect(result.sizeExtra).toBe(15);
    expect(result.dirtExtra).toBe(15);
    expect(result.total).toBe(90);
  });
});

describe('Store - Daily Summary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    const today = new Date().toISOString().split('T')[0];
    
    const mockOrders = JSON.stringify([
      {
        id: '1',
        number: 1,
        clientId: 'c1',
        clientName: 'João',
        employeeId: 'e1',
        employeeName: 'Carlos',
        vehicleType: 'carro',
        vehicleSize: 'medio',
        dirtLevel: 'normal',
        services: [],
        basePrice: 40,
        sizeExtra: 0,
        dirtExtra: 0,
        discount: 0,
        totalPrice: 40,
        serviceStatus: 'concluido',
        paymentStatus: 'pago',
        createdAt: today + 'T10:00:00.000Z',
      },
      {
        id: '2',
        number: 2,
        clientId: 'c2',
        clientName: 'Maria',
        employeeId: 'e1',
        employeeName: 'Carlos',
        vehicleType: 'carro',
        vehicleSize: 'medio',
        dirtLevel: 'normal',
        services: [],
        basePrice: 40,
        sizeExtra: 0,
        dirtExtra: 0,
        discount: 0,
        totalPrice: 40,
        serviceStatus: 'pendente',
        paymentStatus: 'pendente',
        createdAt: today + 'T11:00:00.000Z',
      },
    ]);
    
    const mockTransactions = JSON.stringify([
      {
        id: 't1',
        type: 'entrada',
        category: 'OS Paga',
        description: 'OS #0001',
        amount: 40,
        createdAt: today + 'T10:30:00.000Z',
      },
      {
        id: 't2',
        type: 'saida',
        category: 'Produtos',
        description: 'Shampoo',
        amount: 20,
        createdAt: today + 'T12:00:00.000Z',
      },
    ]);
    
    (AsyncStorage.getItem as any).mockImplementation((key: string) => {
      if (key === '@lavacar:service_orders') return Promise.resolve(mockOrders);
      if (key === '@lavacar:transactions') return Promise.resolve(mockTransactions);
      return Promise.resolve(null);
    });
  });

  it('should calculate daily summary correctly', async () => {
    const summary = await calculateDailySummary();
    
    expect(summary.revenue).toBe(40);
    expect(summary.expenses).toBe(20);
    expect(summary.profit).toBe(20);
    expect(summary.pendingOS).toBe(1);
    expect(summary.completedOS).toBe(1);
  });
});
