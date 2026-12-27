import { PaymentResult } from '@/components/payment-result';
import { useTransfer } from '@/store/transfer';
import { formatNaira } from '@/utils/money';

export default function SendResultScreen() {
  const retry = useTransfer((s) => s.retry);
  return (
    <PaymentResult
      nameLabel="To"
      onRetry={retry}
      retryHref="/send/review"
      words={(t) => ({
        successful: {
          title: 'Money sent',
          body: `${t.title} has received ${formatNaira(-t.amount)}.`,
        },
        pending: {
          title: 'Still on its way',
          body: 'The other bank is slow right now. Do not send it again. We will update you.',
        },
        failed: {
          title: 'Money not sent',
          body: 'The other bank did not answer. Your money is still in your account.',
        },
        reversed: {
          title: 'Money returned to you',
          body: 'The other bank could not take it. The money and the fee are back in your account.',
        },
      })}
    />
  );
}
