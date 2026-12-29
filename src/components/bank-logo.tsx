import { Image } from 'expo-image';
import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Logo } from '@/components/logo';
import { Icon } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { HOME_BANK } from '@/services/banks';
import { radius } from '@/theme';

const LOGOS: Record<string, number> = {
  'Access Bank': require('@/assets/banks/access.png'),
  'ALAT by Wema': require('@/assets/banks/alat.png'),
  Carbon: require('@/assets/banks/carbon.png'),
  Citibank: require('@/assets/banks/citibank.png'),
  Ecobank: require('@/assets/banks/ecobank.png'),
  FairMoney: require('@/assets/banks/fairmoney.png'),
  FCMB: require('@/assets/banks/fcmb.png'),
  'Fidelity Bank': require('@/assets/banks/fidelity.png'),
  'First Bank': require('@/assets/banks/first-bank.png'),
  'Globus Bank': require('@/assets/banks/globus.png'),
  GTBank: require('@/assets/banks/gtbank.png'),
  'Jaiz Bank': require('@/assets/banks/jaiz.png'),
  'Keystone Bank': require('@/assets/banks/keystone.png'),
  Kuda: require('@/assets/banks/kuda.png'),
  'Lotus Bank': require('@/assets/banks/lotus.png'),
  'MoMo PSB': require('@/assets/banks/momo.png'),
  Moniepoint: require('@/assets/banks/moniepoint.png'),
  Nomba: require('@/assets/banks/nomba.png'),
  OPay: require('@/assets/banks/opay.png'),
  'Optimus Bank': require('@/assets/banks/optimus.png'),
  PalmPay: require('@/assets/banks/palmpay.png'),
  'Parallex Bank': require('@/assets/banks/parallex.png'),
  'Polaris Bank': require('@/assets/banks/polaris.png'),
  'PremiumTrust Bank': require('@/assets/banks/premiumtrust.png'),
  'Providus Bank': require('@/assets/banks/providus.png'),
  Rubies: require('@/assets/banks/rubies.png'),
  'Signature Bank': require('@/assets/banks/signature.png'),
  'SmartCash PSB': require('@/assets/banks/smartcash.png'),
  Sparkle: require('@/assets/banks/sparkle.png'),
  'Stanbic IBTC': require('@/assets/banks/stanbic.png'),
  'Standard Chartered': require('@/assets/banks/standard-chartered.png'),
  'Sterling Bank': require('@/assets/banks/sterling.png'),
  'SunTrust Bank': require('@/assets/banks/suntrust.png'),
  TAJBank: require('@/assets/banks/taj.png'),
  'Titan Trust Bank': require('@/assets/banks/titan.png'),
  UBA: require('@/assets/banks/uba.png'),
  'Union Bank': require('@/assets/banks/union.png'),
  'Unity Bank': require('@/assets/banks/unity.png'),
  'VFD (VBank)': require('@/assets/banks/vfd.png'),
  'Wema Bank': require('@/assets/banks/wema.png'),
  'Zenith Bank': require('@/assets/banks/zenith.png'),
};

/** Round bank logo. The name is always written next to it, so screen readers skip it. */
export function BankLogo({ bank, size = 40 }: { bank: string; size?: number }) {
  return (
    <RoundLogo source={LOGOS[bank]} size={size}>
      {bank === HOME_BANK ? (
        <Logo size={size * 0.62} />
      ) : (
        <Icon name="business-outline" size={size * 0.5} color="controlInk" />
      )}
    </RoundLogo>
  );
}

/** A company's logo in a circle. The children show when there is no picture. */
export function RoundLogo({
  source,
  size,
  children,
}: {
  source?: number;
  size: number;
  children?: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View
      accessible={false}
      style={[
        styles.logo,
        { width: size, height: size, backgroundColor: colors.control, borderColor: colors.border },
      ]}>
      {source ? <Image source={source} alt="" accessible={false} style={styles.fill} /> : children}
    </View>
  );
}

const styles = StyleSheet.create({
  logo: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  fill: { width: '100%', height: '100%' },
});
