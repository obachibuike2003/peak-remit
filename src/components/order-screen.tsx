import { type ReactNode } from 'react';

import { FormError } from '@/components/form-error';
import { Offline } from '@/components/offline';
import { StepScreen } from '@/components/step-screen';
import { Button } from '@/components/ui';
import { useOnline } from '@/hooks/use-online';
import { type Order } from '@/services/types';

/** First step of any payment that is not a bank transfer: the form. Review and PIN come after. */
export function OrderScreen<T>({
  title,
  body,
  form,
  toOrder,
  disabled = false,
  children,
}: {
  title: string;
  body?: string;
  form: {
    submit: (toOrder: (values: T) => Order) => void;
    busy: boolean;
    problem: string | null;
  };
  /** Runs when the form is valid. Throw a UserError to show it above the button. */
  toOrder: (values: T) => Order;
  disabled?: boolean;
  children: ReactNode;
}) {
  const online = useOnline();
  return (
    <StepScreen
      step={1}
      steps={3}
      title={title}
      body={body}
      footer={
        <>
          <FormError message={form.problem} />
          <Button
            label="Continue"
            onPress={() => form.submit(toOrder)}
            loading={form.busy}
            disabled={disabled || !online}
          />
        </>
      }>
      <Offline />
      {children}
    </StepScreen>
  );
}
