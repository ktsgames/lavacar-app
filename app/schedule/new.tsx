import { useState, useEffect } from "react";
import { ScrollView, Text, View, Pressable, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { getClients, saveAppointment } from "@/lib/store";
import { Client, VehicleType, VEHICLE_TYPE_LABELS } from "@/lib/types";

export default function NewAppointmentScreen() {
  const router = useRouter();
  const colors = useColors();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  
  const [selectedClientId, setSelectedClientId] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('carro');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadClients();
    // Set default date to today
    setScheduledDate(new Date().toISOString().split('T')[0]);
  }, []);

  const loadClients = async () => {
    try {
      const data = await getClients();
      setClients(data);
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
    }
  };

  const vehicleTypeOptions = Object.entries(VEHICLE_TYPE_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  const timeSlots = [
    '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
    '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
    '17:00', '17:30', '18:00',
  ];

  const handleSubmit = async () => {
    if (!selectedClientId) {
      Alert.alert('Erro', 'Selecione um cliente');
      return;
    }
    if (!scheduledDate) {
      Alert.alert('Erro', 'Selecione uma data');
      return;
    }
    if (!scheduledTime) {
      Alert.alert('Erro', 'Selecione um horário');
      return;
    }

    setLoading(true);
    try {
      const client = clients.find(c => c.id === selectedClientId);
      if (!client) throw new Error('Cliente não encontrado');

      await saveAppointment({
        clientId: selectedClientId,
        clientName: client.name,
        clientPhone: client.phone,
        vehicleType,
        services: [],
        scheduledDate,
        scheduledTime,
        notes: notes.trim() || undefined,
      });
      
      Alert.alert('Sucesso', 'Agendamento criado!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      console.error('Erro ao criar agendamento:', error);
      Alert.alert('Erro', 'Não foi possível criar o agendamento');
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
        <Text className="text-xl font-bold text-foreground ml-2">Novo Agendamento</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Cliente */}
        <View className="px-5 py-2">
          <Text className="text-sm font-medium text-foreground mb-2">Cliente</Text>
          <View className="flex-row flex-wrap gap-2">
            {clients.map((client) => (
              <Pressable
                key={client.id}
                onPress={() => setSelectedClientId(client.id)}
                style={({ pressed }) => [
                  styles.clientChip,
                  selectedClientId === client.id && styles.clientChipActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  className={selectedClientId === client.id ? "text-white" : "text-foreground"}
                >
                  {client.name}
                </Text>
              </Pressable>
            ))}
            <Pressable
              onPress={() => router.push('/clients/new')}
              style={({ pressed }) => [styles.addClientChip, pressed && styles.pressed]}
            >
              <IconSymbol name="plus" size={16} color={colors.primary} />
              <Text className="text-primary ml-1">Novo</Text>
            </Pressable>
          </View>
        </View>

        {/* Tipo de Veículo */}
        <View className="px-5 py-2">
          <Select
            label="Tipo de Veículo"
            value={vehicleType}
            options={vehicleTypeOptions}
            onChange={(v) => setVehicleType(v as VehicleType)}
          />
        </View>

        {/* Data */}
        <View className="px-5 py-2">
          <Input
            label="Data *"
            placeholder="AAAA-MM-DD"
            value={scheduledDate}
            onChangeText={setScheduledDate}
          />
        </View>

        {/* Horário */}
        <View className="px-5 py-2">
          <Text className="text-sm font-medium text-foreground mb-2">Horário *</Text>
          <View className="flex-row flex-wrap gap-2">
            {timeSlots.map((time) => (
              <Pressable
                key={time}
                onPress={() => setScheduledTime(time)}
                style={({ pressed }) => [
                  styles.timeSlot,
                  scheduledTime === time && styles.timeSlotActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  className={scheduledTime === time ? "text-white text-sm" : "text-foreground text-sm"}
                >
                  {time}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Observações */}
        <View className="px-5 py-2">
          <Input
            label="Observações"
            placeholder="Informações adicionais"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={2}
          />
        </View>

        <View className="px-5 py-4">
          <Button onPress={handleSubmit} loading={loading} fullWidth>
            Criar Agendamento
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
    paddingBottom: 40,
  },
  clientChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  clientChipActive: {
    backgroundColor: '#1E3A5F',
    borderColor: '#1E3A5F',
  },
  addClientChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#1E3A5F',
    borderStyle: 'dashed',
  },
  timeSlot: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  timeSlotActive: {
    backgroundColor: '#1E3A5F',
    borderColor: '#1E3A5F',
  },
  pressed: {
    opacity: 0.7,
  },
});
