import { useState, useCallback } from "react";
import { ScrollView, Text, View, Pressable, RefreshControl, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

import { ScreenContainer } from "@/components/screen-container";
import { Card, CardContent } from "@/components/ui/card";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { getTransactions, getServiceOrders, getTransactionsByPeriod } from "@/lib/store";
import { Transaction, ServiceOrder } from "@/lib/types";

type PeriodType = 'diario' | 'mensal' | 'anual';

export default function FinancialScreen() {
  const router = useRouter();
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState<PeriodType>('diario');
  const [summary, setSummary] = useState({
    revenue: 0,
    expenses: 0,
    profit: 0,
    totalOS: 0,
    paidOS: 0,
    averageTicket: 0,
  });

  const getPeriodDates = (p: PeriodType) => {
    const now = new Date();
    let startDate: Date;
    let endDate = now;

    switch (p) {
      case 'diario':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'mensal':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'anual':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    return {
      start: startDate.toISOString(),
      end: endDate.toISOString(),
    };
  };

  const loadData = async () => {
    try {
      const { start, end } = getPeriodDates(period);
      const [transactions, orders] = await Promise.all([
        getTransactionsByPeriod(start.split('T')[0], end.split('T')[0]),
        getServiceOrders(),
      ]);

      // Filtrar OS do período
      const periodOrders = orders.filter(o => {
        const orderDate = o.createdAt;
        return orderDate >= start && orderDate <= end;
      });

      const revenue = transactions
        .filter(t => t.type === 'entrada')
        .reduce((sum, t) => sum + t.amount, 0);

      const expenses = transactions
        .filter(t => t.type === 'saida')
        .reduce((sum, t) => sum + t.amount, 0);

      const paidOS = periodOrders.filter(o => o.paymentStatus === 'pago');
      const totalPaidValue = paidOS.reduce((sum, o) => sum + o.totalPrice, 0);

      setSummary({
        revenue,
        expenses,
        profit: revenue - expenses,
        totalOS: periodOrders.length,
        paidOS: paidOS.length,
        averageTicket: paidOS.length > 0 ? totalPaidValue / paidOS.length : 0,
      });
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [period])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const periodLabels: Record<PeriodType, string> = {
    diario: 'Hoje',
    mensal: 'Este Mês',
    anual: 'Este Ano',
  };

  const profitMargin = summary.revenue > 0 
    ? ((summary.profit / summary.revenue) * 100).toFixed(1)
    : '0';

  return (
    <ScreenContainer edges={["top", "left", "right", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 pt-4 pb-2">
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
        </Pressable>
        <Text className="text-xl font-bold text-foreground ml-2">Financeiro</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Seletor de Período */}
        <View className="px-5 py-3">
          <View className="flex-row gap-2">
            {(['diario', 'mensal', 'anual'] as PeriodType[]).map((p) => (
              <Pressable
                key={p}
                onPress={() => setPeriod(p)}
                style={({ pressed }) => [
                  styles.periodButton,
                  period === p && styles.periodButtonActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text className={period === p ? "text-white font-medium" : "text-foreground"}>
                  {periodLabels[p]}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* DRE Simplificado */}
        <View className="px-5 py-2">
          <Text className="text-base font-semibold text-foreground mb-3">DRE Simplificado</Text>
          <Card>
            <CardContent>
              <View className="flex-row justify-between py-2 border-b border-border">
                <Text className="text-base text-foreground">Receita Bruta</Text>
                <Text className="text-base font-semibold text-success">
                  {formatCurrency(summary.revenue)}
                </Text>
              </View>
              <View className="flex-row justify-between py-2 border-b border-border">
                <Text className="text-base text-foreground">(-) Custos e Despesas</Text>
                <Text className="text-base font-semibold text-error">
                  {formatCurrency(summary.expenses)}
                </Text>
              </View>
              <View className="flex-row justify-between py-2">
                <Text className="text-lg font-bold text-foreground">Lucro Líquido</Text>
                <Text className={`text-lg font-bold ${summary.profit >= 0 ? 'text-success' : 'text-error'}`}>
                  {formatCurrency(summary.profit)}
                </Text>
              </View>
            </CardContent>
          </Card>
        </View>

        {/* Indicadores */}
        <View className="px-5 py-3">
          <Text className="text-base font-semibold text-foreground mb-3">Indicadores</Text>
          <View className="flex-row gap-3">
            <Card className="flex-1">
              <CardContent className="items-center">
                <IconSymbol name="chart.bar.fill" size={24} color={colors.primary} />
                <Text className="text-lg font-bold text-foreground mt-2">
                  {formatCurrency(summary.averageTicket)}
                </Text>
                <Text className="text-xs text-muted">Ticket Médio</Text>
              </CardContent>
            </Card>
            <Card className="flex-1">
              <CardContent className="items-center">
                <IconSymbol name="dollarsign.circle.fill" size={24} color={colors.success} />
                <Text className="text-lg font-bold text-foreground mt-2">
                  {profitMargin}%
                </Text>
                <Text className="text-xs text-muted">Margem de Lucro</Text>
              </CardContent>
            </Card>
          </View>
        </View>

        {/* Estatísticas de OS */}
        <View className="px-5 py-3">
          <Text className="text-base font-semibold text-foreground mb-3">Ordens de Serviço</Text>
          <View className="flex-row gap-3">
            <Card className="flex-1">
              <CardContent className="items-center">
                <Text className="text-2xl font-bold text-primary">{summary.totalOS}</Text>
                <Text className="text-xs text-muted">Total de OS</Text>
              </CardContent>
            </Card>
            <Card className="flex-1">
              <CardContent className="items-center">
                <Text className="text-2xl font-bold text-success">{summary.paidOS}</Text>
                <Text className="text-xs text-muted">OS Pagas</Text>
              </CardContent>
            </Card>
          </View>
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
  periodButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#F5F7FA',
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: '#1E3A5F',
  },
  pressed: {
    opacity: 0.7,
  },
});
