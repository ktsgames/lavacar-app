import { useEffect, useState, useCallback } from "react";
import { FlatList, Text, View, Pressable, RefreshControl, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

import { ScreenContainer } from "@/components/screen-container";
import { Card, CardContent } from "@/components/ui/card";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { getTransactions, getTransactionsByDate, calculateDailySummary } from "@/lib/store";
import { Transaction } from "@/lib/types";

export default function CashierScreen() {
  const router = useRouter();
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState({
    revenue: 0,
    expenses: 0,
    profit: 0,
    pendingOS: 0,
    completedOS: 0,
  });

  const loadData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const [todayTransactions, summaryData] = await Promise.all([
        getTransactionsByDate(today),
        calculateDailySummary(),
      ]);
      
      // Ordenar por data mais recente
      todayTransactions.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      
      setTransactions(todayTransactions);
      setSummary(summaryData);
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

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const renderTransaction = ({ item }: { item: Transaction }) => {
    const isEntrada = item.type === 'entrada';
    
    return (
      <Card className="mx-5 mb-2">
        <CardContent>
          <View className="flex-row items-center">
            <View 
              className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${
                isEntrada ? 'bg-success/20' : 'bg-error/20'
              }`}
            >
              <IconSymbol 
                name={isEntrada ? "arrow.up.circle.fill" : "arrow.down.circle.fill"} 
                size={20} 
                color={isEntrada ? colors.success : colors.error} 
              />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-medium text-foreground">{item.description}</Text>
              <Text className="text-xs text-muted">{item.category}</Text>
            </View>
            <View className="items-end">
              <Text className={`text-base font-bold ${isEntrada ? 'text-success' : 'text-error'}`}>
                {isEntrada ? '+' : '-'} {formatCurrency(item.amount)}
              </Text>
              <Text className="text-xs text-muted">{formatTime(item.createdAt)}</Text>
            </View>
          </View>
        </CardContent>
      </Card>
    );
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View className="px-5 pt-4 pb-2">
        <Text className="text-2xl font-bold text-foreground">Caixa</Text>
        <Text className="text-sm text-muted">
          {new Date().toLocaleDateString('pt-BR', { 
            weekday: 'long', 
            day: 'numeric', 
            month: 'long' 
          })}
        </Text>
      </View>

      {/* Resumo do Caixa */}
      <View className="px-5 py-3">
        <Card className="bg-primary border-0">
          <CardContent>
            <Text className="text-white/80 text-sm font-medium mb-1">Saldo do Dia</Text>
            <Text className="text-white text-3xl font-bold">
              {formatCurrency(summary.profit)}
            </Text>
          </CardContent>
        </Card>
      </View>

      {/* Entradas e Saídas */}
      <View className="px-5 py-2">
        <View className="flex-row gap-3">
          <Card className="flex-1">
            <CardContent>
              <View className="flex-row items-center mb-1">
                <IconSymbol name="arrow.up.circle.fill" size={18} color={colors.success} />
                <Text className="text-sm text-muted ml-2">Entradas</Text>
              </View>
              <Text className="text-xl font-bold text-success">
                {formatCurrency(summary.revenue)}
              </Text>
            </CardContent>
          </Card>
          
          <Card className="flex-1">
            <CardContent>
              <View className="flex-row items-center mb-1">
                <IconSymbol name="arrow.down.circle.fill" size={18} color={colors.error} />
                <Text className="text-sm text-muted ml-2">Saídas</Text>
              </View>
              <Text className="text-xl font-bold text-error">
                {formatCurrency(summary.expenses)}
              </Text>
            </CardContent>
          </Card>
        </View>
      </View>

      {/* Botões de Ação */}
      <View className="px-5 py-3">
        <View className="flex-row gap-3">
          <Pressable
            onPress={() => router.push('/cashier/new?type=entrada')}
            style={({ pressed }) => [styles.actionButton, styles.entradaButton, pressed && styles.pressed]}
          >
            <IconSymbol name="plus" size={20} color="#FFFFFF" />
            <Text className="text-white font-medium ml-2">Nova Entrada</Text>
          </Pressable>
          
          <Pressable
            onPress={() => router.push('/cashier/new?type=saida')}
            style={({ pressed }) => [styles.actionButton, styles.saidaButton, pressed && styles.pressed]}
          >
            <IconSymbol name="plus" size={20} color="#FFFFFF" />
            <Text className="text-white font-medium ml-2">Nova Saída</Text>
          </Pressable>
        </View>
      </View>

      {/* Movimentações do Dia */}
      <View className="px-5 py-2">
        <Text className="text-base font-semibold text-foreground mb-2">
          Movimentações de Hoje
        </Text>
      </View>

      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={renderTransaction}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View className="items-center justify-center py-10">
            <IconSymbol name="creditcard.fill" size={48} color={colors.muted} />
            <Text className="text-base text-muted mt-4">Nenhuma movimentação hoje</Text>
          </View>
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
  },
  entradaButton: {
    backgroundColor: '#22C55E',
  },
  saidaButton: {
    backgroundColor: '#EF4444',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  listContent: {
    paddingBottom: 100,
  },
});
