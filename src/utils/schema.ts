import { z } from 'zod';

import { cleanPhone, isNigerianMobile } from './phone';
import { formatNaira, type Kobo, parseNaira } from './money';

/** Reusable form checks. Messages say what to do next. */
export const amountText = (least: Kobo) =>
  z.string().superRefine((text, issue) => {
    const kobo = parseNaira(text);
    if (!text) issue.addIssue({ code: 'custom', message: 'Enter an amount' });
    else if (kobo === null || kobo < least) {
      issue.addIssue({
        code: 'custom',
        message: `Enter at least ${formatNaira(least, { trimZeros: true })}`,
      });
    }
  });

export const phoneText = z
  .string()
  .refine((text) => isNigerianMobile(cleanPhone(text)), 'Enter an 11-digit Nigerian number');

export const digitsText = (count: number, what: string) =>
  z.string().refine((text) => text.length === count, `Enter the ${count}-digit ${what}`);

export const nameText = (message: string) => z.string().trim().min(2, message);

export const pick = (message: string) => z.string().min(1, message);

export const pickDate = (message: string) => z.number().min(1, message);

export const onlyDigits = (max: number) => (text: string) => text.replace(/\D/g, '').slice(0, max);
