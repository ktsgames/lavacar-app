import { useState } from "react";
import { ScrollView, Text, View, Pressable, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { saveEmployee } from "@/lib/store";
import { UserRole, CommissionType, USER_ROLE_LABELS } from "@/lib/types";

export default function NewEmployeeScreen() {
  const router = useRouter();
  const colors = useColors();
  const [loading, setLoading] = useState(false);
  
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('funcionario');
  const [commissionType, setCommissionType] = useState<CommissionType>('percentual');
  const [commissionValue, setCommissionValue] = useState('');

  const roleOptions = Object.entries(USER_ROLE_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  const commissionTypeOptions = [
    { value: 'percentual', label: 'Percentual (%)' },
    { value: 'fixo', label: 'Valor Fixo (R$)' },
  ];

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Erro', 'Digite o nome do funcionário');
      return;
    }
    
    const value = parseFloat(commissionValue.replace(',', '.'));
    if (isNaN(value) || value < 0) {
      Alert.alert('Erro', 'Digite um valor de comissão válido');
      return;
    }

    setLoading(true);
    try {
      await saveEmployee({
        name: name.trim(),
        role,
        commissionType,
        commissionValue: value,
      });
      
      Alert.alert('Sucesso', 'Funcionário cadastrado!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      console.error('Erro ao salvar funcionário:', error);
      Alert.alert('Erro', 'Não foi possível cadastrar o funcionário');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer edges={["top", "left", "right", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center px-5 pt-4 pb-2">
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
        </Pressable>
        <Text className="text-xl font-bold text-foreground ml-2">Novo Funcionário</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View className="px-5 py-4">
          <Input
            label="Nome completo *"
            placeholder="Digite o nome do funcionário"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          <Select
            label="Perfil de Acesso"
            value={role}
            options={roleOptions}
            onChange={(v) => setRole(v as UserRole)}
          />

          <Select
            label="Tipo de Comissão"
            value={commissionType}
            options={commissionTypeOptions}
            onChange={(v) => setCommissionType(v as CommissionType)}
          />

          <Input
            label={commissionType === 'percentual' ? 'Percentual (%) *' : 'Valor Fixo (R$) *'}
            placeholder={commissionType === 'percentual' ? 'Ex: 10' : 'Ex: 15.00'}
            value={commissionValue}
            onChangeText={setCommissionValue}
            keyboardType="decimal-pad"
          />
        </View>

        <View className="px-5 py-4">
          <Button onPress={handleSubmit} loading={loading} fullWidth>
            Cadastrar Funcionário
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
  scrollContent: {
    flexGrow: 1,
  },
});
