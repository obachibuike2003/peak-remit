import { useController, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { BankPicker } from '@/components/bank-picker';
import { DemoNote } from '@/components/demo-note';
import { FormAmount, FormDate, FormInput } from '@/components/form-fields';
import { NameCheck } from '@/components/name-check';
import { OrderScreen } from '@/components/order-screen';
import { useOrderForm } from '@/hooks/use-order-form';
import { UserError } from '@/services/errors';
import { useAccountName } from '@/services/queries';
import { type Order } from '@/services/types';
import { dateLabel } from '@/utils/date';
import { parseNaira } from '@/utils/money';
import { amountText, digitsText, nameText, onlyDigits, pick, pickDate } from '@/utils/schema';

const schema = z.object({
  item: nameText('Say what you are buying'),
  account: digitsText(10, 'account number'),
  bank: pick('Choose the bank'),
  amount: amountText(500_00),
  deliverBy: pickDate('Choose the day the vendor promised'),
});

export default function NewEscrowScreen() {
  const form = useOrderForm(schema, { item: '', account: '', bank: '', amount: '', deliverBy: 0 });
  const [account, bank] = useWatch({ control: form.control, name: ['account', 'bank'] });
  const picker = useController({ control: form.control, name: 'bank' });
  const vendor = useAccountName(bank || null, account);

  const toOrder = ({ item, account, bank, amount, deliverBy }: z.infer<typeof schema>): Order => {
    if (!vendor.data) throw new UserError('Wait for the name check, then continue.');
    const name = vendor.data;
    return {
      title: 'Pay on delivery',
      detail: `${item}, ${name}`,
      service: 'escrow',
      direction: 'out',
      amount: parseNaira(amount) ?? 0,
      fee: 0,
      lines: [
        { label: 'Goods', value: item },
        { label: 'Vendor', value: name },
        { label: 'Vendor account', value: `${bank}, ${account}` },
        { label: 'Should come by', value: dateLabel(deliverBy) },
        { label: 'Vendor gets paid', value: 'After you get your goods' },
      ],
      done: {
        title: 'We are holding your money',
        body: `${name} is paid only after you say the goods came. Find the order in Pay on delivery.`,
      },
      effect: { kind: 'escrow', item, vendor: { name, bank, account }, deliverBy },
    };
  };

  return (
    <OrderScreen
      title="Pay a vendor"
      body="We hold the money until your goods come."
      form={form}
      toOrder={toOrder}
      disabled={vendor.isError}>
      <FormInput
        control={form.control}
        name="item"
        label="What are you buying?"
        placeholder="Shoes, phone, fabric"
        maxLength={30}
      />
      <FormInput
        control={form.control}
        name="account"
        clean={onlyDigits(10)}
        label="Vendor's account number"
        placeholder="10 digits"
        keyboardType="number-pad"
        autoComplete="off"
      />
      <BankPicker
        value={bank}
        onChange={picker.field.onChange}
        error={picker.fieldState.error?.message}
      />
      <NameCheck
        check={vendor}
        idle={
          <DemoNote
            text="Demo: the names are made up."
            action={{
              label: 'Fill it in',
              onPress: () => {
                form.setValue('item', 'Leather shoes');
                form.setValue('account', '0147258369');
                form.setValue('bank', 'GTBank');
              },
            }}
          />
        }
      />
      <FormAmount
        control={form.control}
        name="amount"
        quick={['5,000', '10,000', '20,000', '50,000']}
      />
      <FormDate
        control={form.control}
        name="deliverBy"
        label="When should it come?"
        lastDay={60}
        hint="The day the vendor promised."
      />
    </OrderScreen>
  );
}
