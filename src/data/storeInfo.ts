const DEFAULT_NAME = 'JB STORE';

/** Store name, address and phone from the saved settings, for printed documents. */
export function readStore() {
  try {
    const settings = JSON.parse(localStorage.getItem('jbstore_settings') ?? '{}') as {
      name?: string;
      address?: string;
      phone?: string;
    };
    return {
      name: settings.name?.trim() || DEFAULT_NAME,
      address: settings.address?.trim() || '',
      phone: settings.phone?.trim() || '',
    };
  } catch {
    return { name: DEFAULT_NAME, address: '', phone: '' };
  }
}
