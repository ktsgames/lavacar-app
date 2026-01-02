import { useState, useCallback } from "react";
import { ScrollView, Text, View, Pressable, RefreshControl, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

import { ScreenContainer } from "@/components/screen-container";
import { Card, CardContent } from "@/components/ui/card";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { getServiceOrders, getEmployees } from "@/lib/store";
import { ServiceOrder, Employee, VEHICLE_TYPE_LABELS, VehicleType } from "@/lib/types";

export default function ReportsScreen() {
  const router = useRouter();
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);

  const loadData = async () => {
    try {
      const [ordersData, employeesData] = await Promise.all([
        getServiceOrders(),
        getEmployees(),
      ]);
      setOrders(ordersData);
      setEmployees(employeesData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  // Análise por tipo de veículo
  const vehicleStats = Object.keys(VEHICLE_TYPE_LABELS).map(type => {
    const typeOrders = orders.filter(o => o.vehicleType === type && o.paymentStatus === 'pago');
    const total = typeOrders.reduce((sum, o) => sum + o.totalPrice, 0);
    return {
      type: type as VehicleType,
      label: VEHICLE_TYPE_LABELS[type as VehicleType],
      count: typeOrders.length,
      total,
    };
  }).filter(s => s.count > 0).sort((a, b) => b.total - a.total);

  // Análise por funcionário
  const employeeStats = employees.map(emp => {
    const empOrders = orders.filter(o => o.employeeId === emp.id && o.paymentStatus === 'pago');
    const total = empOrders.reduce((sum, o) => sum + o.totalPrice, 0);
    return {
      id: emp.id,
      name: emp.name,
      count: empOrders.length,
      total,
    };
  }).filter(s => s.count > 0).sort((a, b) => b.total - a.total);

  // Análise por serviço
  const serviceStats: Record<string, { name: string; count: number; total: number }> = {};
  orders.filter(o => o.paymentStatus === 'pago').forEach(order => {
    order.services.forEach(service => {
      if (!serviceStats[service.serviceId]) {
        serviceStats[service.serviceId] = { name: service.serviceName, count: 0, total: 0 };
      }
      serviceStats[service.serviceId].count += 1;
      serviceStats[service.serviceId].total += service.price;
    });
  });
  const serviceStatsList = Object.values(serviceStats).sort((a, b) => b.total - a.total);

  return (
    <ScreenContainer edges={["top", "left", "right", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 pt-4 pb-2">
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
        </Pressable>
        <Text className="text-xl font-bold text-foreground ml-2">Relatórios</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Por Tipo de Veículo */}
        <View className="px-5 py-3">
          <Text className="text-base font-semibold text-foreground mb-3">Por Tipo de Veículo</Text>
          <Card>
            <CardContent>
              {vehicleStats.length === 0 ? (
                <Text className="text-sm text-muted text-center py-4">Sem dados</Text>
              ) : (
                vehicleStats.map((stat, index) => (
                  <View 
                    key={stat.type} 
                    className={`flex-row items-center justify-between py-2 ${
                      index < vehicleStats.length - 1 ? 'border-b border-border' : ''
                    }`}
                  >
                    <View className="flex-row items-center flex-1">
                      <IconSymbol name="car.fill" size={18} color={colors.primary} />
                      <Text className="text-sm text-foreground ml-2">{stat.label}</Text>
                    </View>
                    <View className="items-end">
                      <Text className="text-sm font-semibold text-foreground">
                        {formatCurrency(stat.total)}
                      </Text>
                      <Text className="text-xs text-muted">{stat.count} OS</Text>
                    </View>
                  </View>
                ))
              )}
            </CardContent>
          </Card>
        </View>

        {/* Por Funcionário */}
        <View className="px-5 py-3">
          <Text className="text-base font-semibold text-foreground mb-3">Por Funcionário</Text>
          <Card>
            <CardContent>
              {employeeStats.length === 0 ? (
                <Text className="text-sm text-muted text-center py-4">Sem dados</Text>
              ) : (
                employeeStats.map((stat, index) => (
                  <View 
                    key={stat.id} 
                    className={`flex-row items-center justify-between py-2 ${
                      index < employeeStats.length - 1 ? 'border-b border-border' : ''
                    }`}
                  >
                    <View className="flex-row items-center flex-1">
                      <IconSymbol name="person.fill" size={18} color={colors.primary} />
                      <Text className="text-sm text-foreground ml-2">{stat.name}</Text>
                    </View>
                    <View className="items-end">
                      <Text className="text-sm font-semibold text-foreground">
                        {formatCurrency(stat.total)}
                      </Text>
                      <Text className="text-xs text-muted">{stat.count} OS</Text>
                    </View>
                  </View>
                ))
              )}
            </CardContent>
          </Card>
        </View>

        {/* Por Serviço */}
        <View className="px-5 py-3">
          <Text className="text-base font-semibold text-foreground mb-3">Por Serviço</Text>
          <Card>
            <CardContent>
              {serviceStatsList.length === 0 ? (
                <Text className="text-sm text-muted text-center py-4">Sem dados</Text>
              ) : (
                serviceStatsList.map((stat, index) => (
                  <View 
                    key={stat.name} 
                    className={`flex-row items-center justify-between py-2 ${
                      index < serviceStatsList.length - 1 ? 'border-b border-border' : ''
                    }`}
                  >
                    <View className="flex-row items-center flex-1">
                      <IconSymbol name="checkmark.circle.fill" size={18} color={colors.success} />
                      <Text className="text-sm text-foreground ml-2">{stat.name}</Text>
                    </View>
                    <View className="items-end">
                      <Text className="text-sm font-semibold text-foreground">
                        {formatCurrency(stat.total)}
                      </Text>
                      <Text className="text-xs text-muted">{stat.count}x</Text>
                    </View>
                  </View>
                ))
              )}
            </CardContent>
          </Card>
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
});
