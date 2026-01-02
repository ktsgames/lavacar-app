import { useEffect, useState, useCallback } from "react";
import { FlatList, Text, View, Pressable, RefreshControl, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";

import { ScreenContainer } from "@/components/screen-container";
import { Card, CardContent } from "@/components/ui/card";
import { FloatingButton } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { getClients } from "@/lib/store";
import { Client } from "@/lib/types";

export default function ClientsScreen() {
  const router = useRouter();
  const colors = useColors();
  const [refreshing, setRefreshing] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const loadClients = async () => {
    try {
      const data = await getClients();
      // Ordenar por nome
      data.sort((a, b) => a.name.localeCompare(b.name));
      setClients(data);
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadClients();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadClients();
    setRefreshing(false);
  };

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    client.phone.includes(searchQuery) ||
    (client.plate && client.plate.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const renderClient = ({ item }: { item: Client }) => (
    <Card 
      className="mx-5 mb-3"
      onPress={() => router.push({ pathname: '/clients/[id]', params: { id: item.id } })}
    >
      <CardContent>
        <View className="flex-row items-center">
          <View className="w-12 h-12 rounded-full bg-primary/10 items-center justify-center mr-3">
            <IconSymbol name="person.fill" size={24} color={colors.primary} />
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">{item.name}</Text>
            <View className="flex-row items-center gap-2 mt-1">
              <IconSymbol name="phone.fill" size={14} color={colors.muted} />
              <Text className="text-sm text-muted">{item.phone}</Text>
            </View>
            {item.plate && (
              <View className="flex-row items-center gap-2 mt-1">
                <IconSymbol name="car.fill" size={14} color={colors.muted} />
                <Text className="text-sm text-muted">{item.plate}</Text>
              </View>
            )}
          </View>
          <View className="items-end">
            <Text className="text-lg font-bold text-primary">{item.totalServices}</Text>
            <Text className="text-xs text-muted">serviços</Text>
          </View>
        </View>
      </CardContent>
    </Card>
  );

  return (
    <ScreenContainer>
      {/* Header */}
      <View className="px-5 pt-4 pb-2">
        <Text className="text-2xl font-bold text-foreground">Clientes</Text>
        <Text className="text-sm text-muted">{clients.length} cliente(s) cadastrado(s)</Text>
      </View>

      {/* Busca */}
      <View className="px-5 py-2">
        <Input
          placeholder="Buscar por nome, telefone ou placa..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          leftIcon="magnifyingglass"
          containerClassName="mb-0"
        />
      </View>

      {/* Lista de Clientes */}
      <FlatList
        data={filteredClients}
        keyExtractor={(item) => item.id}
        renderItem={renderClient}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-20">
            <IconSymbol name="person.2.fill" size={48} color={colors.muted} />
            <Text className="text-base text-muted mt-4">
              {searchQuery ? 'Nenhum cliente encontrado' : 'Nenhum cliente cadastrado'}
            </Text>
            {!searchQuery && (
              <Pressable
                onPress={() => router.push('/clients/new')}
                style={({ pressed }) => [styles.emptyButton, pressed && styles.pressed]}
              >
                <Text className="text-primary font-medium">Cadastrar cliente</Text>
              </Pressable>
            )}
          </View>
        }
      />

      {/* Botão Flutuante */}
      <FloatingButton
        onPress={() => router.push('/clients/new')}
        icon={<IconSymbol name="plus" size={28} color="#FFFFFF" />}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingTop: 8,
    paddingBottom: 100,
  },
  emptyButton: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  pressed: {
    opacity: 0.7,
  },
});
