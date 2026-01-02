import { View, Text, TextInput, TextInputProps, Pressable, StyleSheet } from "react-native";
import { cn } from "@/lib/utils";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol, IconSymbolName } from "./icon-symbol";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: IconSymbolName;
  rightIcon?: IconSymbolName;
  onRightIconPress?: () => void;
  containerClassName?: string;
}

export function Input({
  label,
  error,
  leftIcon,
  rightIcon,
  onRightIconPress,
  containerClassName,
  className,
  ...props
}: InputProps) {
  const colors = useColors();

  return (
    <View className={cn("mb-4", containerClassName)}>
      {label && (
        <Text className="text-sm font-medium text-foreground mb-1.5">{label}</Text>
      )}
      <View
        className={cn(
          "flex-row items-center bg-surface border rounded-xl px-3",
          error ? "border-error" : "border-border"
        )}
      >
        {leftIcon && (
          <IconSymbol name={leftIcon} size={20} color={colors.muted} style={styles.leftIcon} />
        )}
        <TextInput
          className={cn(
            "flex-1 py-3 text-base text-foreground",
            leftIcon && "pl-2",
            rightIcon && "pr-2",
            className
          )}
          placeholderTextColor={colors.muted}
          {...props}
        />
        {rightIcon && (
          <Pressable onPress={onRightIconPress} style={styles.rightIcon}>
            <IconSymbol name={rightIcon} size={20} color={colors.muted} />
          </Pressable>
        )}
      </View>
      {error && <Text className="text-sm text-error mt-1">{error}</Text>}
    </View>
  );
}

interface SelectOption {
  label: string;
  value: string;
}

interface SelectProps {
  label?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
}

export function Select({ label, value, options, onChange, error, placeholder }: SelectProps) {
  const colors = useColors();
  const selectedOption = options.find(o => o.value === value);

  return (
    <View className="mb-4">
      {label && (
        <Text className="text-sm font-medium text-foreground mb-1.5">{label}</Text>
      )}
      <View className="flex-row flex-wrap gap-2">
        {options.map((option) => (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.selectOption,
              option.value === value && styles.selectOptionActive,
              pressed && styles.pressed,
            ]}
          >
            <Text
              className={cn(
                "text-sm font-medium",
                option.value === value ? "text-white" : "text-foreground"
              )}
            >
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>
      {error && <Text className="text-sm text-error mt-1">{error}</Text>}
    </View>
  );
}

interface CheckboxGroupProps {
  label?: string;
  options: SelectOption[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
}

export function CheckboxGroup({ label, options, selectedValues, onChange }: CheckboxGroupProps) {
  const colors = useColors();

  const toggleValue = (value: string) => {
    if (selectedValues.includes(value)) {
      onChange(selectedValues.filter(v => v !== value));
    } else {
      onChange([...selectedValues, value]);
    }
  };

  return (
    <View className="mb-4">
      {label && (
        <Text className="text-sm font-medium text-foreground mb-2">{label}</Text>
      )}
      <View className="gap-2">
        {options.map((option) => {
          const isSelected = selectedValues.includes(option.value);
          return (
            <Pressable
              key={option.value}
              onPress={() => toggleValue(option.value)}
              style={({ pressed }) => [
                styles.checkboxItem,
                pressed && styles.pressed,
              ]}
            >
              <View
                className={cn(
                  "w-5 h-5 rounded border-2 items-center justify-center mr-3",
                  isSelected ? "bg-primary border-primary" : "border-border"
                )}
              >
                {isSelected && (
                  <IconSymbol name="checkmark" size={14} color="#FFFFFF" />
                )}
              </View>
              <Text className="text-base text-foreground flex-1">{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  leftIcon: {
    marginRight: 4,
  },
  rightIcon: {
    padding: 4,
  },
  selectOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  selectOptionActive: {
    backgroundColor: '#1E3A5F',
    borderColor: '#1E3A5F',
  },
  pressed: {
    opacity: 0.7,
  },
  checkboxItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#F5F7FA',
    borderRadius: 8,
  },
});
