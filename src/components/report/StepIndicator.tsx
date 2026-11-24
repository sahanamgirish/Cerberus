"use client";

import { Check } from "lucide-react";

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

export default function StepIndicator({ currentStep, totalSteps }: StepIndicatorProps) {
  const steps = [
    { number: 1, label: "Incident Info" },
    { number: 2, label: "Location" },
    { number: 3, label: "Evidence & Details" },
    { number: 4, label: "Review & Submit" },
  ];

  const progressPercent = ((currentStep - 1) / (totalSteps - 1)) * 100;

  return (
    <div className="mb-8">
      {/* Step Numbers & Labels */}
      <div className="flex justify-between items-center mb-3">
        {steps.map((step) => {
          const isCompleted = step.number < currentStep;
          const isCurrent = step.number === currentStep;

          return (
            <div key={step.number} className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  isCompleted
                    ? "bg-green-500 text-black shadow-md shadow-green-500/30"
                    : isCurrent
                    ? "bg-red-500 text-white shadow-md shadow-red-500/40 ring-4 ring-red-500/20"
                    : "bg-white/10 text-gray-400 border border-white/10"
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4 text-black stroke-[3]" /> : step.number}
              </div>
              <span
                className={`text-[11px] sm:text-xs mt-1.5 transition-colors hidden sm:block ${
                  isCurrent ? "text-white font-semibold" : isCompleted ? "text-green-400" : "text-gray-500"
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Progress Track */}
      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-red-600 to-red-400 transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}
