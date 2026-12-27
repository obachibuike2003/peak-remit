import { useWatch } from 'react-hook-form';
import { z } from 'zod';

import { FormChips, FormDate, FormInput, FormList, FormPicker } from '@/components/form-fields';
import { OrderScreen } from '@/components/order-screen';
import { LoadError, Skeleton, Text } from '@/components/ui';
import { useOrderForm } from '@/hooks/use-order-form';
import { UserError } from '@/services/errors';
import { AIRPORTS } from '@/services/products';
import { useFlights } from '@/services/queries';
import { type Order } from '@/services/types';
import { radius } from '@/theme';
import { dateLabel } from '@/utils/date';
import { formatNaira } from '@/utils/money';
import { nameText, pick, pickDate } from '@/utils/schema';

const schema = z
  .object({
    from: pick('Choose where you are leaving from'),
    to: pick('Choose where you are going'),
    date: pickDate('Choose a day'),
    people: z.string(),
    name: nameText('Enter the name on the ticket'),
    flight: z.string(),
  })
  .refine((v) => v.from !== v.to, { path: ['to'], message: 'Choose a different city' });

const CITIES = AIRPORTS.map(({ city, country, code }) => ({
  value: code,
  label: city,
  detail: country,
}));

const cityOf = (code: string) => AIRPORTS.find((a) => a.code === code)?.city ?? code;

export default function FlightsScreen() {
  const form = useOrderForm(schema, { from: 'LOS', to: '', date: 0, people: '1', name: '', flight: '' });
  const [from, to, date, people] = useWatch({
    control: form.control,
    name: ['from', 'to', 'date', 'people'],
  });
  const flights = useFlights(from, to, date);
  const ready = from !== '' && to !== '' && from !== to && date > 0;

  const toOrder = ({ from, to, date, people, name, flight }: z.infer<typeof schema>): Order => {
    const chosen = flights.data?.find((f) => f.id === flight);
    if (!chosen) throw new UserError('Choose a flight from the list');
    const trip = `${cityOf(from)} to ${cityOf(to)}`;
    return {
      title: 'Flight booking',
      detail: trip,
      service: 'flights',
      direction: 'out',
      amount: chosen.price * Number(people),
      fee: 0,
      lines: [
        { label: 'Trip', value: `${trip}, one way` },
        { label: 'Travel date', value: dateLabel(date) },
        { label: 'Time', value: `${chosen.leaves} to ${chosen.lands}` },
        { label: 'Airline', value: chosen.airline },
        { label: 'Name on ticket', value: name },
        { label: 'People', value: people },
      ],
      done: {
        title: 'Your flight is booked',
        body: `${trip} on ${dateLabel(date)}. Be at the airport 2 hours early.`,
      },
      effect: { kind: 'codes', label: 'Booking code', count: 1, digits: 8 },
    };
  };

  return (
    <OrderScreen title="Book a flight" body="One-way tickets, in Nigeria and abroad." form={form} toOrder={toOrder}>
      <FormPicker
        control={form.control}
        name="from"
        label="From"
        placeholder="Leaving from"
        icon="airplane-outline"
        options={CITIES}
      />
      <FormPicker
        control={form.control}
        name="to"
        label="To"
        placeholder="Going to"
        icon="airplane-outline"
        options={CITIES}
      />
      <FormDate control={form.control} name="date" label="Travel day" firstDay={1} lastDay={330} />
      <FormChips
        control={form.control}
        name="people"
        label="How many people?"
        options={['1', '2', '3', '4'].map((value) => ({ value, label: value }))}
      />
      <FormInput
        control={form.control}
        name="name"
        label="Name on the ticket"
        placeholder="As it is on the ID card"
        autoComplete="name"
        textContentType="name"
        autoCapitalize="words"
        maxLength={40}
      />

      {ready ? (
        <>
          <Text variant="heading" accessibilityRole="header">
            {cityOf(from)} to {cityOf(to)}
          </Text>
          {flights.isError ? (
            <LoadError what="flights" onRetry={flights.refetch} />
          ) : !flights.data ? (
            <Skeleton height={200} round={radius.card} />
          ) : (
            <FormList
              control={form.control}
              name="flight"
              choices={flights.data.map((f) => ({
                id: f.id,
                title: f.airline,
                detail: `${f.leaves} to ${f.lands}`,
                side: formatNaira(f.price * Number(people), { trimZeros: true }),
              }))}
            />
          )}
        </>
      ) : (
        <Text variant="caption" color="textSecondary">
          Choose two cities and a day to see flights.
        </Text>
      )}
    </OrderScreen>
  );
}
