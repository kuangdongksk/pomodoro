import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldTitle
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Minus, Plus } from "lucide-react";

interface NumberAdjusterProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
}

export const NumberAdjuster = ({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  disabled = false,
}: NumberAdjusterProps) => {
  const handleDecrement = () => {
    const newValue = Math.max(min, value - step);
    onChange(newValue);
  };

  const handleIncrement = () => {
    const newValue = Math.min(max, value + step);
    onChange(newValue);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value) || min;
    const clamped = Math.max(min, Math.min(max, val));
    onChange(clamped);
  };

  return (
    <Field orientation="vertical" data-disabled={disabled}>
      <FieldTitle>{label}</FieldTitle>
      <FieldContent className="flex flex-row items-center justify-center ">
        <div className="w-72 h-12 flex items-center justify-center gap-4">
          <Button
            className="rounded-full"
            variant="outline"
            size="icon"
            onClick={handleDecrement}
            disabled={disabled || value <= min}
          >
            <Minus data-icon="inline-start" />
          </Button>
          <Input
            aria-disabled={true}
            type="number"
            min={min}
            max={max}
            value={value}
            onChange={handleInputChange}
            disabled={true}
          />
          <Button
            className="rounded-full"
            variant="outline"
            size="icon"
            onClick={handleIncrement}
            disabled={disabled || value >= max}
          >
            <Plus data-icon="inline-start" />
          </Button>
        </div>
      </FieldContent>
    </Field>
  );
};
