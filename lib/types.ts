// Tipos de veículos disponíveis
export type VehicleType = 
  | 'moto'
  | 'carro'
  | 'caminhonete'
  | 'van'
  | 'caminhao'
  | 'onibus'
  | 'trator'
  | 'outros';

// Tamanho do veículo
export type VehicleSize = 'pequeno' | 'medio' | 'grande';

// Nível de sujeira
export type DirtLevel = 'leve' | 'normal' | 'pesado';

// Status do serviço
export type ServiceStatus = 'pendente' | 'concluido';

// Status do pagamento
export type PaymentStatus = 'pendente' | 'pago';

// Método de pagamento
export type PaymentMethod = 'dinheiro' | 'pix' | 'credito' | 'debito';

// Perfil de acesso
export type UserRole = 'dono' | 'gerente' | 'funcionario';

// Tipo de comissão
export type CommissionType = 'percentual' | 'fixo';

// Tipo de movimentação
export type TransactionType = 'entrada' | 'saida';

// Categoria de saída
export type ExpenseCategory = 
  | 'produtos'
  | 'agua'
  | 'energia'
  | 'aluguel'
  | 'funcionarios'
  | 'manutencao'
  | 'outros';

// Serviços disponíveis
export interface Service {
  id: string;
  name: string;
  basePrice: number;
  isExtra: boolean;
}

// Cliente
export interface Client {
  id: string;
  name: string;
  phone: string;
  plate?: string;
  notes?: string;
  totalServices: number;
  createdAt: string;
}

// Funcionário
export interface Employee {
  id: string;
  name: string;
  role: UserRole;
  commissionType: CommissionType;
  commissionValue: number; // percentual ou valor fixo
  isActive: boolean;
  createdAt: string;
}

// Item de serviço na OS
export interface ServiceItem {
  serviceId: string;
  serviceName: string;
  price: number;
}

// Ordem de Serviço
export interface ServiceOrder {
  id: string;
  number: number;
  clientId: string;
  clientName: string;
  employeeId: string;
  employeeName: string;
  vehicleType: VehicleType;
  vehicleSize: VehicleSize;
  dirtLevel: DirtLevel;
  services: ServiceItem[];
  basePrice: number;
  sizeExtra: number;
  dirtExtra: number;
  discount: number;
  discountReason?: string;
  totalPrice: number;
  serviceStatus: ServiceStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  startTime: string;
  endTime?: string;
  createdAt: string;
  updatedAt: string;
}

// Movimentação de caixa
export interface Transaction {
  id: string;
  type: TransactionType;
  category: string;
  description: string;
  amount: number;
  relatedOSId?: string;
  createdAt: string;
}

// Conta a pagar/receber
export interface Bill {
  id: string;
  type: TransactionType;
  description: string;
  amount: number;
  dueDate: string;
  isPaid: boolean;
  paidAt?: string;
  isRecurring: boolean;
  createdAt: string;
}

// Agendamento
export interface Appointment {
  id: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  vehicleType: VehicleType;
  services: string[];
  scheduledDate: string;
  scheduledTime: string;
  notes?: string;
  isConfirmed: boolean;
  relatedOSId?: string;
  createdAt: string;
}

// Configurações do sistema
export interface Settings {
  // Preços base por tipo de veículo
  vehiclePrices: Record<VehicleType, number>;
  // Acréscimos por tamanho
  sizeExtras: Record<VehicleSize, number>;
  // Acréscimos por nível de sujeira
  dirtExtras: Record<DirtLevel, number>;
  // Percentual de desconto fidelidade
  loyaltyDiscountPercent: number;
  // Quantidade de lavagens para desconto
  loyaltyThreshold: number;
  // Serviços disponíveis
  services: Service[];
  // Dados da empresa
  companyName: string;
  companyPhone: string;
  companyAddress: string;
}

// Meta
export interface Goal {
  id: string;
  type: 'diaria' | 'mensal' | 'anual';
  targetAmount: number;
  currentAmount: number;
  startDate: string;
  endDate: string;
}

// Resumo financeiro
export interface FinancialSummary {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  pendingPayments: number;
  averageTicket: number;
  totalOS: number;
  completedOS: number;
}

// Labels para exibição
export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  moto: 'Moto',
  carro: 'Carro',
  caminhonete: 'Caminhonete',
  van: 'Van',
  caminhao: 'Caminhão',
  onibus: 'Ônibus',
  trator: 'Trator',
  outros: 'Outros',
};

export const VEHICLE_SIZE_LABELS: Record<VehicleSize, string> = {
  pequeno: 'Pequeno',
  medio: 'Médio',
  grande: 'Grande',
};

export const DIRT_LEVEL_LABELS: Record<DirtLevel, string> = {
  leve: 'Leve',
  normal: 'Normal',
  pesado: 'Pesado',
};

export const SERVICE_STATUS_LABELS: Record<ServiceStatus, string> = {
  pendente: 'Pendente',
  concluido: 'Concluído',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pendente: 'Pendente',
  pago: 'Pago',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  dinheiro: 'Dinheiro',
  pix: 'PIX',
  credito: 'Crédito',
  debito: 'Débito',
};

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  dono: 'Dono',
  gerente: 'Gerente',
  funcionario: 'Funcionário',
};

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  produtos: 'Produtos',
  agua: 'Água',
  energia: 'Energia',
  aluguel: 'Aluguel',
  funcionarios: 'Funcionários',
  manutencao: 'Manutenção',
  outros: 'Outros',
};
