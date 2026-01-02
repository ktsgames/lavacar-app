import { ScrollView, Text, View, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import { Card, CardContent } from "@/components/ui/card";
import { IconSymbol, IconSymbolName } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

interface MenuItem {
  title: string;
  description: string;
  icon: IconSymbolName;
  route: string;
  color: string;
}

const menuItems: MenuItem[] = [
  {
    title: 'Funcionários',
    description: 'Gerenciar equipe e comissões',
    icon: 'person.2.fill',
    route: '/employees',
    color: '#1E3A5F',
  },
  {
    title: 'Financeiro',
    description: 'Relatórios e fechamentos',
    icon: 'chart.bar.fill',
    route: '/financial',
    color: '#22C55E',
  },
  {
    title: 'Relatórios',
    description: 'Análises detalhadas',
    icon: 'doc.text.fill',
    route: '/reports',
    color: '#F59E0B',
  },
  {
    title: 'Agendamento',
    description: 'Agenda de serviços',
    icon: 'calendar',
    route: '/schedule',
    color: '#8B5CF6',
  },
  {
    title: 'Contas',
    description: 'A pagar e a receber',
    icon: 'banknote.fill',
    route: '/bills',
    color: '#EF4444',
  },
  {
    title: 'Configurações',
    description: 'Preços e preferências',
    icon: 'gearshape.fill',
    route: '/settings',
    color: '#6B7280',
  },
];

export default function MenuScreen() {
  const router = useRouter();
  const colors = useColors();

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View className="px-5 pt-4 pb-4">
          <Text className="text-2xl font-bold text-foreground">Menu</Text>
          <Text className="text-sm text-muted">Acesse todas as funcionalidades</Text>
        </View>

        {/* Menu Items */}
        <View className="px-5">
          {menuItems.map((item, index) => (
            <Card 
              key={index} 
              className="mb-3"
              onPress={() => router.push(item.route as any)}
            >
              <CardContent>
                <View className="flex-row items-center">
                  <View 
                    className="w-12 h-12 rounded-xl items-center justify-center mr-4"
                    style={{ backgroundColor: `${item.color}20` }}
                  >
                    <IconSymbol name={item.icon} size={24} color={item.color} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-foreground">{item.title}</Text>
                    <Text className="text-sm text-muted">{item.description}</Text>
                  </View>
                  <IconSymbol name="chevron.right" size={20} color={colors.muted} />
                </View>
              </CardContent>
            </Card>
          ))}
        </View>

        {/* Versão do App */}
        <View className="items-center py-8">
          <Text className="text-sm text-muted">LavaCar v1.0.0</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 100,
  },
});
