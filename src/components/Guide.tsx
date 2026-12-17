import type { ReactNode } from "react";

type Props = { title: string; children: ReactNode; action?: ReactNode };

/** 보여 줄 것이 없을 때 이유와 다음에 할 일을 알려 준다. */
export function Guide({ title, children, action }: Props) {
  return (
    <div role="status" className="py-14 text-center">
      <p className="text-lg font-bold">{title}</p>
      <p className="mt-1 text-muted">{children}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
