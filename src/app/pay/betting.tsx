import { useWatch } from 'react-hook-form';
import { z } from 'zod';

import { bettingLogo } from '@/components/betting-logo';
import { DemoNote } from '@/components/demo-note';
import { FormAmount, FormInput, FormPicker } from '@/components/form-fields';
import { NameCheck } from '@/components/name-check';
import { OrderScreen } from '@/components/order-screen';
import { Text } from '@/components/ui';
import { useOrderForm } from '@/hooks/use-order-form';
import { UserError } from '@/services/errors';
import { BETTING_COMPANIES } from '@/services/products';
import { useCustomer } from '@/services/queries';
import { type Order } from '@/services/types';
import { parseNaira } from '@/utils/money';
import { amountText, digitsText, onlyDigits, pick } from '@/utils/schema';

/** Real user IDs differ from company to company. The demo uses one length for all. */
const ID_DIGITS = 8;

const schema = z.object({
  company: pick('Choose your betting company'),
  user: digitsText(ID_DIGITS, 'user ID'),
  amount: amountText(100_00),
});

const COMPANIES = BETTING_COMPANIES.map((name) => ({ value: name, label: name }));

export default function BettingScreen() {
  const form = useOrderForm(schema, { company: '', user: '', amount: '' });
  const [company, user] = useWatch({ control: form.control, name: ['company', 'user'] });
  const customer = useCustomer(company, user, ID_DIGITS);

  const toOrder = ({ company, user, amount }: z.infer<typeof schema>): Order => {
    if (!customer.data) throw new UserError('Wait for the name check, then continue.');
    return {
      title: 'Betting',
      detail: `${company}, ${user}`,
      service: 'betting',
      direction: 'out',
      amount: parseNaira(amount) ?? 0,
      fee: 0,
      lines: [
        { label: 'Company', value: company },
        { label: 'User ID', value: user },
        { label: 'Wallet name', value: customer.data },
      ],
      done: { title: 'Wallet funded', body: `The money is in your ${company} wallet.` },
    };
  };

  return (
    <OrderScreen
      title="Betting"
      body="Add money to your betting wallet."
      form={form}
      toOrder={toOrder}
      disabled={customer.isError}>
      <FormPicker
        control={form.control}
        name="company"
        label="Betting company"
        placeholder="Choose a company"
        icon="football-outline"
        picture={bettingLogo}
        options={COMPANIES}
      />
      <FormInput
        control={form.control}
        name="user"
        clean={onlyDigits(ID_DIGITS)}
        label="User ID"
        placeholder={`${ID_DIGITS} digits`}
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
                form.setValue('company', 'Bet9ja');
                form.setValue('user', '20481736');
              },
            }}
          />
        }
      />
      <FormAmount control={form.control} name="amount" quick={['500', '1,000', '2,000', '5,000']} />
      <Text variant="caption" color="textSecondary">
        For people 18 and over. Only bet money you can afford to lose. You can set a monthly
        betting limit in Budget.
      </Text>
    </OrderScreen>
  );
}
