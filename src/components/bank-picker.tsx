import { BankLogo } from '@/components/bank-logo';
import { PickerField } from '@/components/picker-field';
import { BANK_ALIASES, BANKS, POPULAR_BANKS } from '@/services/banks';

const OPTIONS = BANKS.map((name) => ({ value: name, label: name, keywords: BANK_ALIASES[name] }));

const logo = (bank: string, size: number) => <BankLogo bank={bank} size={size} />;

export function BankPicker({
  value,
  onChange,
  error,
}: {
  value: string | null;
  onChange: (bank: string) => void;
  error?: string;
}) {
  return (
    <PickerField
      label="Bank"
      placeholder="Choose a bank"
      icon="business-outline"
      picture={logo}
      popular={{ title: 'Popular banks', rest: 'All banks', values: POPULAR_BANKS }}
      options={OPTIONS}
      value={value ?? ''}
      onChange={onChange}
      error={error}
    />
  );
}
