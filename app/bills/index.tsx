import { useState, useCallback } from "react";
import { FlatList, Text, View, Pressable, RefreshControl, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

import { ScreenContainer } from "@/components/screen-container";
import { Card, CardContent } from "@/components/ui/card";
import { FloatingButton } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { getBills, updateBill } from "@/lib/store";
import { Bill } from "@/lib/types";

type FilterType = 'todas' | 'pagar' | 'receber' | 'vencidas';

export default function BillsScreen() {
  const router = useRouter();
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);
  const [bills, setBills] = useState<Bill[]>([]);
  const [filter, setFilter] = useState<FilterType>('todas');

  const loadBills = async () => {
    try {
      const data = await getBills();
      data.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
      setBills(data);
    } catch (error) {
      console.error('Erro ao carregar contas:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadBills();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBills();
    setRefreshing(false);
  };

  const handleMarkAsPaid = async (bill: Bill) => {
    Alert.alert(
      'Marcar como Pago',
      `Confirma o pagamento de ${formatCurrency(bill.amount)}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            try {
              await updateBill(bill.id, { 
                isPaid: true, 
                paidAt: new Date().toISOString() 
              });
              await loadBills();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível atualizar a conta');
            }
          }
        }
      ]
    );
  };

  const today = new Date().toISOString().split('T')[0];

  const filteredBills = bills.filter(bill => {
    switch (filter) {
      case 'pagar':
        return bill.type === 'saida' && !bill.isPaid;
      case 'receber':
        return bill.type === 'entrada' && !bill.isPaid;
      case 'vencidas':
        return !bill.isPaid && bill.dueDate < today;
      default:
        return true;
    }
  });

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString + 'T12:00:00');
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  };

  const isOverdue = (dueDate: string, isPaid: boolean) => {
    return !isPaid && dueDate < today;
  };

  const filters: { key: FilterType; label: string }[] = [
    { key: 'todas', label: 'Todas' },
    { key: 'pagar', label: 'A Pagar' },
    { key: 'receber', label: 'A Receber' },
    { key: 'vencidas', label: 'Vencidas' },
  ];

  const renderBill = ({ item }: { item: Bill }) => {
    const overdue = isOverdue(item.dueDate, item.isPaid);
    const isPagar = item.type === 'saida';
    
    return (
      <Card className="mx-5 mb-2">
        <CardContent>
          <View className="flex-row items-center">
            <View 
              className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${
                isPagar ? 'bg-error/20' : 'bg-success/20'
              }`}
            >
              <IconSymbol 
                name={isPagar ? "arrow.down.circle.fill" : "arrow.up.circle.fill"} 
                size={20} 
                color={isPagar ? colors.error : colors.success} 
              />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-medium text-foreground">{item.description}</Text>
              <View className="flex-row items-center gap-2 mt-1">
                <Text className={`text-xs ${overdue ? 'text-error' : 'text-muted'}`}>
                  Vence: {formatDate(item.dueDate)}
                </Text>
                {overdue && <Badge variant="error">Vencida</Badge>}
                {item.isPaid && <Badge variant="success">Pago</Badge>}
              </View>
            </View>
            <View className="items-end">
              <Text className={`text-base font-bold ${isPagar ? 'text-error' : 'text-success'}`}>
                {formatCurrency(item.amount)}
              </Text>
              {!item.isPaid && (
                <Pressable
                  onPress={() => handleMarkAsPaid(item)}
                  style={({ pressed }) => [styles.payButton, pressed && styles.pressed]}
                >
                  <Text className="text-xs text-primary">Pagar</Text>
                </Pressable>
              )}
            </View>
          </View>
        </CardContent>
      </Card>
    );
  };

  // Totais
  const totalPagar = bills
    .filter(b => b.type === 'saida' && !b.isPaid)
    .reduce((sum, b) => sum + b.amount, 0);
  
  const totalReceber = bills
    .filter(b => b.type === 'entrada' && !b.isPaid)
    .reduce((sum, b) => sum + b.amount, 0);

  return (
    <ScreenContainer edges={["top", "left", "right", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 pt-4 pb-2">
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
        </Pressable>
        <Text className="text-xl font-bold text-foreground ml-2">Contas</Text>
      </View>

      {/* Resumo */}
      <View className="px-5 py-2">
        <View className="flex-row gap-3">
          <Card className="flex-1">
            <CardContent className="items-center">
              <Text className="text-xs text-muted mb-1">A Pagar</Text>
              <Text className="text-base font-bold text-error">
                {formatCurrency(totalPagar)}
              </Text>
            </CardContent>
          </Card>
          <Card className="flex-1">
            <CardContent className="items-center">
              <Text className="text-xs text-muted mb-1">A Receber</Text>
              <Text className="text-base font-bold text-success">
                {formatCurrency(totalReceber)}
              </Text>
            </CardContent>
          </Card>
        </View>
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

      {/* Lista */}
      <FlatList
        data={filteredBills}
        keyExtractor={(item) => item.id}
        renderItem={renderBill}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View className="items-center justify-center py-20">
            <IconSymbol name="banknote.fill" size={48} color={colors.muted} />
            <Text className="text-base text-muted mt-4">Nenhuma conta encontrada</Text>
          </View>
        }
      />

      <FloatingButton
        onPress={() => router.push('/bills/new')}
        icon={<IconSymbol name="plus" size={28} color="#FFFFFF" />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  backButton: {
    padding: 4,
  },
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
  payButton: {
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
});
