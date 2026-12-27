import { UserError } from './errors';

/**
 * Pretend sign up and log in. No code is sent and nothing here leaves the phone.
 * Only the made-up numbers in DEMO are accepted, so nobody is asked for real details.
 * To go live, replace the function bodies with real API calls and keep the signatures.
 */
export const DEMO = {
  code: '482913',
  bvn: '22200000001',
  nin: '12300000002',
  passcode: '159753',
  /** Transaction PIN. */
  pin: '2580',
  /** The registered number, partly hidden. */
  phoneHint: '0803 *** 0142',
};

const MAX_TRIES = 5;

const wait = (ms = 700) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// Kept in memory only, and gone when the app restarts.
let passcode: string | null = null;
let triesLeft = MAX_TRIES;
let pin: string | null = null;
let pinTriesLeft = MAX_TRIES;

export const auth = {
  /** Would send an SMS. The demo code is shown on the screen instead. */
  sendCode: () => wait(),

  async checkCode(code: string) {
    await wait();
    if (code !== DEMO.code) throw new UserError('That code is not right. Check it and try again.');
  },

  async checkIdentity({ bvn, nin }: { bvn: string; nin: string }) {
    await wait(1000);
    if (bvn !== DEMO.bvn || nin !== DEMO.nin) {
      throw new UserError('Use the demo numbers only. Never type your real BVN or NIN here.');
    }
  },

  async checkSelfie({ fail = false } = {}) {
    await wait(2200);
    if (fail) throw new UserError('We could not see your face well. Find more light and try again.');
  },

  async setPasscode(next: string) {
    await wait();
    passcode = next;
    triesLeft = MAX_TRIES;
  },

  async setPin(next: string) {
    await wait();
    pin = next;
    pinTriesLeft = MAX_TRIES;
  },

  /** Asked for before any money leaves. */
  async checkPin(entered: string) {
    await wait(500);
    const locked = 'Too many wrong tries. Log out and log in again to unlock your PIN.';
    if (pinTriesLeft === 0) throw new UserError(locked);
    if (entered === DEMO.pin || entered === pin) {
      pinTriesLeft = MAX_TRIES;
      return;
    }
    pinTriesLeft -= 1;
    throw new UserError(
      pinTriesLeft === 0
        ? locked
        : `Wrong PIN. ${pinTriesLeft} ${pinTriesLeft === 1 ? 'try' : 'tries'} left.`,
    );
  },

  async signIn(entered: string) {
    await wait();
    if (triesLeft === 0) throw new UserError('Too many wrong tries. Reset your passcode.');
    if (entered === DEMO.passcode || entered === passcode) {
      triesLeft = MAX_TRIES;
      pinTriesLeft = MAX_TRIES;
      return;
    }
    triesLeft -= 1;
    throw new UserError(
      triesLeft === 0
        ? 'Too many wrong tries. Reset your passcode.'
        : `Wrong passcode. ${triesLeft} ${triesLeft === 1 ? 'try' : 'tries'} left.`,
    );
  },

  async biometric({ fail = false } = {}) {
    await wait(1400);
    if (fail) throw new UserError('We did not recognise you. Try again or use your passcode.');
  },
};
