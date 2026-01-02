import { View, Text, Pressable, StyleSheet } from "react-native";
import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onPress?: () => void;
}

export function Card({ children, className, onPress }: CardProps) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          pressed && styles.pressed,
        ]}
      >
        <View className={cn("bg-surface rounded-xl p-4 border border-border", className)}>
          {children}
        </View>
      </Pressable>
    );
  }

  return (
    <View className={cn("bg-surface rounded-xl p-4 border border-border", className)}>
      {children}
    </View>
  );
}

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function CardHeader({ children, className }: CardHeaderProps) {
  return (
    <View className={cn("flex-row items-center justify-between mb-2", className)}>
      {children}
    </View>
  );
}

interface CardTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function CardTitle({ children, className }: CardTitleProps) {
  return (
    <Text className={cn("text-lg font-semibold text-foreground", className)}>
      {children}
    </Text>
  );
}

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export function CardContent({ children, className }: CardContentProps) {
  return (
    <View className={cn("", className)}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {},
  pressed: {
    opacity: 0.7,
  },
});
