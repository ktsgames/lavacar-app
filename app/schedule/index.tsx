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
import { getAppointments, getAppointmentsByDate } from "@/lib/store";
import { Appointment, VEHICLE_TYPE_LABELS } from "@/lib/types";

export default function ScheduleScreen() {
  const router = useRouter();
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const loadAppointments = async () => {
    try {
      const data = await getAppointmentsByDate(selectedDate);
      data.sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
      setAppointments(data);
    } catch (error) {
      console.error('Erro ao carregar agendamentos:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadAppointments();
    }, [selectedDate])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAppointments();
    setRefreshing(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString + 'T12:00:00');
    return date.toLocaleDateString('pt-BR', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    });
  };

  const getWeekDays = () => {
    const days = [];
    const today = new Date();
    for (let i = -1; i < 6; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      days.push({
        date: date.toISOString().split('T')[0],
        dayName: date.toLocaleDateString('pt-BR', { weekday: 'short' }),
        dayNumber: date.getDate(),
        isToday: i === 0,
      });
    }
    return days;
  };

  const weekDays = getWeekDays();

  const renderAppointment = ({ item }: { item: Appointment }) => (
    <Card className="mx-5 mb-2">
      <CardContent>
        <View className="flex-row items-center">
          <View className="w-16 items-center mr-3">
            <Text className="text-lg font-bold text-primary">{item.scheduledTime}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">{item.clientName}</Text>
            <View className="flex-row items-center gap-2 mt-1">
              <IconSymbol name="car.fill" size={14} color={colors.muted} />
              <Text className="text-sm text-muted">{VEHICLE_TYPE_LABELS[item.vehicleType]}</Text>
            </View>
            <View className="flex-row items-center gap-2 mt-1">
              <IconSymbol name="phone.fill" size={14} color={colors.muted} />
              <Text className="text-sm text-muted">{item.clientPhone}</Text>
            </View>
          </View>
          <Badge variant={item.isConfirmed ? 'success' : 'warning'}>
            {item.isConfirmed ? 'Confirmado' : 'Pendente'}
          </Badge>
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
        <Text className="text-xl font-bold text-foreground ml-2">Agendamento</Text>
      </View>

      {/* Seletor de Data */}
      <View className="px-5 py-3">
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={weekDays}
          keyExtractor={(item) => item.date}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => setSelectedDate(item.date)}
              style={({ pressed }) => [
                styles.dayButton,
                selectedDate === item.date && styles.dayButtonActive,
                pressed && styles.pressed,
              ]}
            >
              <Text 
                className={`text-xs ${selectedDate === item.date ? 'text-white' : 'text-muted'}`}
              >
                {item.dayName}
              </Text>
              <Text 
                className={`text-lg font-bold ${selectedDate === item.date ? 'text-white' : 'text-foreground'}`}
              >
                {item.dayNumber}
              </Text>
              {item.isToday && (
                <View className={`w-1.5 h-1.5 rounded-full mt-1 ${selectedDate === item.date ? 'bg-white' : 'bg-primary'}`} />
              )}
            </Pressable>
          )}
          contentContainerStyle={styles.daysContainer}
        />
      </View>

      {/* Data Selecionada */}
      <View className="px-5 py-2">
        <Text className="text-base font-medium text-foreground capitalize">
          {formatDate(selectedDate)}
        </Text>
        <Text className="text-sm text-muted">
          {appointments.length} agendamento(s)
        </Text>
      </View>

      {/* Lista de Agendamentos */}
      <FlatList
        data={appointments}
        keyExtractor={(item) => item.id}
        renderItem={renderAppointment}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View className="items-center justify-center py-20">
            <IconSymbol name="calendar" size={48} color={colors.muted} />
            <Text className="text-base text-muted mt-4">Nenhum agendamento</Text>
          </View>
        }
      />

      {/* Botão Flutuante */}
      <FloatingButton
        onPress={() => router.push('/schedule/new')}
        icon={<IconSymbol name="plus" size={28} color="#FFFFFF" />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  backButton: {
    padding: 4,
  },
  daysContainer: {
    gap: 8,
  },
  dayButton: {
    width: 56,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F5F7FA',
    alignItems: 'center',
  },
  dayButtonActive: {
    backgroundColor: '#1E3A5F',
  },
  pressed: {
    opacity: 0.7,
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 100,
  },
});
