import { useState, useEffect, useCallback } from "react";
import { ScrollView, Text, View, Pressable, StyleSheet, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

import { ScreenContainer } from "@/components/screen-container";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { 
  getEmployees, 
  updateEmployee, 
  deleteEmployee, 
  calculateEmployeeCommission,
  getServiceOrders 
} from "@/lib/store";
import { Employee, ServiceOrder, USER_ROLE_LABELS } from "@/lib/types";

export default function EmployeeDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [monthlyCommission, setMonthlyCommission] = useState(0);
  const [totalOS, setTotalOS] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    try {
      const employees = await getEmployees();
      const found = employees.find(e => e.id === id);
      setEmployee(found || null);
      
      if (found) {
        // Calcular comissão do mês
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString();
        const commission = await calculateEmployeeCommission(id!, startOfMonth, endOfMonth);
        setMonthlyCommission(commission);
        
        // Contar OS do funcionário
        const orders = await getServiceOrders();
        const employeeOrders = orders.filter(o => o.employeeId === id);
        setTotalOS(employeeOrders.length);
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

  const handleToggleActive = async () => {
    if (!employee) return;
    
    setLoading(true);
    try {
      await updateEmployee(employee.id, { isActive: !employee.isActive });
      await loadData();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível atualizar o funcionário');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Excluir Funcionário',
      'Tem certeza que deseja excluir este funcionário? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEmployee(id!);
              router.back();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir o funcionário');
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
    return date.toLocaleDateString('pt-BR');
  };

  if (!employee) {
    return (
      <ScreenContainer edges={["top", "left", "right", "bottom"]}>
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted">Carregando...</Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={["top", "left", "right", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 pt-4 pb-2">
        <View className="flex-row items-center">
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
          </Pressable>
          <Text className="text-xl font-bold text-foreground ml-2">Funcionário</Text>
        </View>
        <Pressable onPress={handleDelete} style={styles.deleteButton}>
          <IconSymbol name="trash.fill" size={20} color={colors.error} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Informações do Funcionário */}
        <View className="px-5 py-3">
          <Card>
            <CardContent>
              <View className="flex-row items-center mb-3">
                <View className="w-16 h-16 rounded-full bg-primary/10 items-center justify-center mr-4">
                  <IconSymbol name="person.fill" size={32} color={colors.primary} />
                </View>
                <View className="flex-1">
                  <View className="flex-row items-center gap-2">
                    <Text className="text-xl font-bold text-foreground">{employee.name}</Text>
                    {!employee.isActive && <Badge variant="error">Inativo</Badge>}
                  </View>
                  <Text className="text-base text-muted">{USER_ROLE_LABELS[employee.role]}</Text>
                </View>
              </View>
              
              <View className="border-t border-border pt-3 mt-2">
                <View className="flex-row justify-between mb-2">
                  <Text className="text-sm text-muted">Tipo de Comissão</Text>
                  <Text className="text-sm text-foreground">
                    {employee.commissionType === 'percentual' ? 'Percentual' : 'Valor Fixo'}
                  </Text>
                </View>
                <View className="flex-row justify-between mb-2">
                  <Text className="text-sm text-muted">Valor</Text>
                  <Text className="text-sm text-foreground">
                    {employee.commissionType === 'percentual' 
                      ? `${employee.commissionValue}%` 
                      : formatCurrency(employee.commissionValue)}
                  </Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-sm text-muted">Cadastrado em</Text>
                  <Text className="text-sm text-foreground">{formatDate(employee.createdAt)}</Text>
                </View>
              </View>
            </CardContent>
          </Card>
        </View>

        {/* Estatísticas */}
        <View className="px-5 py-2">
          <View className="flex-row gap-3">
            <Card className="flex-1">
              <CardContent className="items-center">
                <Text className="text-2xl font-bold text-success">
                  {formatCurrency(monthlyCommission)}
                </Text>
                <Text className="text-xs text-muted">Comissão do Mês</Text>
              </CardContent>
            </Card>
            <Card className="flex-1">
              <CardContent className="items-center">
                <Text className="text-2xl font-bold text-primary">{totalOS}</Text>
                <Text className="text-xs text-muted">OS Realizadas</Text>
              </CardContent>
            </Card>
          </View>
        </View>

        {/* Ações */}
        <View className="px-5 py-4">
          <Button 
            onPress={handleToggleActive} 
            variant={employee.isActive ? "danger" : "primary"}
            loading={loading}
            fullWidth
          >
            {employee.isActive ? 'Desativar Funcionário' : 'Ativar Funcionário'}
          </Button>
        </View>
      </ScrollView>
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
  scrollContent: {
    flexGrow: 1,
  },
});
