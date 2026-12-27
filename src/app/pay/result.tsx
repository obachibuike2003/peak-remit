import { PaymentResult } from '@/components/payment-result';
import { usePay } from '@/store/pay';

export default function PayResultScreen() {
  const { order, retry } = usePay();
  const taking = order?.direction === 'in';
  return (
    <PaymentResult
      nameLabel="For"
      onRetry={retry}
      retryHref="/pay/review"
      words={() => ({
        successful: order?.done ?? { title: 'Done', body: 'It was successful.' },
        pending: {
          title: 'Still going through',
          body: taking
            ? 'This is taking longer than usual. Your money will come in when it is done.'
            : 'This is taking longer than usual. Do not pay again. We will update you.',
        },
        failed: {
          title: 'That did not work',
          body: taking
            ? 'Nothing has changed. You can try again.'
            : 'No money left your account. You can try again.',
        },
        reversed: {
          title: taking ? 'This was cancelled' : 'Money returned to you',
          body: taking
            ? 'Everything is back the way it was.'
            : 'It could not be completed, so the money and any fee are back in your account.',
        },
      })}
    />
  );
}
