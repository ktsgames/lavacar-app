import { useState } from "react";
import { ScrollView, Text, View, Pressable, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { saveBill } from "@/lib/store";
import { TransactionType, EXPENSE_CATEGORY_LABELS } from "@/lib/types";

export default function NewBillScreen() {
  const router = useRouter();
  const colors = useColors();
  const [loading, setLoading] = useState(false);
  
  const [type, setType] = useState<TransactionType>('saida');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');

  const entradaCategories = [
    { value: 'cliente', label: 'Pagamento de Cliente' },
    { value: 'outros', label: 'Outros' },
  ];

  const saidaCategories = Object.entries(EXPENSE_CATEGORY_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  const categories = type === 'entrada' ? entradaCategories : saidaCategories;

  const formatCurrency = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    const amount = parseInt(numbers, 10) / 100;
    if (isNaN(amount)) return '';
    return amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const parseCurrency = (value: string): number => {
    const numbers = value.replace(/\D/g, '');
    return parseInt(numbers, 10) / 100 || 0;
  };

  const handleSubmit = async () => {
    if (!category) {
      Alert.alert('Erro', 'Selecione uma categoria');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Erro', 'Digite uma descrição');
      return;
    }
    if (parseCurrency(amount) <= 0) {
      Alert.alert('Erro', 'Digite um valor válido');
      return;
    }
    if (!dueDate) {
      Alert.alert('Erro', 'Digite a data de vencimento');
      return;
    }

    setLoading(true);
    try {
      const categoryLabel = categories.find(c => c.value === category)?.label || category;
      
      await saveBill({
        type,
        description: `${categoryLabel} - ${description.trim()}`,
        amount: parseCurrency(amount),
        dueDate,
        isRecurring: false,
      });
      
      Alert.alert('Sucesso', 'Conta cadastrada!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      console.error('Erro ao salvar conta:', error);
      Alert.alert('Erro', 'Não foi possível cadastrar a conta');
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
        <Text className="text-xl font-bold text-foreground ml-2">Nova Conta</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Tipo */}
        <View className="px-5 py-2">
          <Text className="text-sm font-medium text-foreground mb-2">Tipo</Text>
          <View className="flex-row gap-3">
            <Pressable
              onPress={() => {
                setType('saida');
                setCategory('');
              }}
              style={({ pressed }) => [
                styles.typeButton,
                type === 'saida' && styles.typeButtonSaida,
                pressed && styles.pressed,
              ]}
            >
              <IconSymbol 
                name="arrow.down.circle.fill" 
                size={20} 
                color={type === 'saida' ? '#FFFFFF' : colors.error} 
              />
              <Text 
                className={`ml-2 font-medium ${type === 'saida' ? 'text-white' : 'text-error'}`}
              >
                A Pagar
              </Text>
            </Pressable>
            
            <Pressable
              onPress={() => {
                setType('entrada');
                setCategory('');
              }}
              style={({ pressed }) => [
                styles.typeButton,
                type === 'entrada' && styles.typeButtonEntrada,
                pressed && styles.pressed,
              ]}
            >
              <IconSymbol 
                name="arrow.up.circle.fill" 
                size={20} 
                color={type === 'entrada' ? '#FFFFFF' : colors.success} 
              />
              <Text 
                className={`ml-2 font-medium ${type === 'entrada' ? 'text-white' : 'text-success'}`}
              >
                A Receber
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Categoria */}
        <View className="px-5 py-2">
          <Select
            label="Categoria"
            value={category}
            options={categories}
            onChange={setCategory}
          />
        </View>

        {/* Descrição */}
        <View className="px-5 py-2">
          <Input
            label="Descrição *"
            placeholder="Descreva a conta"
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {/* Valor */}
        <View className="px-5 py-2">
          <Input
            label="Valor *"
            placeholder="R$ 0,00"
            value={formatCurrency(amount)}
            onChangeText={(v) => setAmount(v.replace(/\D/g, ''))}
            keyboardType="numeric"
          />
        </View>

        {/* Data de Vencimento */}
        <View className="px-5 py-2">
          <Input
            label="Data de Vencimento *"
            placeholder="AAAA-MM-DD"
            value={dueDate}
            onChangeText={setDueDate}
          />
        </View>

        <View className="px-5 py-4">
          <Button onPress={handleSubmit} loading={loading} fullWidth>
            Cadastrar Conta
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
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  typeButtonEntrada: {
    backgroundColor: '#22C55E',
    borderColor: '#22C55E',
  },
  typeButtonSaida: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  pressed: {
    opacity: 0.8,
  },
});
