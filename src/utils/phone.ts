import { type Network } from '@/services/products';

/** Turns "+234 803 555 0142" into "08035550142". Other text only loses spaces and dashes. */
export const cleanPhone = (text: string) => text.replace(/[\s-]/g, '').replace(/^\+?234/, '0');

export const isNigerianMobile = (phone: string) => /^0[789][01]\d{8}$/.test(phone);

/** "0803 *** 0142" */
export const maskPhone = (phone: string) => `${phone.slice(0, 4)} *** ${phone.slice(-4)}`;

const PREFIXES: Record<Network, string> = {
  MTN: '0703 0706 0803 0806 0810 0813 0814 0816 0903 0906 0913 0916',
  Airtel: '0701 0708 0802 0808 0812 0901 0902 0904 0907 0912',
  Glo: '0705 0805 0807 0811 0815 0905 0915',
  '9mobile': '0809 0817 0818 0908 0909',
};

/** A good guess from the first four digits. People who moved network can change it. */
export function networkOf(phone: string): Network | null {
  const start = phone.slice(0, 4);
  if (start.length < 4) return null;
  const found = Object.entries(PREFIXES).find(([, list]) => list.includes(start));
  return (found?.[0] as Network | undefined) ?? null;
}
