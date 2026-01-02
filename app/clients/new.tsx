import { useState } from "react";
import { ScrollView, Text, View, Pressable, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { saveClient } from "@/lib/store";

export default function NewClientScreen() {
  const router = useRouter();
  const colors = useColors();
  const [loading, setLoading] = useState(false);
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [plate, setPlate] = useState('');
  const [notes, setNotes] = useState('');

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 10) {
      return numbers.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').trim();
    }
    return numbers.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3').trim();
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Erro', 'Digite o nome do cliente');
      return;
    }
    if (!phone.trim()) {
      Alert.alert('Erro', 'Digite o telefone do cliente');
      return;
    }

    setLoading(true);
    try {
      await saveClient({
        name: name.trim(),
        phone: phone.trim(),
        plate: plate.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      
      Alert.alert('Sucesso', 'Cliente cadastrado!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      console.error('Erro ao salvar cliente:', error);
      Alert.alert('Erro', 'Não foi possível cadastrar o cliente');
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
        <Text className="text-xl font-bold text-foreground ml-2">Novo Cliente</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View className="px-5 py-4">
          <Input
            label="Nome completo *"
            placeholder="Digite o nome do cliente"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

          <Input
            label="Telefone *"
            placeholder="(00) 00000-0000"
            value={phone}
            onChangeText={(v) => setPhone(formatPhone(v))}
            keyboardType="phone-pad"
            maxLength={15}
          />

          <Input
            label="Placa do veículo"
            placeholder="ABC-1234"
            value={plate}
            onChangeText={(v) => setPlate(v.toUpperCase())}
            autoCapitalize="characters"
            maxLength={8}
          />

          <Input
            label="Observações"
            placeholder="Informações adicionais sobre o cliente"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />
        </View>

        <View className="px-5 py-4">
          <Button onPress={handleSubmit} loading={loading} fullWidth>
            Cadastrar Cliente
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
