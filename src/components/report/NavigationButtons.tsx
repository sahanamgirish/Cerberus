"use client";

import { Check } from "lucide-react";

interface NavigationButtonsProps {
  currentStep: number;
  totalSteps: number;
  onPrevious: () => void;
  onNext: () => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export default function NavigationButtons({
  currentStep,
  totalSteps,
  onPrevious,
  onNext,
  onSubmit,
  isSubmitting = false,
}: NavigationButtonsProps) {
  return (
    <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/10">
      <button
        type="button"
        onClick={onPrevious}
        disabled={currentStep === 1 || isSubmitting}
        className="px-5 py-2.5 rounded-xl border border-white/10 text-xs sm:text-sm font-medium text-gray-300 hover:text-white hover:border-white/30 transition disabled:opacity-30 disabled:pointer-events-none"
      >
        ← Back
      </button>

      {currentStep < totalSteps ? (
        <button
          type="button"
          onClick={onNext}
          className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-xs sm:text-sm font-semibold text-white transition active:scale-95 shadow-md shadow-red-600/30"
        >
          Continue →
        </button>
      ) : (
        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting}
          className="px-7 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-xs sm:text-sm font-bold text-white transition active:scale-95 shadow-lg shadow-green-600/30 flex items-center gap-2 disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Submitting to Database...</span>
            </>
          ) : (
            <span className="flex items-center gap-1.5">
              <span>Submit Incident Report</span>
              <Check className="w-4 h-4" />
            </span>
          )}
        </button>
      )}
    </div>
  );
}
