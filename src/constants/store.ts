export interface GemBundle {
  id: string;
  gems: number;
  usdPrice: number;
}

export interface CoinPack {
  id: string;
  coins: number;
  gemPrice: number;
}

// Mocked IAP: real money -> gems, instant unlock (see ShopScreen).
export const GEM_BUNDLES: GemBundle[] = [
  { id: 'gems-30', gems: 30, usdPrice: 0.99 },
  { id: 'gems-160', gems: 160, usdPrice: 4.99 },
  { id: 'gems-360', gems: 360, usdPrice: 9.99 },
  { id: 'gems-1150', gems: 1150, usdPrice: 24.99 },
];

// In-app exchange: gems -> tokens, no real money involved.
export const COIN_PACKS: CoinPack[] = [
  { id: 'coins-500', coins: 500, gemPrice: 10 },
  { id: 'coins-4500', coins: 4500, gemPrice: 80 },
  { id: 'coins-14000', coins: 14000, gemPrice: 220 },
];

export const DAILY_CLAIM_REWARD_TOKENS = 15;
