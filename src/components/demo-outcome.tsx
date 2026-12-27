import { View } from 'react-native';

import { ChoiceChips } from '@/components/choice-chips';
import { DemoNote } from '@/components/demo-note';
import { statusLook } from '@/components/ui';
import { type PaymentStatus } from '@/services/types';
import { spacing } from '@/theme';

const RESULTS = (Object.keys(statusLook) as PaymentStatus[]).map((value) => ({
  value,
  label: statusLook[value].label,
}));

/** Demo only: choose how the payment will end. */
export function DemoOutcome({
  value,
  onChange,
}: {
  value: PaymentStatus;
  onChange: (value: PaymentStatus) => void;
}) {
  return (
    <View style={{ gap: spacing.md }}>
      <DemoNote text="Demo: pick the result you want to see." />
      <ChoiceChips options={RESULTS} value={value} onChange={onChange} />
    </View>
  );
}
