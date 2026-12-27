import { records, reply } from './records';
import { type Device, type Notice, type Profile } from './types';

export const profile = {
  get: (): Promise<Profile> => reply({ ...records.profile }, 250),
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

  /** Newest first. */
  getNotices: (): Promise<Notice[]> => reply([...records.notices], 300),
  async readNotices() {
    await reply(null, 200);
    records.notices = records.notices.map((n) => ({ ...n, read: true }));
  },
};
