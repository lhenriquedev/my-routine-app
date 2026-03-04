"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ScaleValue } from "@/lib/types";

interface ScaleInputProps {
  label: string;
  value?: ScaleValue;
  onChange: (value: ScaleValue) => void;
}

const VALUES: ScaleValue[] = [1, 2, 3, 4, 5];

export default function ScaleInput({ label, value, onChange }: ScaleInputProps) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      <div className="flex gap-2">
        {VALUES.map((currentValue) => (
          <Button
            key={currentValue}
            type="button"
            size="sm"
            variant={value === currentValue ? "default" : "outline"}
            className={cn("h-8 w-8 p-0")}
            onClick={() => onChange(currentValue)}
          >
            {currentValue}
          </Button>
        ))}
      </div>
    </div>
  );
}
