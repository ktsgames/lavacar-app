import { useState, useEffect } from "react";
import { ScrollView, Text, View, Pressable, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select, CheckboxGroup } from "@/components/ui/input";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { 
  getClients, 
  getEmployees, 
  getSettings, 
  saveServiceOrder, 
  saveTransaction,
  calculateServicePrice 
} from "@/lib/store";
import { 
  Client, 
  Employee, 
  Settings, 
  VehicleType, 
  VehicleSize, 
  DirtLevel,
  VEHICLE_TYPE_LABELS,
  VEHICLE_SIZE_LABELS,
  DIRT_LEVEL_LABELS,
} from "@/lib/types";

export default function NewOrderScreen() {
  const router = useRouter();
  const colors = useColors();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);

  // Form state
  const [selectedClientId, setSelectedClientId] = useState('');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('carro');
  const [vehicleSize, setVehicleSize] = useState<VehicleSize>('medio');
  const [dirtLevel, setDirtLevel] = useState<DirtLevel>('normal');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  // Calculated price
  const [priceBreakdown, setPriceBreakdown] = useState({
    basePrice: 0,
    sizeExtra: 0,
    dirtExtra: 0,
    servicesTotal: 0,
    discount: 0,
    discountReason: '' as string | undefined,
    total: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (settings) {
      calculatePrice();
    }
  }, [selectedClientId, vehicleType, vehicleSize, dirtLevel, selectedServices, settings]);

  const loadData = async () => {
    try {
      const [clientsData, employeesData, settingsData] = await Promise.all([
        getClients(),
        getEmployees(),
        getSettings(),
      ]);
      setClients(clientsData);
      setEmployees(employeesData.filter(e => e.isActive));
      setSettings(settingsData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  const calculatePrice = async () => {
    if (!settings) return;
    
    const breakdown = await calculateServicePrice(
      vehicleType,
      vehicleSize,
      dirtLevel,
      selectedServices,
      selectedClientId || undefined
    );
    
    setPriceBreakdown({
      ...breakdown,
      discountReason: breakdown.discountReason || undefined,
    });
  };

  const handleSubmit = async () => {
    if (!selectedClientId) {
      Alert.alert('Erro', 'Selecione um cliente');
      return;
    }
    if (!selectedEmployeeId) {
      Alert.alert('Erro', 'Selecione um funcionário');
      return;
    }
    if (selectedServices.length === 0) {
      Alert.alert('Erro', 'Selecione pelo menos um serviço');
      return;
    }

    setLoading(true);
    try {
      const client = clients.find(c => c.id === selectedClientId);
      const employee = employees.find(e => e.id === selectedEmployeeId);
      
      if (!client || !employee || !settings) {
        throw new Error('Dados incompletos');
      }

      const servicesItems = settings.services
        .filter(s => selectedServices.includes(s.id))
        .map(s => ({
          serviceId: s.id,
          serviceName: s.name,
          price: s.basePrice,
        }));

      const order = await saveServiceOrder({
        clientId: selectedClientId,
        clientName: client.name,
        employeeId: selectedEmployeeId,
        employeeName: employee.name,
        vehicleType,
        vehicleSize,
        dirtLevel,
        services: servicesItems,
        basePrice: priceBreakdown.basePrice,
        sizeExtra: priceBreakdown.sizeExtra,
        dirtExtra: priceBreakdown.dirtExtra,
        discount: priceBreakdown.discount,
        discountReason: priceBreakdown.discountReason,
        totalPrice: priceBreakdown.total,
        serviceStatus: 'pendente',
        paymentStatus: 'pendente',
        startTime: new Date().toISOString(),
      });

      Alert.alert('Sucesso', `OS #${order.number.toString().padStart(4, '0')} criada!`, [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      console.error('Erro ao criar OS:', error);
      Alert.alert('Erro', 'Não foi possível criar a OS');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const vehicleTypeOptions = Object.entries(VEHICLE_TYPE_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  const vehicleSizeOptions = Object.entries(VEHICLE_SIZE_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  const dirtLevelOptions = Object.entries(DIRT_LEVEL_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  const serviceOptions = settings?.services.map(s => ({
    value: s.id,
    label: `${s.name} - ${formatCurrency(s.basePrice)}`,
  })) || [];

  return (
    <ScreenContainer edges={["top", "left", "right", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 pt-4 pb-2">
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
        </Pressable>
        <Text className="text-xl font-bold text-foreground ml-2">Nova OS</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Cliente */}
        <View className="px-5 py-2">
          <Text className="text-sm font-medium text-foreground mb-2">Cliente</Text>
          <View className="flex-row flex-wrap gap-2">
            {clients.map((client) => (
              <Pressable
                key={client.id}
                onPress={() => setSelectedClientId(client.id)}
                style={({ pressed }) => [
                  styles.clientChip,
                  selectedClientId === client.id && styles.clientChipActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  className={selectedClientId === client.id ? "text-white" : "text-foreground"}
                >
                  {client.name}
                </Text>
              </Pressable>
            ))}
            <Pressable
              onPress={() => router.push('/clients/new')}
              style={({ pressed }) => [styles.addClientChip, pressed && styles.pressed]}
            >
              <IconSymbol name="plus" size={16} color={colors.primary} />
              <Text className="text-primary ml-1">Novo</Text>
            </Pressable>
          </View>
        </View>

        {/* Funcionário */}
        <View className="px-5 py-2">
          <Text className="text-sm font-medium text-foreground mb-2">Funcionário Responsável</Text>
          <View className="flex-row flex-wrap gap-2">
            {employees.map((employee) => (
              <Pressable
                key={employee.id}
                onPress={() => setSelectedEmployeeId(employee.id)}
                style={({ pressed }) => [
                  styles.clientChip,
                  selectedEmployeeId === employee.id && styles.clientChipActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  className={selectedEmployeeId === employee.id ? "text-white" : "text-foreground"}
                >
                  {employee.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Tipo de Veículo */}
        <View className="px-5 py-2">
          <Select
            label="Tipo de Veículo"
            value={vehicleType}
            options={vehicleTypeOptions}
            onChange={(v) => setVehicleType(v as VehicleType)}
          />
        </View>

        {/* Tamanho do Veículo */}
        <View className="px-5 py-2">
          <Select
            label="Tamanho"
            value={vehicleSize}
            options={vehicleSizeOptions}
            onChange={(v) => setVehicleSize(v as VehicleSize)}
          />
        </View>

        {/* Nível de Sujeira */}
        <View className="px-5 py-2">
          <Select
            label="Nível de Sujeira"
            value={dirtLevel}
            options={dirtLevelOptions}
            onChange={(v) => setDirtLevel(v as DirtLevel)}
          />
        </View>

        {/* Serviços */}
        <View className="px-5 py-2">
          <CheckboxGroup
            label="Serviços"
            options={serviceOptions}
            selectedValues={selectedServices}
            onChange={setSelectedServices}
          />
        </View>

        {/* Resumo de Preço */}
        <View className="px-5 py-3">
          <Card>
            <CardContent>
              <Text className="text-base font-semibold text-foreground mb-3">Resumo</Text>
              
              <View className="flex-row justify-between mb-1">
                <Text className="text-sm text-muted">Preço base ({VEHICLE_TYPE_LABELS[vehicleType]})</Text>
                <Text className="text-sm text-foreground">{formatCurrency(priceBreakdown.basePrice)}</Text>
              </View>
              
              {priceBreakdown.sizeExtra > 0 && (
                <View className="flex-row justify-between mb-1">
                  <Text className="text-sm text-muted">Acréscimo tamanho</Text>
                  <Text className="text-sm text-foreground">+{formatCurrency(priceBreakdown.sizeExtra)}</Text>
                </View>
              )}
              
              {priceBreakdown.dirtExtra > 0 && (
                <View className="flex-row justify-between mb-1">
                  <Text className="text-sm text-muted">Acréscimo sujeira</Text>
                  <Text className="text-sm text-foreground">+{formatCurrency(priceBreakdown.dirtExtra)}</Text>
                </View>
              )}
              
              {priceBreakdown.servicesTotal > 0 && (
                <View className="flex-row justify-between mb-1">
                  <Text className="text-sm text-muted">Serviços</Text>
                  <Text className="text-sm text-foreground">+{formatCurrency(priceBreakdown.servicesTotal)}</Text>
                </View>
              )}
              
              {priceBreakdown.discount > 0 && (
                <View className="flex-row justify-between mb-1">
                  <Text className="text-sm text-success">{priceBreakdown.discountReason}</Text>
                  <Text className="text-sm text-success">-{formatCurrency(priceBreakdown.discount)}</Text>
                </View>
              )}
              
              <View className="border-t border-border mt-2 pt-2">
                <View className="flex-row justify-between">
                  <Text className="text-lg font-bold text-foreground">Total</Text>
                  <Text className="text-lg font-bold text-primary">{formatCurrency(priceBreakdown.total)}</Text>
                </View>
              </View>
            </CardContent>
          </Card>
        </View>

        {/* Botão Criar */}
        <View className="px-5 py-4">
          <Button onPress={handleSubmit} loading={loading} fullWidth>
            Criar OS
          </Button>
        </View>

        <View className="h-10" />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  backButton: {
    padding: 4,
  },
  scrollContent: {
    flexGrow: 1,
  },
  clientChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  clientChipActive: {
    backgroundColor: '#1E3A5F',
    borderColor: '#1E3A5F',
  },
  addClientChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#1E3A5F',
    borderStyle: 'dashed',
  },
  pressed: {
    opacity: 0.7,
  },
});
