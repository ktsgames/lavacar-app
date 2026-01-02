import { useState, useEffect } from "react";
import { ScrollView, Text, View, Pressable, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { getSettings, saveSettings } from "@/lib/store";
import { Settings, VEHICLE_TYPE_LABELS, VehicleType } from "@/lib/types";

export default function SettingsScreen() {
  const router = useRouter();
  const colors = useColors();
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<Settings | null>(null);
  
  // Form state
  const [vehiclePrices, setVehiclePrices] = useState<Record<VehicleType, string>>({
    moto: '',
    carro: '',
    caminhonete: '',
    van: '',
    caminhao: '',
    onibus: '',
    trator: '',
    outros: '',
  });
  const [sizeExtras, setSizeExtras] = useState({ pequeno: '', medio: '', grande: '' });
  const [dirtExtras, setDirtExtras] = useState({ leve: '', normal: '', pesado: '' });
  const [loyaltyPercent, setLoyaltyPercent] = useState('');
  const [loyaltyThreshold, setLoyaltyThreshold] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await getSettings();
      setSettings(data);
      
      // Preencher formulário
      const prices: Record<VehicleType, string> = {} as any;
      Object.entries(data.vehiclePrices).forEach(([key, value]) => {
        prices[key as VehicleType] = value.toString();
      });
      setVehiclePrices(prices);
      
      setSizeExtras({
        pequeno: data.sizeExtras.pequeno.toString(),
        medio: data.sizeExtras.medio.toString(),
        grande: data.sizeExtras.grande.toString(),
      });
      
      setDirtExtras({
        leve: data.dirtExtras.leve.toString(),
        normal: data.dirtExtras.normal.toString(),
        pesado: data.dirtExtras.pesado.toString(),
      });
      
      setLoyaltyPercent(data.loyaltyDiscountPercent.toString());
      setLoyaltyThreshold(data.loyaltyThreshold.toString());
      setCompanyName(data.companyName);
      setCompanyPhone(data.companyPhone);
      setCompanyAddress(data.companyAddress);
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
    }
  };

  const handleSave = async () => {
    if (!settings) return;
    
    setLoading(true);
    try {
      const newVehiclePrices: Record<VehicleType, number> = {} as any;
      Object.entries(vehiclePrices).forEach(([key, value]) => {
        newVehiclePrices[key as VehicleType] = parseFloat(value) || 0;
      });
      
      const updatedSettings: Settings = {
        ...settings,
        vehiclePrices: newVehiclePrices,
        sizeExtras: {
          pequeno: parseFloat(sizeExtras.pequeno) || 0,
          medio: parseFloat(sizeExtras.medio) || 0,
          grande: parseFloat(sizeExtras.grande) || 0,
        },
        dirtExtras: {
          leve: parseFloat(dirtExtras.leve) || 0,
          normal: parseFloat(dirtExtras.normal) || 0,
          pesado: parseFloat(dirtExtras.pesado) || 0,
        },
        loyaltyDiscountPercent: parseFloat(loyaltyPercent) || 20,
        loyaltyThreshold: parseInt(loyaltyThreshold) || 5,
        companyName,
        companyPhone,
        companyAddress,
      };
      
      await saveSettings(updatedSettings);
      Alert.alert('Sucesso', 'Configurações salvas!');
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      Alert.alert('Erro', 'Não foi possível salvar as configurações');
    } finally {
      setLoading(false);
    }
  };

  if (!settings) {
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
      <View className="flex-row items-center px-5 pt-4 pb-2">
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
        </Pressable>
        <Text className="text-xl font-bold text-foreground ml-2">Configurações</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Dados da Empresa */}
        <View className="px-5 py-3">
          <Text className="text-base font-semibold text-foreground mb-3">Dados da Empresa</Text>
          <Card>
            <CardContent>
              <Input
                label="Nome da Empresa"
                value={companyName}
                onChangeText={setCompanyName}
                containerClassName="mb-2"
              />
              <Input
                label="Telefone"
                value={companyPhone}
                onChangeText={setCompanyPhone}
                keyboardType="phone-pad"
                containerClassName="mb-2"
              />
              <Input
                label="Endereço"
                value={companyAddress}
                onChangeText={setCompanyAddress}
                containerClassName="mb-0"
              />
            </CardContent>
          </Card>
        </View>

        {/* Preços por Veículo */}
        <View className="px-5 py-3">
          <Text className="text-base font-semibold text-foreground mb-3">Preços Base por Veículo</Text>
          <Card>
            <CardContent>
              {Object.entries(VEHICLE_TYPE_LABELS).map(([key, label]) => (
                <View key={key} className="flex-row items-center justify-between mb-3">
                  <Text className="text-sm text-foreground flex-1">{label}</Text>
                  <View className="w-24">
                    <Input
                      value={vehiclePrices[key as VehicleType]}
                      onChangeText={(v) => setVehiclePrices({ ...vehiclePrices, [key]: v })}
                      keyboardType="decimal-pad"
                      containerClassName="mb-0"
                    />
                  </View>
                </View>
              ))}
            </CardContent>
          </Card>
        </View>

        {/* Acréscimos por Tamanho */}
        <View className="px-5 py-3">
          <Text className="text-base font-semibold text-foreground mb-3">Acréscimos por Tamanho</Text>
          <Card>
            <CardContent>
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-sm text-foreground flex-1">Pequeno</Text>
                <View className="w-24">
                  <Input
                    value={sizeExtras.pequeno}
                    onChangeText={(v) => setSizeExtras({ ...sizeExtras, pequeno: v })}
                    keyboardType="decimal-pad"
                    containerClassName="mb-0"
                  />
                </View>
              </View>
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-sm text-foreground flex-1">Médio</Text>
                <View className="w-24">
                  <Input
                    value={sizeExtras.medio}
                    onChangeText={(v) => setSizeExtras({ ...sizeExtras, medio: v })}
                    keyboardType="decimal-pad"
                    containerClassName="mb-0"
                  />
                </View>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-foreground flex-1">Grande</Text>
                <View className="w-24">
                  <Input
                    value={sizeExtras.grande}
                    onChangeText={(v) => setSizeExtras({ ...sizeExtras, grande: v })}
                    keyboardType="decimal-pad"
                    containerClassName="mb-0"
                  />
                </View>
              </View>
            </CardContent>
          </Card>
        </View>

        {/* Acréscimos por Sujeira */}
        <View className="px-5 py-3">
          <Text className="text-base font-semibold text-foreground mb-3">Acréscimos por Nível de Sujeira</Text>
          <Card>
            <CardContent>
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-sm text-foreground flex-1">Leve</Text>
                <View className="w-24">
                  <Input
                    value={dirtExtras.leve}
                    onChangeText={(v) => setDirtExtras({ ...dirtExtras, leve: v })}
                    keyboardType="decimal-pad"
                    containerClassName="mb-0"
                  />
                </View>
              </View>
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-sm text-foreground flex-1">Normal</Text>
                <View className="w-24">
                  <Input
                    value={dirtExtras.normal}
                    onChangeText={(v) => setDirtExtras({ ...dirtExtras, normal: v })}
                    keyboardType="decimal-pad"
                    containerClassName="mb-0"
                  />
                </View>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-foreground flex-1">Pesado</Text>
                <View className="w-24">
                  <Input
                    value={dirtExtras.pesado}
                    onChangeText={(v) => setDirtExtras({ ...dirtExtras, pesado: v })}
                    keyboardType="decimal-pad"
                    containerClassName="mb-0"
                  />
                </View>
              </View>
            </CardContent>
          </Card>
        </View>

        {/* Desconto Fidelidade */}
        <View className="px-5 py-3">
          <Text className="text-base font-semibold text-foreground mb-3">Desconto Fidelidade</Text>
          <Card>
            <CardContent>
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-sm text-foreground flex-1">Percentual de Desconto (%)</Text>
                <View className="w-24">
                  <Input
                    value={loyaltyPercent}
                    onChangeText={setLoyaltyPercent}
                    keyboardType="decimal-pad"
                    containerClassName="mb-0"
                  />
                </View>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-sm text-foreground flex-1">Após quantas lavagens</Text>
                <View className="w-24">
                  <Input
                    value={loyaltyThreshold}
                    onChangeText={setLoyaltyThreshold}
                    keyboardType="number-pad"
                    containerClassName="mb-0"
                  />
                </View>
              </View>
            </CardContent>
          </Card>
        </View>

        {/* Botão Salvar */}
        <View className="px-5 py-4">
          <Button onPress={handleSave} loading={loading} fullWidth>
            Salvar Configurações
          </Button>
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
  scrollContent: {
    flexGrow: 1,
  },
});
