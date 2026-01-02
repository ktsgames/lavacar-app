import { useState, useCallback } from "react";
import { FlatList, Text, View, Pressable, RefreshControl, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

import { ScreenContainer } from "@/components/screen-container";
import { Card, CardContent } from "@/components/ui/card";
import { FloatingButton } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { getEmployees, calculateEmployeeCommission } from "@/lib/store";
import { Employee, USER_ROLE_LABELS } from "@/lib/types";

export default function EmployeesScreen() {
  const router = useRouter();
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [commissions, setCommissions] = useState<Record<string, number>>({});

  const loadData = async () => {
    try {
      const data = await getEmployees();
      setEmployees(data);
      
      // Calcular comissões do mês atual
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString();
      
      const commissionsMap: Record<string, number> = {};
      for (const emp of data) {
        const commission = await calculateEmployeeCommission(emp.id, startOfMonth, endOfMonth);
        commissionsMap[emp.id] = commission;
      }
      setCommissions(commissionsMap);
    } catch (error) {
      console.error('Erro ao carregar funcionários:', error);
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

  const renderEmployee = ({ item }: { item: Employee }) => (
    <Card 
      className="mx-5 mb-3"
      onPress={() => router.push({ pathname: '/employees/[id]', params: { id: item.id } })}
    >
      <CardContent>
        <View className="flex-row items-center">
          <View className="w-12 h-12 rounded-full bg-primary/10 items-center justify-center mr-3">
            <IconSymbol name="person.fill" size={24} color={colors.primary} />
          </View>
          <View className="flex-1">
            <View className="flex-row items-center gap-2">
              <Text className="text-base font-semibold text-foreground">{item.name}</Text>
              {!item.isActive && <Badge variant="error">Inativo</Badge>}
            </View>
            <Text className="text-sm text-muted">{USER_ROLE_LABELS[item.role]}</Text>
            <Text className="text-xs text-muted">
              Comissão: {item.commissionType === 'percentual' 
                ? `${item.commissionValue}%` 
                : formatCurrency(item.commissionValue)}
            </Text>
          </View>
          <View className="items-end">
            <Text className="text-sm font-bold text-success">
              {formatCurrency(commissions[item.id] || 0)}
            </Text>
            <Text className="text-xs text-muted">este mês</Text>
          </View>
        </View>
      </CardContent>
    </Card>
  );

  return (
    <ScreenContainer edges={["top", "left", "right", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 pt-4 pb-2">
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
        </Pressable>
        <View className="ml-2">
          <Text className="text-xl font-bold text-foreground">Funcionários</Text>
          <Text className="text-sm text-muted">{employees.length} cadastrado(s)</Text>
        </View>
      </View>

      <FlatList
        data={employees}
        keyExtractor={(item) => item.id}
        renderItem={renderEmployee}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View className="items-center justify-center py-20">
            <IconSymbol name="person.2.fill" size={48} color={colors.muted} />
            <Text className="text-base text-muted mt-4">Nenhum funcionário cadastrado</Text>
          </View>
        }
      />

      <FloatingButton
        onPress={() => router.push('/employees/new')}
        icon={<IconSymbol name="plus" size={28} color="#FFFFFF" />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  backButton: {
    padding: 4,
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 100,
  },
});
