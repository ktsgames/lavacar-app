import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Client,
  Employee,
  ServiceOrder,
  Transaction,
  Bill,
  Appointment,
  Settings,
  Goal,
  Service,
  VehicleType,
  VehicleSize,
  DirtLevel,
} from './types';

// Chaves do AsyncStorage
const STORAGE_KEYS = {
  CLIENTS: '@lavacar:clients',
  EMPLOYEES: '@lavacar:employees',
  SERVICE_ORDERS: '@lavacar:service_orders',
  TRANSACTIONS: '@lavacar:transactions',
  BILLS: '@lavacar:bills',
  APPOINTMENTS: '@lavacar:appointments',
  SETTINGS: '@lavacar:settings',
  GOALS: '@lavacar:goals',
  OS_COUNTER: '@lavacar:os_counter',
};

// Configurações padrão
const DEFAULT_SERVICES: Service[] = [
  { id: '1', name: 'Lavagem Externa', basePrice: 30, isExtra: false },
  { id: '2', name: 'Lavagem Interna', basePrice: 25, isExtra: false },
  { id: '3', name: 'Polimento', basePrice: 80, isExtra: true },
  { id: '4', name: 'Enceramento', basePrice: 60, isExtra: true },
  { id: '5', name: 'Higienização de Bancos', basePrice: 100, isExtra: true },
  { id: '6', name: 'Limpeza de Motor', basePrice: 50, isExtra: true },
];

const DEFAULT_VEHICLE_PRICES: Record<VehicleType, number> = {
  moto: 15,
  carro: 30,
  caminhonete: 45,
  van: 50,
  caminhao: 100,
  onibus: 150,
  trator: 120,
  outros: 40,
};

const DEFAULT_SIZE_EXTRAS: Record<VehicleSize, number> = {
  pequeno: 0,
  medio: 10,
  grande: 20,
};

const DEFAULT_DIRT_EXTRAS: Record<DirtLevel, number> = {
  leve: 0,
  normal: 5,
  pesado: 15,
};

const DEFAULT_SETTINGS: Settings = {
  vehiclePrices: DEFAULT_VEHICLE_PRICES,
  sizeExtras: DEFAULT_SIZE_EXTRAS,
  dirtExtras: DEFAULT_DIRT_EXTRAS,
  loyaltyDiscountPercent: 20,
  loyaltyThreshold: 5,
  services: DEFAULT_SERVICES,
  companyName: 'LavaCar',
  companyPhone: '',
  companyAddress: '',
};

// Funções auxiliares
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

const getToday = (): string => {
  return new Date().toISOString().split('T')[0];
};

// ============ SETTINGS ============
export const getSettings = async (): Promise<Settings> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (data) {
      return JSON.parse(data);
    }
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    return DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = async (settings: Settings): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
};

// ============ CLIENTS ============
export const getClients = async (): Promise<Client[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CLIENTS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveClient = async (client: Omit<Client, 'id' | 'totalServices' | 'createdAt'>): Promise<Client> => {
  const clients = await getClients();
  const newClient: Client = {
    ...client,
    id: generateId(),
    totalServices: 0,
    createdAt: new Date().toISOString(),
  };
  clients.push(newClient);
  await AsyncStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
  return newClient;
};

export const updateClient = async (id: string, updates: Partial<Client>): Promise<Client | null> => {
  const clients = await getClients();
  const index = clients.findIndex(c => c.id === id);
  if (index === -1) return null;
  clients[index] = { ...clients[index], ...updates };
  await AsyncStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
  return clients[index];
};

export const deleteClient = async (id: string): Promise<void> => {
  const clients = await getClients();
  const filtered = clients.filter(c => c.id !== id);
  await AsyncStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(filtered));
};

export const incrementClientServices = async (clientId: string): Promise<void> => {
  const clients = await getClients();
  const index = clients.findIndex(c => c.id === clientId);
  if (index !== -1) {
    clients[index].totalServices += 1;
    await AsyncStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
  }
};

// ============ EMPLOYEES ============
export const getEmployees = async (): Promise<Employee[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.EMPLOYEES);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveEmployee = async (employee: Omit<Employee, 'id' | 'isActive' | 'createdAt'>): Promise<Employee> => {
  const employees = await getEmployees();
  const newEmployee: Employee = {
    ...employee,
    id: generateId(),
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  employees.push(newEmployee);
  await AsyncStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
  return newEmployee;
};

export const updateEmployee = async (id: string, updates: Partial<Employee>): Promise<Employee | null> => {
  const employees = await getEmployees();
  const index = employees.findIndex(e => e.id === id);
  if (index === -1) return null;
  employees[index] = { ...employees[index], ...updates };
  await AsyncStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
  return employees[index];
};

export const deleteEmployee = async (id: string): Promise<void> => {
  const employees = await getEmployees();
  const filtered = employees.filter(e => e.id !== id);
  await AsyncStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(filtered));
};

