import { useEffect, useState } from 'react';
import { PetState } from '../models/types';
import { PetAnimState } from '../components/pet/PetLottieView';

const CELEBRATE_WINDOW_MS = 2500;

/**
 * Derives which Lottie loop the pet should play from its persisted state.
 * "celebrating" is transient: any interaction bumps lastInteractionAt, and
 * this hook schedules its own re-check so the pet settles back to idle/tired
 * once the window elapses, without needing a new field on PetState.
 */
export function usePetAnimState(pet: PetState): PetAnimState {
  const [, forceTick] = useState(0);

  useEffect(() => {
    const elapsed = Date.now() - pet.lastInteractionAt;
    if (elapsed >= CELEBRATE_WINDOW_MS) return;
    const timer = setTimeout(() => forceTick((n) => n + 1), CELEBRATE_WINDOW_MS - elapsed);
    return () => clearTimeout(timer);
  }, [pet.lastInteractionAt]);

  if (Date.now() - pet.lastInteractionAt < CELEBRATE_WINDOW_MS) return 'celebrating';
  if (pet.state === 'asleep') return 'tired';
  return 'idle';
}
