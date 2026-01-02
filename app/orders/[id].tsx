import { useState, useEffect } from "react";
import { ScrollView, Text, View, Pressable, StyleSheet, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ServiceStatusBadge, PaymentStatusBadge } from "@/components/ui/badge";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { 
  getServiceOrders, 
  updateServiceOrder, 
  saveTransaction,
  deleteServiceOrder 
} from "@/lib/store";
import { 
  ServiceOrder, 
  PaymentMethod,
  VEHICLE_TYPE_LABELS,
  VEHICLE_SIZE_LABELS,
  DIRT_LEVEL_LABELS,
  PAYMENT_METHOD_LABELS,
} from "@/lib/types";

export default function OrderDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const [order, setOrder] = useState<ServiceOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPaymentOptions, setShowPaymentOptions] = useState(false);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    try {
      const orders = await getServiceOrders();
      const found = orders.find(o => o.id === id);
      setOrder(found || null);
    } catch (error) {
      console.error('Erro ao carregar OS:', error);
    }
  };

  const handleCompleteService = async () => {
    if (!order) return;
    
    setLoading(true);
    try {
      await updateServiceOrder(order.id, {
        serviceStatus: 'concluido',
        endTime: new Date().toISOString(),
      });
      await loadOrder();
      Alert.alert('Sucesso', 'Serviço marcado como concluído!');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível atualizar a OS');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (method: PaymentMethod) => {
    if (!order) return;
    
    setLoading(true);
    try {
      await updateServiceOrder(order.id, {
        paymentStatus: 'pago',
        paymentMethod: method,
      });
      
      // Registrar entrada no caixa
      await saveTransaction({
        type: 'entrada',
        category: 'OS Paga',
        description: `OS #${order.number.toString().padStart(4, '0')} - ${order.clientName}`,
        amount: order.totalPrice,
        relatedOSId: order.id,
      });
      
      await loadOrder();
      setShowPaymentOptions(false);
      Alert.alert('Sucesso', 'Pagamento registrado!');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível registrar o pagamento');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Excluir OS',
      'Tem certeza que deseja excluir esta OS? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteServiceOrder(id!);
              router.back();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir a OS');
            }
          }
        },
      ]
    );
  };

  const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const calculateDuration = () => {
    if (!order?.startTime) return '-';
    const start = new Date(order.startTime);
    const end = order.endTime ? new Date(order.endTime) : new Date();
    const diffMs = end.getTime() - start.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return hours > 0 ? `${hours}h ${mins}min` : `${mins}min`;
  };

  if (!order) {
    return (
      <ScreenContainer edges={["top", "left", "right", "bottom"]}>
        <View className="flex-1 items-center justify-center">
          <Text className="text-muted">Carregando...</Text>
        </View>
      </ScreenContainer>
    );
  }

  const paymentMethods: PaymentMethod[] = ['dinheiro', 'pix', 'credito', 'debito'];

  return (
    <ScreenContainer edges={["top", "left", "right", "bottom"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 pt-4 pb-2">
        <View className="flex-row items-center">
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
          </Pressable>
          <Text className="text-xl font-bold text-foreground ml-2">
            OS #{order.number.toString().padStart(4, '0')}
          </Text>
        </View>
        <Pressable onPress={handleDelete} style={styles.deleteButton}>
          <IconSymbol name="trash.fill" size={20} color={colors.error} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Status */}
        <View className="px-5 py-3">
          <View className="flex-row gap-2">
            <ServiceStatusBadge status={order.serviceStatus} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </View>
        </View>

        {/* Informações do Cliente */}
        <View className="px-5 py-2">
          <Card>
            <CardContent>
              <Text className="text-sm text-muted mb-1">Cliente</Text>
              <Text className="text-lg font-semibold text-foreground">{order.clientName}</Text>
            </CardContent>
          </Card>
        </View>

        {/* Informações do Veículo */}
        <View className="px-5 py-2">
          <Card>
            <CardContent>
              <Text className="text-sm text-muted mb-2">Veículo</Text>
              <View className="flex-row gap-4">
                <View className="flex-1">
                  <Text className="text-xs text-muted">Tipo</Text>
                  <Text className="text-base text-foreground">{VEHICLE_TYPE_LABELS[order.vehicleType]}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-muted">Tamanho</Text>
                  <Text className="text-base text-foreground">{VEHICLE_SIZE_LABELS[order.vehicleSize]}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-muted">Sujeira</Text>
                  <Text className="text-base text-foreground">{DIRT_LEVEL_LABELS[order.dirtLevel]}</Text>
                </View>
              </View>
            </CardContent>
          </Card>
        </View>

        {/* Serviços */}
        <View className="px-5 py-2">
          <Card>
            <CardContent>
              <Text className="text-sm text-muted mb-2">Serviços</Text>
              {order.services.map((service, index) => (
                <View key={index} className="flex-row justify-between py-1">
                  <Text className="text-base text-foreground">{service.serviceName}</Text>
                  <Text className="text-base text-foreground">{formatCurrency(service.price)}</Text>
                </View>
              ))}
            </CardContent>
          </Card>
        </View>

        {/* Funcionário e Tempo */}
        <View className="px-5 py-2">
          <Card>
            <CardContent>
              <View className="flex-row gap-4">
                <View className="flex-1">
                  <Text className="text-xs text-muted">Funcionário</Text>
                  <Text className="text-base text-foreground">{order.employeeName}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-muted">Tempo</Text>
                  <Text className="text-base text-foreground">{calculateDuration()}</Text>
                </View>
              </View>
            </CardContent>
          </Card>
        </View>

        {/* Resumo Financeiro */}
        <View className="px-5 py-2">
          <Card>
            <CardContent>
              <Text className="text-sm text-muted mb-2">Valores</Text>
              
              <View className="flex-row justify-between py-1">
                <Text className="text-sm text-muted">Preço base</Text>
                <Text className="text-sm text-foreground">{formatCurrency(order.basePrice)}</Text>
              </View>
              
              {order.sizeExtra > 0 && (
                <View className="flex-row justify-between py-1">
                  <Text className="text-sm text-muted">Acréscimo tamanho</Text>
                  <Text className="text-sm text-foreground">+{formatCurrency(order.sizeExtra)}</Text>
                </View>
              )}
              
              {order.dirtExtra > 0 && (
                <View className="flex-row justify-between py-1">
                  <Text className="text-sm text-muted">Acréscimo sujeira</Text>
                  <Text className="text-sm text-foreground">+{formatCurrency(order.dirtExtra)}</Text>
                </View>
              )}
              
              {order.discount > 0 && (
                <View className="flex-row justify-between py-1">
                  <Text className="text-sm text-success">{order.discountReason || 'Desconto'}</Text>
                  <Text className="text-sm text-success">-{formatCurrency(order.discount)}</Text>
                </View>
              )}
              
              <View className="border-t border-border mt-2 pt-2">
                <View className="flex-row justify-between">
                  <Text className="text-lg font-bold text-foreground">Total</Text>
                  <Text className="text-lg font-bold text-primary">{formatCurrency(order.totalPrice)}</Text>
                </View>
              </View>
              
              {order.paymentMethod && (
                <View className="mt-2 pt-2 border-t border-border">
                  <Text className="text-sm text-muted">
                    Pago via {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                  </Text>
                </View>
              )}
            </CardContent>
          </Card>
        </View>

        {/* Data/Hora */}
        <View className="px-5 py-2">
          <Text className="text-xs text-muted text-center">
            Criada em {formatDateTime(order.createdAt)}
          </Text>
        </View>

        {/* Ações */}
        <View className="px-5 py-4">
          {order.serviceStatus === 'pendente' && (
            <Button onPress={handleCompleteService} loading={loading} fullWidth>
              Marcar como Concluído
            </Button>
          )}
          
          {order.serviceStatus === 'concluido' && order.paymentStatus === 'pendente' && (
            <>
              {!showPaymentOptions ? (
                <Button onPress={() => setShowPaymentOptions(true)} variant="accent" fullWidth>
                  Registrar Pagamento
                </Button>
              ) : (
                <View className="gap-2">
                  <Text className="text-sm font-medium text-foreground text-center mb-2">
                    Selecione a forma de pagamento
                  </Text>
                  {paymentMethods.map((method) => (
                    <Button
                      key={method}
                      onPress={() => handlePayment(method)}
                      variant="secondary"
                      loading={loading}
                      fullWidth
                    >
                      {PAYMENT_METHOD_LABELS[method]}
                    </Button>
                  ))}
                  <Button
                    onPress={() => setShowPaymentOptions(false)}
                    variant="ghost"
                    fullWidth
                  >
                    Cancelar
                  </Button>
                </View>
              )}
            </>
          )}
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
  deleteButton: {
    padding: 8,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
