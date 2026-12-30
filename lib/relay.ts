export type Relay = {
  id: string;
  name: string;
  street: string;
  postalCode: string;
  city: string;
  lat: number;
  lon: number;
  /** En mètres, depuis l'adresse cherchée. */
  distance: number;
  hours: string[];
};

export const relayAddress = (relay: Relay) => `${relay.street}, ${relay.postalCode} ${relay.city}`;

export const formatDistance = (meters: number) =>
  meters < 1000 ? `${Math.round(meters / 10) * 10} m` : `${(meters / 1000).toFixed(1).replace(".", ",")} km`;
