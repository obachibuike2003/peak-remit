import { useWatch } from 'react-hook-form';
import { z } from 'zod';

import { FormAmount, FormInput, FormPicker } from '@/components/form-fields';
import { Lines } from '@/components/lines';
import { OrderScreen } from '@/components/order-screen';
import { Card } from '@/components/ui';
import { useOrderForm } from '@/hooks/use-order-form';
import { UserError } from '@/services/errors';
import { COUNTRIES, internationalFee } from '@/services/products';
import { type Country, type Order } from '@/services/types';
import { spacing } from '@/theme';
import { formatNaira, type Kobo, parseNaira } from '@/utils/money';
import { amountText, nameText, pick } from '@/utils/schema';

const schema = z.object({
  country: pick('Choose a country'),
  name: nameText('Enter the full name of the person'),
  account: z.string().trim().min(6, 'Enter their account or IBAN number'),
  amount: amountText(5_000_00),
});

const OPTIONS = COUNTRIES.map(({ name, currency }) => ({
  value: name,
  label: name,
  detail: currency,
}));

/** What the other person gets, rounded down to a cent. */
function theyGet(amount: Kobo, { symbol, rate }: Country) {
  const cents = Math.floor((amount * 100) / rate);
  const whole = String(Math.floor(cents / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${symbol} ${whole}.${String(cents % 100).padStart(2, '0')}`;
}

export default function InternationalScreen() {
  const form = useOrderForm(schema, { country: '', name: '', account: '', amount: '' });
  const [country, amount] = useWatch({ control: form.control, name: ['country', 'amount'] });
  const to = COUNTRIES.find((c) => c.name === country);
  const kobo = parseNaira(amount) ?? 0;

  const toOrder = ({ country, name, account, amount }: z.infer<typeof schema>): Order => {
    const to = COUNTRIES.find((c) => c.name === country);
    if (!to) throw new UserError('Choose a country');
    const kobo = parseNaira(amount) ?? 0;
    return {
      title: 'International payment',
      detail: `To ${name}, ${country}`,
      service: 'international',
      direction: 'out',
      amount: kobo,
      fee: internationalFee(kobo),
      lines: [
        { label: 'Person', value: name },
        { label: 'Country', value: country },
        { label: 'Account number', value: account },
        { label: 'They get', value: theyGet(kobo, to) },
        { label: 'Rate', value: `${to.symbol} 1 = ${formatNaira(to.rate)}` },
      ],
      done: {
        title: 'Money is on its way',
        body: `${name} will get ${theyGet(kobo, to)} in 1 to 2 working days.`,
      },
    };
  };

  return (
    <OrderScreen title="Send abroad" body="Send naira. They get their own money." form={form} toOrder={toOrder}>
      <FormPicker
        control={form.control}
        name="country"
        label="Country"
        placeholder="Choose a country"
        icon="globe-outline"
        options={OPTIONS}
      />
      <FormInput
        control={form.control}
        name="name"
        label="Full name of the person"
        placeholder="As it is on their bank account"
        autoCapitalize="words"
        autoComplete="off"
        maxLength={40}
      />
      <FormInput
        control={form.control}
        name="account"
        clean={(text) => text.replace(/[^a-z0-9]/gi, '').toUpperCase()}
        label="Account or IBAN number"
        placeholder="Ask them for it"
        autoCapitalize="characters"
        autoCorrect={false}
        autoComplete="off"
        maxLength={34}
      />
      <FormAmount control={form.control} name="amount" label="You send" />
      {to ? (
        <Card style={{ paddingHorizontal: spacing.lg }}>
          <Lines
            items={[
              { label: 'They get', value: theyGet(kobo, to), strong: true },
              { label: 'Rate (demo)', value: `${to.symbol} 1 = ${formatNaira(to.rate)}` },
              { label: 'Fee', value: kobo ? formatNaira(internationalFee(kobo)) : 'From \u20A6500' },
            ]}
          />
        </Card>
      ) : null}
    </OrderScreen>
  );
}
