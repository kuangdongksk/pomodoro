import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
  unit,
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
    <div className="space-y-2">
      <Label className="flex items-center justify-between">
        <span>{label}</span>
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </Label>
      <div className="flex items-center justify-center gap-3">
        <Button
          variant="outline"
          size="icon"
          onClick={handleDecrement}
          disabled={disabled || value <= min}
          className="h-10 w-10 rounded-full"
        >
          <Minus className="w-4 h-4" />
        </Button>
        <div className="w-20 h-12 bg-muted/50 rounded-xl flex items-center justify-center border">
          <Input
            type="number"
            min={min}
            max={max}
            value={value}
            onChange={handleInputChange}
            disabled={disabled}
            className="
              w-14 h-8
              text-center text-lg font-semibold
              bg-transparent border-0
              focus-visible:ring-0 focus-visible:ring-offset-0
              [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none
            "
          />
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={handleIncrement}
          disabled={disabled || value >= max}
          className="h-10 w-10 rounded-full"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};