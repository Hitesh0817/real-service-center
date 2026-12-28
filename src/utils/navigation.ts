/**
 * Navigation & External Link Utilities for Real Service Center
 * Guaranteed cross-browser, iframe-safe link opening for WhatsApp and Google Maps Directions.
 */

export const DEPOT_PHONE = '+917827786657';
export const DEPOT_PHONE_CLEAN = '917827786657';
export const DEPOT_EMAIL = 'realservicetoto@gmail.com';
export const DEPOT_COORDINATES = {
  lat: 28.4654448,
  lng: 77.0211111,
};
export const DEPOT_FULL_ADDRESS =
  'sai enclave, Plot No 17, Old Railway Rd, nearby Prem Mandir, Pratap Nagar, Sector 8, Gurugram, Haryana 122001';

export const GOOGLE_MAPS_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${DEPOT_COORDINATES.lat},${DEPOT_COORDINATES.lng}`;
export const GOOGLE_MAPS_PLACE_URL = `https://maps.google.com/?q=${DEPOT_COORDINATES.lat},${DEPOT_COORDINATES.lng}`;

export const getWhatsAppUrl = (message?: string): string => {
  const defaultText =
    'Hello Real Service Center Gurugram, I need authentic TOTO spare parts identification and quotation.';
  const text = encodeURIComponent(message || defaultText);
  return `https://wa.me/${DEPOT_PHONE_CLEAN}?text=${text}`;
};

export const getWhatsAppApiUrl = (message?: string): string => {
  const defaultText =
    'Hello Real Service Center Gurugram, I need authentic TOTO spare parts identification and quotation.';
  const text = encodeURIComponent(message || defaultText);
  return `https://api.whatsapp.com/send?phone=${DEPOT_PHONE_CLEAN}&text=${text}`;
};

/**
 * Bulletproof WhatsApp Opener:
 * Works in iframes, standalone tabs, mobile browsers, and desktop.
 */
export const openWhatsAppChat = (message?: string): void => {
  const waUrl = getWhatsAppUrl(message);
  try {
    const win = window.open(waUrl, '_blank');
    if (win && !win.closed) {
      try {
        win.focus();
      } catch {
        // ignore cross-origin focus errors
      }
      return;
    }
  } catch (e) {
    console.warn('window.open blocked:', e);
  }

  // Safe fallback via DOM anchor click
  try {
    const a = document.createElement('a');
    a.href = waUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      if (document.body.contains(a)) {
        document.body.removeChild(a);
      }
    }, 250);
  } catch (err) {
    console.warn('Anchor fallback failed:', err);
  }
};

/**
 * Bulletproof Google Maps Directions Opener:
 * Resolves directions to the exact Gurugram Depot with coordinate precision & address matching.
 */
export const openGoogleMapsDirections = (): void => {
  const directionsUrl = GOOGLE_MAPS_DIRECTIONS_URL;
  try {
    const win = window.open(directionsUrl, '_blank');
    if (win && !win.closed) {
      try {
        win.focus();
      } catch {
        // ignore cross-origin focus errors
      }
      return;
    }
  } catch (e) {
    console.warn('window.open blocked:', e);
  }

  // Safe fallback via DOM anchor click
  try {
    const a = document.createElement('a');
    a.href = directionsUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      if (document.body.contains(a)) {
        document.body.removeChild(a);
      }
    }, 250);
  } catch (err) {
    console.warn('Anchor fallback failed:', err);
  }
};

/**
 * Universal clipboard copy helper
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textArea);
    return success;
  } catch {
    return false;
  }
};
