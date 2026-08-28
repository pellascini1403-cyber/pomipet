import { PetSpecies } from '../models/types';

export interface PetSpeciesInfo {
  id: PetSpecies;
  name: string;
  emoji: string;
  monetization: 'free' | 'premium';
}

// The exclusive 6-pet roster. Free pets are chosen at onboarding and can also
// be unlocked with tokens in the shop; premium pets are real-money IAP only.
export const PET_SPECIES_LIST: PetSpeciesInfo[] = [
  { id: 'dog', name: 'Dog', emoji: '🐶', monetization: 'free' },
  { id: 'cat', name: 'Cat', emoji: '🐱', monetization: 'free' },
  { id: 'babySheep', name: 'Baby Sheep', emoji: '🐑', monetization: 'free' },
  { id: 'pandaBear', name: 'Panda Bear', emoji: '🐼', monetization: 'premium' },
  { id: 'capybara', name: 'Capybara', emoji: '🦫', monetization: 'premium' },
  { id: 'rabbit', name: 'Rabbit', emoji: '🐰', monetization: 'premium' },
];

export const FREE_PET_SPECIES: PetSpeciesInfo[] = PET_SPECIES_LIST.filter((p) => p.monetization === 'free');
export const PREMIUM_PET_SPECIES: PetSpeciesInfo[] = PET_SPECIES_LIST.filter((p) => p.monetization === 'premium');

export const DEFAULT_PET_SPECIES: PetSpecies = 'dog';
