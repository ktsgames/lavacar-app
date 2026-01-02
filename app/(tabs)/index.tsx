import { useEffect, useState, useCallback } from "react";
import { ScrollView, Text, View, Pressable, RefreshControl, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

import { ScreenContainer } from "@/components/screen-container";
import { Card, CardContent } from "@/components/ui/card";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { calculateDailySummary, getServiceOrders, getGoals } from "@/lib/store";
import { ServiceOrder, Goal } from "@/lib/types";

export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState({
    revenue: 0,
    expenses: 0,
    profit: 0,
    pendingOS: 0,
    completedOS: 0,
  });
  const [pendingOrders, setPendingOrders] = useState<ServiceOrder[]>([]);
  const [dailyGoal, setDailyGoal] = useState<Goal | null>(null);

  const loadData = async () => {
    try {
      const [summaryData, orders, goals] = await Promise.all([
        calculateDailySummary(),
        getServiceOrders(),
        getGoals(),
      ]);
      
      setSummary(summaryData);
      
      // Filtrar OS pendentes de hoje
      const today = new Date().toISOString().split('T')[0];
      const todayPending = orders.filter(
        o => o.serviceStatus === 'pendente' && o.createdAt.startsWith(today)
      );
      setPendingOrders(todayPending.slice(0, 3));
      
      // Buscar meta diária
      const daily = goals.find(g => g.type === 'diaria');
      setDailyGoal(daily || null);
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

  const goalProgress = dailyGoal 
    ? Math.min((summary.revenue / dailyGoal.targetAmount) * 100, 100)
    : 0;

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View className="px-5 pt-4 pb-2">
          <Text className="text-2xl font-bold text-foreground">LavaCar</Text>
          <Text className="text-sm text-muted">
            {new Date().toLocaleDateString('pt-BR', { 
              weekday: 'long', 
              day: 'numeric', 
              month: 'long' 
            })}
          </Text>
        </View>

        {/* Lucro do Dia - Card Principal */}
        <View className="px-5 py-3">
          <Card className="bg-primary border-0">
            <CardContent>
              <Text className="text-white/80 text-sm font-medium mb-1">Lucro do Dia</Text>
              <Text className="text-white text-3xl font-bold">
                {formatCurrency(summary.profit)}
              </Text>
              <View className="flex-row mt-3 gap-4">
                <View className="flex-1">
                  <Text className="text-white/60 text-xs">Entradas</Text>
                  <Text className="text-white font-semibold">
                    {formatCurrency(summary.revenue)}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="text-white/60 text-xs">Saídas</Text>
                  <Text className="text-white font-semibold">
                    {formatCurrency(summary.expenses)}
                  </Text>
                </View>
              </View>
            </CardContent>
          </Card>
        </View>

        {/* Meta do Dia */}
        {dailyGoal && (
          <View className="px-5 py-2">
            <Card>
              <CardContent>
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-sm font-medium text-foreground">Meta do Dia</Text>
                  <Text className="text-sm text-muted">
                    {goalProgress.toFixed(0)}%
                  </Text>
                </View>
                <View className="h-2 bg-border rounded-full overflow-hidden">
                  <View 
                    className="h-full bg-accent rounded-full"
                    style={{ width: `${goalProgress}%` }}
                  />
                </View>
                <Text className="text-xs text-muted mt-1">
                  {formatCurrency(summary.revenue)} de {formatCurrency(dailyGoal.targetAmount)}
                </Text>
              </CardContent>
            </Card>
          </View>
        )}

        {/* Estatísticas Rápidas */}
        <View className="px-5 py-2">
          <View className="flex-row gap-3">
            <Card className="flex-1" onPress={() => router.push('/orders')}>
              <CardContent className="items-center">
                <View className="w-10 h-10 rounded-full bg-warning/20 items-center justify-center mb-2">
                  <IconSymbol name="clock.fill" size={20} color={colors.warning} />
                </View>
                <Text className="text-2xl font-bold text-foreground">{summary.pendingOS}</Text>
                <Text className="text-xs text-muted">Pendentes</Text>
              </CardContent>
            </Card>
            
            <Card className="flex-1" onPress={() => router.push('/orders')}>
              <CardContent className="items-center">
                <View className="w-10 h-10 rounded-full bg-success/20 items-center justify-center mb-2">
                  <IconSymbol name="checkmark.circle.fill" size={20} color={colors.success} />
                </View>
                <Text className="text-2xl font-bold text-foreground">{summary.completedOS}</Text>
                <Text className="text-xs text-muted">Concluídas</Text>
              </CardContent>
            </Card>
          </View>
        </View>

        {/* Atalhos Rápidos */}
        <View className="px-5 py-3">
          <Text className="text-base font-semibold text-foreground mb-3">Ações Rápidas</Text>
          <View className="flex-row gap-3">
            <Pressable
              onPress={() => router.push('/orders/new')}
              style={({ pressed }) => [styles.quickAction, pressed && styles.pressed]}
            >
              <View className="w-12 h-12 rounded-full bg-accent items-center justify-center mb-2">
                <IconSymbol name="plus" size={24} color="#FFFFFF" />
              </View>
              <Text className="text-xs text-foreground font-medium">Nova OS</Text>
            </Pressable>
            
            <Pressable
              onPress={() => router.push('/clients/new')}
              style={({ pressed }) => [styles.quickAction, pressed && styles.pressed]}
            >
              <View className="w-12 h-12 rounded-full bg-primary items-center justify-center mb-2">
                <IconSymbol name="person.fill" size={24} color="#FFFFFF" />
              </View>
              <Text className="text-xs text-foreground font-medium">Novo Cliente</Text>
            </Pressable>
            
            <Pressable
              onPress={() => router.push('/cashier')}
              style={({ pressed }) => [styles.quickAction, pressed && styles.pressed]}
            >
              <View className="w-12 h-12 rounded-full bg-success items-center justify-center mb-2">
                <IconSymbol name="dollarsign.circle.fill" size={24} color="#FFFFFF" />
              </View>
              <Text className="text-xs text-foreground font-medium">Caixa</Text>
            </Pressable>
            
            <Pressable
              onPress={() => router.push('/schedule')}
              style={({ pressed }) => [styles.quickAction, pressed && styles.pressed]}
            >
              <View className="w-12 h-12 rounded-full bg-muted items-center justify-center mb-2">
                <IconSymbol name="calendar" size={24} color="#FFFFFF" />
              </View>
              <Text className="text-xs text-foreground font-medium">Agenda</Text>
            </Pressable>
          </View>
        </View>

        {/* OS Pendentes */}
        {pendingOrders.length > 0 && (
          <View className="px-5 py-3">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-base font-semibold text-foreground">OS Pendentes</Text>
              <Pressable onPress={() => router.push('/orders')}>
                <Text className="text-sm text-primary">Ver todas</Text>
              </Pressable>
            </View>
            {pendingOrders.map((order) => (
              <Card 
                key={order.id} 
                className="mb-2"
                onPress={() => router.push(`/orders/${order.id}`)}
              >
                <CardContent>
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-foreground">
                        OS #{order.number.toString().padStart(4, '0')}
                      </Text>
                      <Text className="text-xs text-muted">{order.clientName}</Text>
                    </View>
                    <View className="items-end">
                      <Text className="text-sm font-bold text-foreground">
                        {formatCurrency(order.totalPrice)}
                      </Text>
                      <View className="flex-row items-center mt-1">
                        <View className="w-2 h-2 rounded-full bg-warning mr-1" />
                        <Text className="text-xs text-warning">Pendente</Text>
                      </View>
                    </View>
                  </View>
                </CardContent>
              </Card>
            ))}
          </View>
        )}

        {/* Espaço para o tab bar */}
        <View className="h-24" />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
  },
  pressed: {
    opacity: 0.7,
  },
});
