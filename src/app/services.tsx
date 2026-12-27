import { router } from 'expo-router';

import { DetailScreen } from '@/components/detail-screen';
import { SERVICES } from '@/components/service-catalog';
import { ServiceGrid } from '@/components/service-grid';
import { Button } from '@/components/ui';

export default function ServicesScreen() {
  return (
    <DetailScreen title="All services">
      <ServiceGrid services={SERVICES} />
      <Button
        variant="secondary"
        icon="options-outline"
        label="Customise Home"
        onPress={() => router.push('/customize')}
      />
    </DetailScreen>
  );
}
