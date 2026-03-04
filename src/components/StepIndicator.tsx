'use client';

const steps = [
  { num: 1, label: '업로드' },
  { num: 2, label: '생성 중' },
  { num: 3, label: '리뷰 & 수정' },
  { num: 4, label: '다운로드' },
] as const;

export default function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center justify-center gap-2 py-6">
      {steps.map((step, i) => (
        <div key={step.num} className="flex items-center">
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                step.num === currentStep
                  ? 'bg-blue-600 text-white'
                  : step.num < currentStep
                  ? 'bg-blue-100 text-blue-600'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {step.num < currentStep ? '✓' : step.num}
            </div>
            <span
              className={`text-sm font-medium ${
                step.num === currentStep
                  ? 'text-blue-600'
                  : step.num < currentStep
                  ? 'text-blue-400'
                  : 'text-gray-400'
              }`}
            >
              {step.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className={`w-12 h-0.5 mx-3 ${
                step.num < currentStep ? 'bg-blue-300' : 'bg-gray-200'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}
