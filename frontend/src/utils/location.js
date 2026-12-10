export async function detectCurrentAddress() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      return reject(new Error('Geolocation is not supported by your browser.'));
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          if (!res.ok) throw new Error('Unable to fetch address details from coordinates.');
          const data = await res.json();
          const addr = data.address || {};

          const streetParts = [
            addr.house_number,
            addr.road,
            addr.neighbourhood || addr.suburb || addr.residential || addr.quarter
          ].filter(Boolean);

          resolve({
            street: streetParts.join(', ') || data.display_name?.split(',').slice(0, 2).join(', ') || '',
            city: addr.city || addr.town || addr.village || addr.county || 'Bengaluru',
            state: addr.state || 'Karnataka',
            pincode: addr.postcode || ''
          });
        } catch (err) {
          reject(new Error('Failed to convert GPS coordinates to an address.'));
        }
      },
      (err) => {
        if (err.code === 1) {
          reject(new Error('Location permission denied. Please allow location access in your browser.'));
        } else {
          reject(new Error('Unable to detect your current location. Please check GPS/Wi-Fi.'));
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}
