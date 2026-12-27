import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { UserError } from '@/services/errors';

/** Makes a PDF and opens the phone's share menu. */
export async function shareDocument(html: string, title: string) {
  if (!(await Sharing.isAvailableAsync())) {
    throw new UserError('This phone cannot share files.');
  }
  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
    dialogTitle: title,
  });
}
