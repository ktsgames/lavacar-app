import { useState, useEffect, useCallback } from "react";
import { FlatList, Text, View, Pressable, StyleSheet, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

import { ScreenContainer } from "@/components/screen-container";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ServiceStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { getClients, getServiceOrdersByClient, deleteClient } from "@/lib/store";
import { Client, ServiceOrder, VEHICLE_TYPE_LABELS } from "@/lib/types";

export default function ClientDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const [client, setClient] = useState<Client | null>(null);
  const [orders, setOrders] = useState<ServiceOrder[]>([]);

  const loadData = async () => {
    try {
      const clients = await getClients();
      const found = clients.find(c => c.id === id);
      setClient(found || null);
      
      if (found) {
        const clientOrders = await getServiceOrdersByClient(id!);
        clientOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setOrders(clientOrders);
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [id])
  );

  const handleDelete = () => {
    Alert.alert(
      'Excluir Cliente',
      'Tem certeza que deseja excluir este cliente? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteClient(id!);
              router.back();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir o cliente');
            }
          }
        },
      ]
    );
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const totalSpent = orders
    .filter(o => o.paymentStatus === 'pago')
    .reduce((sum, o) => sum + o.totalPrice, 0);

  if (!client) {
    return (
      <ScreenContainer edges={["top", "left", "right", "bottom"]}>
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted">Carregando...</Text>
        </View>
      </ScreenContainer>
    );
  }

  const renderOrder = ({ item }: { item: ServiceOrder }) => (
    <Card 
      className="mx-5 mb-2"
      onPress={() => router.push({ pathname: '/orders/[id]', params: { id: item.id } })}
    >
      <CardContent>
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-sm font-semibold text-foreground">
              OS #{item.number.toString().padStart(4, '0')}
            </Text>
            <Text className="text-xs text-muted">
              {VEHICLE_TYPE_LABELS[item.vehicleType]} • {formatDate(item.createdAt)}
            </Text>
          </View>
          <View className="items-end">
            <Text className="text-sm font-bold text-foreground">
              {formatCurrency(item.totalPrice)}
            </Text>
            <View className="flex-row gap-1 mt-1">
              <ServiceStatusBadge status={item.serviceStatus} />
              <PaymentStatusBadge status={item.paymentStatus} />
            </View>
          </View>
        </View>
      </CardContent>
    </Card>
  );

  return (
    <ScreenContainer edges={["top", "left", "right", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 pt-4 pb-2">
        <View className="flex-row items-center">
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
          </Pressable>
          <Text className="text-xl font-bold text-foreground ml-2">Cliente</Text>
        </View>
        <Pressable onPress={handleDelete} style={styles.deleteButton}>
          <IconSymbol name="trash.fill" size={20} color={colors.error} />
        </Pressable>
      </View>

      {/* Informações do Cliente */}
      <View className="px-5 py-3">
        <Card>
          <CardContent>
            <View className="flex-row items-center mb-3">
              <View className="w-14 h-14 rounded-full bg-primary/10 items-center justify-center mr-4">
                <IconSymbol name="person.fill" size={28} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="text-lg font-bold text-foreground">{client.name}</Text>
                <View className="flex-row items-center gap-2 mt-1">
                  <IconSymbol name="phone.fill" size={14} color={colors.muted} />
                  <Text className="text-sm text-muted">{client.phone}</Text>
                </View>
                {client.plate && (
                  <View className="flex-row items-center gap-2 mt-1">
                    <IconSymbol name="car.fill" size={14} color={colors.muted} />
                    <Text className="text-sm text-muted">{client.plate}</Text>
                  </View>
                )}
              </View>
            </View>
            
            {client.notes && (
              <View className="border-t border-border pt-3 mt-2">
                <Text className="text-xs text-muted mb-1">Observações</Text>
                <Text className="text-sm text-foreground">{client.notes}</Text>
              </View>
            )}
          </CardContent>
        </Card>
      </View>

      {/* Estatísticas */}
      <View className="px-5 py-2">
        <View className="flex-row gap-3">
          <Card className="flex-1">
            <CardContent className="items-center">
              <Text className="text-2xl font-bold text-primary">{client.totalServices}</Text>
              <Text className="text-xs text-muted">Serviços</Text>
            </CardContent>
          </Card>
          <Card className="flex-1">
            <CardContent className="items-center">
              <Text className="text-lg font-bold text-success">{formatCurrency(totalSpent)}</Text>
              <Text className="text-xs text-muted">Total Gasto</Text>
            </CardContent>
          </Card>
        </View>
      </View>

      {/* Histórico de OS */}
      <View className="px-5 py-2">
        <Text className="text-base font-semibold text-foreground mb-2">
          Histórico de Serviços
        </Text>
      </View>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrder}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View className="items-center justify-center py-10">
            <IconSymbol name="doc.text.fill" size={40} color={colors.muted} />
            <Text className="text-sm text-muted mt-2">Nenhum serviço realizado</Text>
          </View>
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  backButton: {
    padding: 4,
  },
  deleteButton: {
    padding: 8,
  },
  listContent: {
    paddingBottom: 40,
  },
});