// ============ SERVICE ORDERS ============
export const getNextOSNumber = async (): Promise<number> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.OS_COUNTER);
    const counter = data ? parseInt(data, 10) : 0;
    const next = counter + 1;
    await AsyncStorage.setItem(STORAGE_KEYS.OS_COUNTER, next.toString());
    return next;
  } catch {
    return 1;
  }
};

export const getServiceOrders = async (): Promise<ServiceOrder[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SERVICE_ORDERS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const getServiceOrdersByDate = async (date: string): Promise<ServiceOrder[]> => {
  const orders = await getServiceOrders();
  return orders.filter(o => o.createdAt.startsWith(date));
};

export const getServiceOrdersByClient = async (clientId: string): Promise<ServiceOrder[]> => {
  const orders = await getServiceOrders();
  return orders.filter(o => o.clientId === clientId);
};

export const saveServiceOrder = async (
  order: Omit<ServiceOrder, 'id' | 'number' | 'createdAt' | 'updatedAt'>
): Promise<ServiceOrder> => {
  const orders = await getServiceOrders();
  const number = await getNextOSNumber();
  const now = new Date().toISOString();
  const newOrder: ServiceOrder = {
    ...order,
    id: generateId(),
    number,
    createdAt: now,
    updatedAt: now,
  };
  orders.push(newOrder);
  await AsyncStorage.setItem(STORAGE_KEYS.SERVICE_ORDERS, JSON.stringify(orders));
  
  // Incrementar contador de serviços do cliente
  await incrementClientServices(order.clientId);
  
  return newOrder;
};

export const updateServiceOrder = async (id: string, updates: Partial<ServiceOrder>): Promise<ServiceOrder | null> => {
  const orders = await getServiceOrders();
  const index = orders.findIndex(o => o.id === id);
  if (index === -1) return null;
  orders[index] = { 
    ...orders[index], 
    ...updates, 
    updatedAt: new Date().toISOString() 
  };
  await AsyncStorage.setItem(STORAGE_KEYS.SERVICE_ORDERS, JSON.stringify(orders));
  return orders[index];
};

export const deleteServiceOrder = async (id: string): Promise<void> => {
  const orders = await getServiceOrders();
  const filtered = orders.filter(o => o.id !== id);
  await AsyncStorage.setItem(STORAGE_KEYS.SERVICE_ORDERS, JSON.stringify(filtered));
};

// ============ TRANSACTIONS ============
export const getTransactions = async (): Promise<Transaction[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const getTransactionsByDate = async (date: string): Promise<Transaction[]> => {
  const transactions = await getTransactions();
  return transactions.filter(t => t.createdAt.startsWith(date));
};

export const getTransactionsByPeriod = async (startDate: string, endDate: string): Promise<Transaction[]> => {
  const transactions = await getTransactions();
  return transactions.filter(t => {
    const date = t.createdAt.split('T')[0];
    return date >= startDate && date <= endDate;
  });
};

export const saveTransaction = async (
  transaction: Omit<Transaction, 'id' | 'createdAt'>
): Promise<Transaction> => {
  const transactions = await getTransactions();
  const newTransaction: Transaction = {
    ...transaction,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  transactions.push(newTransaction);
  await AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  return newTransaction;
};

export const deleteTransaction = async (id: string): Promise<void> => {
  const transactions = await getTransactions();
  const filtered = transactions.filter(t => t.id !== id);
  await AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(filtered));
};

// ============ BILLS ============
export const getBills = async (): Promise<Bill[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.BILLS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveBill = async (bill: Omit<Bill, 'id' | 'isPaid' | 'createdAt'>): Promise<Bill> => {
  const bills = await getBills();
  const newBill: Bill = {
    ...bill,
    id: generateId(),
    isPaid: false,
    createdAt: new Date().toISOString(),
  };
  bills.push(newBill);
  await AsyncStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(bills));
  return newBill;
};

export const updateBill = async (id: string, updates: Partial<Bill>): Promise<Bill | null> => {
  const bills = await getBills();
  const index = bills.findIndex(b => b.id === id);
  if (index === -1) return null;
  bills[index] = { ...bills[index], ...updates };
  await AsyncStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(bills));
  return bills[index];
};

export const deleteBill = async (id: string): Promise<void> => {
  const bills = await getBills();
  const filtered = bills.filter(b => b.id !== id);
  await AsyncStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(filtered));
};

