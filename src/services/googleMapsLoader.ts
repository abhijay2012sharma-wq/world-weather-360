let googleMapsPromise: Promise<void> | null = null;

export function getGoogleMapsApiKey(): string {
  return (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
}

export function isGoogleMapsConfigured(): boolean {
  return getGoogleMapsApiKey().length > 10;
}

export function loadGoogleMapsScript(): Promise<void> {
  if (googleMapsPromise) return googleMapsPromise;

  const key = getGoogleMapsApiKey();
  if (!key) {
    return Promise.reject(new Error('Google Maps API key not configured'));
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if ((window as any).google?.maps) {
    return Promise.resolve();
  }

  googleMapsPromise = new Promise<void>((resolve, reject) => {
    const existing = document.getElementById('ww360-gmaps-script');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Maps JS API')));
      return;
    }

    const script = document.createElement('script');
    script.id = 'ww360-gmaps-script';
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=places&v=weekly`;
    script.onload = () => resolve();
    script.onerror = () => {
      googleMapsPromise = null;
      reject(new Error('Google Maps JavaScript API failed to load. Check key restrictions and billing.'));
    };
    document.head.appendChild(script);
  });

  return googleMapsPromise;
}
