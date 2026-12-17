import type { ReactNode } from "react";

type Props = {
  id: string;
  label: string;
  isOptional?: boolean;
  error?: string;
  className?: string;
  children: ReactNode;
};

/** 이름표와 오류 문구가 붙은 입력 칸 */
export function Field({ id, label, isOptional, error, className = "", children }: Props) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label} {isOptional && <span className="text-sm font-normal text-muted">선택</span>}
      </label>
      {children}
      <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-soon empty:hidden">
        {error}
      </p>
    </div>
  );
}
