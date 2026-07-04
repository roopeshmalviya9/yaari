import { Friend } from '../types/friend';
import { Asset } from 'expo-asset';

const RAAM_ASSET = require('../../assets/raam.jpeg');

export const MOCK_FRIENDS: Friend[] = [
  {
    id: '1',
    name: 'Ankit',
    username: '@ankit',
    lastContactDays: 45,
    photoUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    chatContext: 'college trip, bike rides, aur late-night debugging sessions',
  },
  {
    id: '2',
    name: 'Utkarsh',
    username: '@utkarsh',
    lastContactDays: 20,
    photoUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
    chatContext: 'project deployments, hackathons, aur weekend parties',
  },
  {
    id: '3',
    name: 'Raam',
    username: '@raam',
    lastContactDays: 14,
    photoUrl: RAAM_ASSET as unknown as string,
    chatContext: 'morning walks, philosophy, aur chai ki charcha',
  },
];

export const FALLBACK_MEMORY_PHOTOS: Record<string, string> = {
  '1': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
  '2': 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=400',
};

export const FALLBACK_MEMORY_DEFAULT =
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400';

export const MOCK_REPLIES: Record<string, string[]> = {
  '1': [
    'Haan bhai, yaad hai! Kitne din ho gaye?',
    'Chalo kal milte hain?',
    'Sahi time pe yaad kiya!',
    'Sun na, kya plan hai weekend ka?',
  ],
  '2': [
    'Bhai! Kya chal raha hai?',
    'Haan yaar, deploy karte karte thak gaya hoon',
    'Party kab hai next?',
    'Chal koi movie dekhne chalte hain',
  ],
};

export const DEFAULT_REPLIES = [
  'Haan bhai, sunao!',
  'Achha kya?',
  'Chal milte hain kal!',
];

export const AI_MESSAGES_TEMPLATES = [
  (friend: Friend) =>
    `Yaad hai tum aur ${friend.name} kaise ${friend.chatContext} me masti kiya karte the? ${friend.lastContactDays} din ho gaye bhai, thodi gup-shup ho jaye!`,
  (friend: Friend) =>
    `${friend.name} ko bhool gaye kya? Last time ${friend.lastContactDays} din pahle baat hui thi. Call lagao aur purani yaadein taaza karo`,
];

export async function resolvePhotoUrl(
  photoUrl: string | number,
): Promise<string> {
  if (typeof photoUrl === 'number') {
    const asset = Asset.fromModule(photoUrl);
    await asset.downloadAsync();
    return asset.localUri || asset.uri;
  }
  return photoUrl;
}
