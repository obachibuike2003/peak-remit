/**
 * Business details that raise the business account from Level 2 to Level 5. Demo only: nothing is
 * checked for real. The CAC and tax numbers are compared with made-up ones and never kept.
 */
import { UserError } from './errors';
import { notify, records, reply } from './records';
import { type BusinessDetails, type Tier } from './types';

export const DEMO_BUSINESS = {
  name: 'Adaeze Stores',
  type: 'Business name',
  cac: '1234567',
  work: 'Fashion and clothes',
  address: '12 Allen Avenue, Ikeja, Lagos',
  tax: '1000000001',
  owner: 'Adaeze Okonkwo',
  share: '100',
};

export const BUSINESS_TYPES = ['Business name', 'Limited company', 'NGO or church'];

export const BUSINESS_WORK = [
  'Fashion and clothes',
  'Food and drinks',
  'Phones and electronics',
  'Beauty and health',
  'Transport and delivery',
  'Building and repairs',
  'Farming',
  'School or training',
  'Something else',
];

/** The papers for Level 5. */
export const PAPERS = [
  { id: 'cac', title: 'CAC certificate' },
  { id: 'address', title: 'Bill with the business address' },
  { id: 'id', title: "Owner's ID card" },
] as const;

/** Goes up one level only, so no step can be skipped. */
function rise(to: Tier, details: Partial<BusinessDetails>) {
  if (records.business.tier !== to - 1) {
    throw new UserError('Your level has already changed. Go back and open this page again.');
  }
  records.business = { ...records.business, ...details, tier: to };
  notify('business', `Your business is on Level ${to}`, 'You can now send more each day.');
}

const onlyDemo = (typed: string, demo: string) => {
  if (typed !== demo) throw new UserError('Use the demo number only. Tap "Fill it in".');
};

export const business = {
  get: (): Promise<BusinessDetails> => reply({ ...records.business }, 300),
  async register({ name, type, cac }: { name: string; type: string; cac: string }) {
    await reply(null, 1500);
    onlyDemo(cac, DEMO_BUSINESS.cac);
    rise(3, { name, type });
  },
  async describe({ work, address, tax }: { work: string; address: string; tax: string }) {
    await reply(null, 1500);
    onlyDemo(tax, DEMO_BUSINESS.tax);
    rise(4, { work, address });
  },
  /** No document is taken or sent. */
  async prove({ owner, share }: { owner: string; share: string }) {
    await reply(null, 1500);
    rise(5, { owner, share: Number(share) });
  },
};
