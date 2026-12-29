import { records, reply } from './records';
import { type Device, type Notice, type Profile } from './types';

export const profile = {
  get: (): Promise<Profile> =>
    reply(
      {
        ...records.profile,
        tier: records.account.kind === 'business' ? records.business.tier : records.profile.tier,
      },
      250,
    ),
  async setFrozen(frozen: boolean) {
    await reply(null, 500);
    records.profile = { ...records.profile, frozen };
  },
  /** Demo only: no document is taken or sent. */
  async upgrade() {
    await reply(null, 2000);
    records.profile = { ...records.profile, tier: 3 };
  },

  getDevices: (): Promise<Device[]> => reply([...records.devices], 300),
  async removeDevice(id: string) {
    await reply(null, 500);
    records.devices = records.devices.filter((d) => d.current || d.id !== id);
  },

  /** Newest first. News about the business shows only while the business account is open. */
  getNotices: (): Promise<Notice[]> =>
    reply(
      records.notices.filter(
        (n) => records.account.kind === 'business' || (n.kind !== 'sale' && n.kind !== 'business'),
      ),
      300,
    ),
  async readNotices() {
    await reply(null, 200);
    records.notices = records.notices.map((n) => ({ ...n, read: true }));
  },
};
