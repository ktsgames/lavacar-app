import { View, Text } from "react-native";
import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "success" | "warning" | "error" | "info";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-muted/20",
  success: "bg-success/20",
  warning: "bg-warning/20",
  error: "bg-error/20",
  info: "bg-primary/20",
};

const variantTextClasses: Record<BadgeVariant, string> = {
  default: "text-muted",
  success: "text-success",
  warning: "text-warning",
  error: "text-error",
  info: "text-primary",
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <View className={cn("px-2 py-1 rounded-full", variantClasses[variant], className)}>
      <Text className={cn("text-xs font-medium", variantTextClasses[variant])}>
        {children}
      </Text>
    </View>
  );
}

// Status badges específicos para o LavaCar
export function ServiceStatusBadge({ status }: { status: "pendente" | "concluido" }) {
  return (
    <Badge variant={status === "concluido" ? "success" : "warning"}>
      {status === "concluido" ? "Concluído" : "Pendente"}
    </Badge>
  );
}

export function PaymentStatusBadge({ status }: { status: "pendente" | "pago" }) {
  return (
    <Badge variant={status === "pago" ? "success" : "error"}>
      {status === "pago" ? "Pago" : "Pendente"}
    </Badge>
  );
}