// ============ APPOINTMENTS ============
export const getAppointments = async (): Promise<Appointment[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.APPOINTMENTS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const getAppointmentsByDate = async (date: string): Promise<Appointment[]> => {
  const appointments = await getAppointments();
  return appointments.filter(a => a.scheduledDate === date);
};

export const saveAppointment = async (
  appointment: Omit<Appointment, 'id' | 'isConfirmed' | 'createdAt'>
): Promise<Appointment> => {
  const appointments = await getAppointments();
  const newAppointment: Appointment = {
    ...appointment,
    id: generateId(),
    isConfirmed: false,
    createdAt: new Date().toISOString(),
  };
  appointments.push(newAppointment);
  await AsyncStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
  return newAppointment;
};

export const updateAppointment = async (id: string, updates: Partial<Appointment>): Promise<Appointment | null> => {
  const appointments = await getAppointments();
  const index = appointments.findIndex(a => a.id === id);
  if (index === -1) return null;
  appointments[index] = { ...appointments[index], ...updates };
  await AsyncStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments));
  return appointments[index];
};

export const deleteAppointment = async (id: string): Promise<void> => {
  const appointments = await getAppointments();
  const filtered = appointments.filter(a => a.id !== id);
  await AsyncStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(filtered));
};

// ============ GOALS ============
export const getGoals = async (): Promise<Goal[]> => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.GOALS);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveGoal = async (goal: Omit<Goal, 'id' | 'currentAmount'>): Promise<Goal> => {
  const goals = await getGoals();
  const newGoal: Goal = {
    ...goal,
    id: generateId(),
    currentAmount: 0,
  };
  goals.push(newGoal);
  await AsyncStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
  return newGoal;
};

export const updateGoal = async (id: string, updates: Partial<Goal>): Promise<Goal | null> => {
  const goals = await getGoals();
  const index = goals.findIndex(g => g.id === id);
  if (index === -1) return null;
  goals[index] = { ...goals[index], ...updates };
  await AsyncStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
  return goals[index];
};

// ============ FINANCIAL CALCULATIONS ============
export const calculateDailySummary = async (date?: string): Promise<{
  revenue: number;
  expenses: number;
  profit: number;
  pendingOS: number;
  completedOS: number;
}> => {
  const targetDate = date || getToday();
  const transactions = await getTransactionsByDate(targetDate);
  const orders = await getServiceOrdersByDate(targetDate);
  
  const revenue = transactions
    .filter(t => t.type === 'entrada')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const expenses = transactions
    .filter(t => t.type === 'saida')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const pendingOS = orders.filter(o => o.serviceStatus === 'pendente').length;
  const completedOS = orders.filter(o => o.serviceStatus === 'concluido').length;
  
  return {
    revenue,
    expenses,
    profit: revenue - expenses,
    pendingOS,
    completedOS,
  };
};

export const calculateEmployeeCommission = async (
  employeeId: string,
  startDate: string,
  endDate: string
): Promise<number> => {
  const orders = await getServiceOrders();
  const employees = await getEmployees();
  const employee = employees.find(e => e.id === employeeId);
  
  if (!employee) return 0;
  
  const employeeOrders = orders.filter(o => 
    o.employeeId === employeeId &&
    o.paymentStatus === 'pago' &&
    o.createdAt >= startDate &&
    o.createdAt <= endDate
  );
  
  if (employee.commissionType === 'fixo') {
    return employeeOrders.length * employee.commissionValue;
  } else {
    const totalRevenue = employeeOrders.reduce((sum, o) => sum + o.totalPrice, 0);
    return totalRevenue * (employee.commissionValue / 100);
  }
};

// ============ PRICE CALCULATION ============
export const calculateServicePrice = async (
  vehicleType: VehicleType,
  vehicleSize: VehicleSize,
  dirtLevel: DirtLevel,
  selectedServices: string[],
  clientId?: string
): Promise<{
  basePrice: number;
  sizeExtra: number;
  dirtExtra: number;
  servicesTotal: number;
  discount: number;
  discountReason?: string;
  total: number;
}> => {
  const settings = await getSettings();
  
  // Preço base do veículo
  const basePrice = settings.vehiclePrices[vehicleType];
  
  // Extras por tamanho e sujeira
  const sizeExtra = settings.sizeExtras[vehicleSize];
  const dirtExtra = settings.dirtExtras[dirtLevel];
  
  // Total dos serviços selecionados
  const servicesTotal = settings.services
    .filter(s => selectedServices.includes(s.id))
    .reduce((sum, s) => sum + s.basePrice, 0);
  
  // Subtotal antes do desconto
  const subtotal = basePrice + sizeExtra + dirtExtra + servicesTotal;
  
  // Verificar desconto de fidelidade
  let discount = 0;
  let discountReason: string | undefined;
  
  if (clientId) {
    const clients = await getClients();
    const client = clients.find(c => c.id === clientId);
    if (client && client.totalServices >= settings.loyaltyThreshold) {
      discount = subtotal * (settings.loyaltyDiscountPercent / 100);
      discountReason = `Desconto fidelidade (${settings.loyaltyDiscountPercent}%)`;
    }
  }
  
  return {
    basePrice,
    sizeExtra,
    dirtExtra,
    servicesTotal,
    discount,
    discountReason,
    total: subtotal - discount,
  };
};

// ============ CLEAR ALL DATA (for testing) ============
export const clearAllData = async (): Promise<void> => {
  await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
};
