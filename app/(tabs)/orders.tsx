import { useEffect, useState, useCallback } from "react";
import { FlatList, Text, View, Pressable, RefreshControl, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

import { ScreenContainer } from "@/components/screen-container";
import { Card, CardContent } from "@/components/ui/card";
import { FloatingButton } from "@/components/ui/button";
import { ServiceStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { getServiceOrders } from "@/lib/store";
import { ServiceOrder, VEHICLE_TYPE_LABELS } from "@/lib/types";

type FilterType = 'todas' | 'pendentes' | 'concluidas' | 'pagas' | 'nao_pagas';

export default function OrdersScreen() {
  const router = useRouter();
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [filter, setFilter] = useState<FilterType>('todas');

  const loadOrders = async () => {
    try {
      const data = await getServiceOrders();
      // Ordenar por data mais recente
      data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(data);
    } catch (error) {
      console.error('Erro ao carregar OS:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const filteredOrders = orders.filter(order => {
    switch (filter) {
      case 'pendentes':
        return order.serviceStatus === 'pendente';
      case 'concluidas':
        return order.serviceStatus === 'concluido';
      case 'pagas':
        return order.paymentStatus === 'pago';
      case 'nao_pagas':
        return order.paymentStatus === 'pendente';
      default:
        return true;
    }
  });

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const filters: { key: FilterType; label: string }[] = [
    { key: 'todas', label: 'Todas' },
    { key: 'pendentes', label: 'Pendentes' },
    { key: 'concluidas', label: 'Concluídas' },
    { key: 'pagas', label: 'Pagas' },
    { key: 'nao_pagas', label: 'Não Pagas' },
  ];

  const renderOrder = ({ item }: { item: ServiceOrder }) => (
    <Card 
      className="mx-5 mb-3"
      onPress={() => router.push({ pathname: '/orders/[id]', params: { id: item.id } })}
    >
      <CardContent>
        <View className="flex-row items-start justify-between mb-2">
          <View className="flex-1">
            <Text className="text-base font-bold text-foreground">
              OS #{item.number.toString().padStart(4, '0')}
            </Text>
            <Text className="text-sm text-muted">{item.clientName}</Text>
          </View>
          <Text className="text-lg font-bold text-foreground">
            {formatCurrency(item.totalPrice)}
          </Text>
        </View>
        
        <View className="flex-row items-center gap-2 mb-2">
          <IconSymbol name="car.fill" size={16} color={colors.muted} />
          <Text className="text-sm text-muted">
            {VEHICLE_TYPE_LABELS[item.vehicleType]}
          </Text>
          <Text className="text-muted">•</Text>
          <Text className="text-sm text-muted">
            {item.services.length} serviço(s)
          </Text>
        </View>
        
        <View className="flex-row items-center justify-between">
          <View className="flex-row gap-2">
            <ServiceStatusBadge status={item.serviceStatus} />
            <PaymentStatusBadge status={item.paymentStatus} />
          </View>
          <Text className="text-xs text-muted">
            {formatDate(item.createdAt)} às {formatTime(item.createdAt)}
          </Text>
        </View>
      </CardContent>
    </Card>
  );

  return (
    <ScreenContainer>
      {/* Header */}
      <View className="px-5 pt-4 pb-2">
        <Text className="text-2xl font-bold text-foreground">Ordens de Serviço</Text>
        <Text className="text-sm text-muted">{filteredOrders.length} ordem(ns)</Text>
      </View>

      {/* Filtros */}
      <View className="px-5 py-2">
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={filters}
          keyExtractor={(item) => item.key}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setFilter(item.key)}
              style={({ pressed }) => [
                styles.filterButton,
                filter === item.key && styles.filterButtonActive,
                pressed && styles.pressed,
              ]}
            >
              <Text
                className={filter === item.key ? "text-white font-medium" : "text-foreground"}
              >
                {item.label}
              </Text>
            </Pressable>
          )}
          contentContainerStyle={styles.filterContainer}
        />
      </View>

      {/* Lista de OS */}
      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrder}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-20">
            <IconSymbol name="doc.text.fill" size={48} color={colors.muted} />
            <Text className="text-base text-muted mt-4">Nenhuma OS encontrada</Text>
            <Pressable
              onPress={() => router.push('/orders/new')}
              style={({ pressed }) => [styles.emptyButton, pressed && styles.pressed]}
            >
              <Text className="text-primary font-medium">Criar nova OS</Text>
            </Pressable>
          </View>
        }
      />

      {/* Botão Flutuante */}
      <FloatingButton
        onPress={() => router.push('/orders/new')}
        icon={<IconSymbol name="plus" size={28} color="#FFFFFF" />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  filterContainer: {
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterButtonActive: {
    backgroundColor: '#1E3A5F',
    borderColor: '#1E3A5F',
  },
  pressed: {
    opacity: 0.7,
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 100,
  },
  emptyButton: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
});
