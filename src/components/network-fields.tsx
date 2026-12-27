import { type Control, type FieldValues, type FieldPath } from 'react-hook-form';

import { FormChips, FormInput } from '@/components/form-fields';
import { NETWORKS } from '@/services/products';

export const NETWORK_OPTIONS = NETWORKS.map((value) => ({ value, label: value }));

/** Phone number box and network buttons, used by airtime and data. */
export function NetworkFields<T extends FieldValues>({
  control,
  phone,
  network,
}: {
  control: Control<T>;
  phone: FieldPath<T>;
  network: FieldPath<T>;
}) {
  return (
    <>
      <FormInput
        control={control}
        name={phone}
        label="Phone number"
        placeholder="0803 555 0142"
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        maxLength={17}
      />
      <FormChips control={control} name={network} label="Network" options={NETWORK_OPTIONS} />
    </>
  );
}
