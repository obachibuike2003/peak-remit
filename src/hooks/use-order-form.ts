import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { type DefaultValues, type FieldValues, useForm } from 'react-hook-form';
import { type z } from 'zod';

import { bank } from '@/services/bank';
import { errorMessage, UserError } from '@/services/errors';
import { type Order } from '@/services/types';
import { usePay } from '@/store/pay';
import { formatNaira } from '@/utils/money';

/**
 * Checks the balance, then opens the review page.
 * A form opened with `auto=1` makes a payment that repeats. That money leaves later, so
 * the balance is not checked yet.
 */
export function useCheckout() {
  const start = usePay((s) => s.start);
  const { auto } = useLocalSearchParams<{ auto?: string }>();
  return async (order: Order) => {
    if (!auto && order.direction === 'out') {
      const { balance } = await bank.getAccount();
      const total = order.amount + order.fee;
      if (total > balance) {
        throw new UserError(
          `Not enough money. You need ${formatNaira(total)} and you have ${formatNaira(balance)}.`,
        );
      }
      await bank.canSend(order.amount, order.service);
    }
    start(order, auto ? 'month' : undefined);
    router.push('/pay/review');
  };
}

/** A form that ends in a payment. Give it to <OrderScreen>, which builds the order. */
export function useOrderForm<T extends FieldValues>(
  schema: z.ZodType<T, T>,
  defaultValues: DefaultValues<T>,
) {
  const checkout = useCheckout();
  const form = useForm<T>({ resolver: zodResolver(schema), defaultValues });
  const submit = (toOrder: (values: T) => Order) =>
    form.handleSubmit(async (values) => {
      try {
        await checkout(toOrder(values));
      } catch (error) {
        form.setError('root', { message: errorMessage(error) });
      }
    })();
  return {
    control: form.control,
    setValue: form.setValue,
    submit,
    busy: form.formState.isSubmitting,
    problem: form.formState.errors.root?.message ?? null,
  };
}
