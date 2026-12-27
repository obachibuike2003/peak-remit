import { useWatch } from 'react-hook-form';
import { z } from 'zod';

import { DemoNote } from '@/components/demo-note';
import { FormAmount, FormChips, FormInput, FormPicker } from '@/components/form-fields';
import { NameCheck } from '@/components/name-check';
import { OrderScreen } from '@/components/order-screen';
import { useOrderForm } from '@/hooks/use-order-form';
import { UserError } from '@/services/errors';
import { POWER_COMPANIES } from '@/services/products';
import { useCustomer } from '@/services/queries';
import { type Order } from '@/services/types';
import { parseNaira } from '@/utils/money';
import { amountText, digitsText, onlyDigits, pick } from '@/utils/schema';

const schema = z.object({
  company: pick('Choose your electricity company'),
  kind: z.string(),
  meter: digitsText(11, 'meter number'),
  amount: amountText(1_000_00),
});

const COMPANIES = POWER_COMPANIES.map((name) => ({ value: name, label: name }));

export default function ElectricityScreen() {
  const form = useOrderForm(schema, { company: '', kind: 'prepaid', meter: '', amount: '' });
  const [company, meter] = useWatch({ control: form.control, name: ['company', 'meter'] });
  const customer = useCustomer(company, meter, 11);

  const toOrder = ({ company, kind, meter, amount }: z.infer<typeof schema>): Order => {
    if (!customer.data) throw new UserError('Wait for the name check, then continue.');
    const prepaid = kind === 'prepaid';
    return {
      title: 'Electricity',
      detail: `${company}, ${kind}`,
      service: 'electricity',
      direction: 'out',
      amount: parseNaira(amount) ?? 0,
      fee: 0,
      lines: [
        { label: 'Company', value: company },
        { label: 'Meter number', value: meter },
        { label: 'Meter name', value: customer.data },
        { label: 'Type', value: prepaid ? 'Prepaid' : 'Postpaid' },
      ],
      done: prepaid
        ? { title: 'Here is your token', body: 'Type these 20 numbers into your meter.' }
        : { title: 'Bill paid', body: `Your ${company} bill has been paid.` },
      effect: prepaid ? { kind: 'codes', label: 'Meter token', count: 1, digits: 20 } : undefined,
    };
  };

  return (
    <OrderScreen
      title="Electricity"
      body="Buy units or pay your bill."
      form={form} toOrder={toOrder}
      disabled={customer.isError}>
      <FormPicker
        control={form.control}
        name="company"
        label="Electricity company"
        placeholder="Choose a company"
        icon="flash-outline"
        options={COMPANIES}
      />
      <FormChips
        control={form.control}
        name="kind"
        label="Meter type"
        options={[
          { value: 'prepaid', label: 'Prepaid' },
          { value: 'postpaid', label: 'Postpaid' },
        ]}
      />
      <FormInput
        control={form.control}
        name="meter"
        clean={onlyDigits(11)}
        label="Meter number"
        placeholder="11 digits"
        keyboardType="number-pad"
        autoComplete="off"
      />
      <NameCheck
        check={customer}
        idle={
          <DemoNote
            text="Demo: the names are made up."
            action={{
              label: 'Fill it in',
              onPress: () => {
                form.setValue('company', 'Ikeja Electric');
                form.setValue('meter', '45070912364');
              },
            }}
          />
        }
      />
      <FormAmount
        control={form.control}
        name="amount"
        quick={['2,000', '5,000', '10,000', '20,000']}
      />
    </OrderScreen>
  );
}
