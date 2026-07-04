import * as Contacts from 'expo-contacts';

export interface DeviceContact {
  id: string;
  name: string;
  phoneNumbers: string[];
  photoUrl?: string;
}

function normalizePhone(phone: string): string {
  return phone.replace(/[\s\-\(\)]/g, '');
}

export class ContactService {
  static async requestPermission(): Promise<boolean> {
    const { status } = await Contacts.requestPermissionsAsync();
    return status === 'granted';
  }

  static async getContacts(): Promise<DeviceContact[]> {
    const granted = await ContactService.requestPermission();
    if (!granted) return [];

    const { data } = await Contacts.getContactsAsync({
      fields: [
        Contacts.Fields.Name,
        Contacts.Fields.PhoneNumbers,
        Contacts.Fields.Image,
      ],
    });

    return data
      .filter(
        (c) =>
          c.name &&
          c.name.trim().length > 0 &&
          c.phoneNumbers &&
          c.phoneNumbers.length > 0,
      )
      .map((c) => ({
        id: c.id ?? String(c.name),
        name: c.name ?? 'Unknown',
        phoneNumbers: (c.phoneNumbers ?? []).map((p) =>
          normalizePhone(p.number ?? ''),
        ).filter(Boolean),
        photoUrl: c.image?.uri ?? undefined,
      }));
  }
}
