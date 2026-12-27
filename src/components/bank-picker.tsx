import { PickerField } from '@/components/picker-field';
import { BANKS } from '@/services/banks';

const OPTIONS = BANKS.map((name) => ({ value: name, label: name }));

export function BankPicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (bank: string) => void;
}) {
  return (
    <PickerField
      label="Bank"
      placeholder="Choose a bank"
      icon="business-outline"
      options={OPTIONS}
      value={value ?? ''}
      onChange={onChange}
    />
  );
}
