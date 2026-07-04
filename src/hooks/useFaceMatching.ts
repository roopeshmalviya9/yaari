import { useState, useRef, useCallback } from 'react';
import { Friend } from '../types/friend';
import { MediaPermissionService } from '../services/media/MediaPermissionService';
import { GalleryService, GalleryPhoto } from '../services/media/GalleryService';
import { FaceMatchingService } from '../services/face-matching/FaceMatchingService';
import { AppStorage } from '../storage/AsyncStorage';
import { config } from '../constants/config';
import { resolvePhotoUrl } from '../constants/mockData';

export type FaceMatchingStage =
  | 'idle'
  | 'requesting-permission'
  | 'initializing-model'
  | 'loading-gallery'
  | 'matching-faces'
  | 'complete'
  | 'error';

export interface FaceMatchingProgress {
  stage: FaceMatchingStage;
  message: string;
  currentFriend?: string;
  progress: number;
  total: number;
}

interface UseFaceMatchingReturn {
  progress: FaceMatchingProgress;
  memoryPhotos: Record<string, string>;
  matchingInProgress: boolean;
  startMatching: (friends: Friend[]) => Promise<Record<string, string>>;
  setMemoryPhoto: (friendId: string, uri: string, isUserPick?: boolean) => void;
  getMemoryPhoto: (friendId: string, fallbacks: Record<string, string>) => string;
}

function createProgress(stage: FaceMatchingStage, message: string, overrides?: Partial<FaceMatchingProgress>): FaceMatchingProgress {
  return {
    stage,
    message,
    progress: 0,
    total: 0,
    ...overrides,
  };
}

export function useFaceMatching(): UseFaceMatchingReturn {
  const [progress, setProgress] = useState<FaceMatchingProgress>(
    createProgress('idle', ''),
  );
  const [memoryPhotos, setMemoryPhotos] = useState<Record<string, string>>({});
  const [matchingInProgress, setMatchingInProgress] = useState(false);
  const mountedRef = useRef(true);

  const setMemoryPhoto = useCallback(
    (friendId: string, uri: string, isUserPick = false) => {
      setMemoryPhotos((prev) => {
        const updated = { ...prev, [friendId]: uri };
        AppStorage.set(config.storage.keys.memoryPhotos, updated);
        return updated;
      });
    },
    [],
  );

  const getMemoryPhoto = useCallback(
    (friendId: string, fallbacks: Record<string, string>): string => {
      return (
        memoryPhotos[friendId] ||
        fallbacks[friendId] ||
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400'
      );
    },
    [memoryPhotos],
  );

  const startMatching = useCallback(
    async (friends: Friend[]): Promise<Record<string, string>> => {
      setMatchingInProgress(true);
      setProgress(createProgress('requesting-permission', 'Requesting gallery access...'));

      const granted = await MediaPermissionService.requestGallery();
      if (!granted || !mountedRef.current) {
        setMatchingInProgress(false);
        setProgress(createProgress('error', 'Gallery permission denied'));
        return {};
      }

      setProgress(createProgress('initializing-model', 'Initializing AI model...'));
      const initialized = await FaceMatchingService.ensureInitialized();
      if (!initialized || !mountedRef.current) {
        setMatchingInProgress(false);
        setProgress(createProgress('error', 'Failed to initialize face matching model'));
        return {};
      }

      setProgress(createProgress('loading-gallery', 'Loading gallery photos...'));
      const galleryPhotos = await GalleryService.getAllPhotos(
        config.faceMatching.maxGalleryPhotos,
      );
      if (galleryPhotos.length === 0 || !mountedRef.current) {
        setMatchingInProgress(false);
        setProgress(createProgress('complete', ''));
        return {};
      }

      const photosToCheck = galleryPhotos.slice(0, 20);
      const results: Record<string, string> = {};

      for (const friend of friends) {
        if (!mountedRef.current) break;

        setProgress(
          createProgress('matching-faces', `Matching ${friend.name}'s face...`, {
            currentFriend: friend.name,
            progress: 0,
            total: photosToCheck.length,
          }),
        );

        try {
          const profileUrl = await resolvePhotoUrl(friend.photoUrl);
          const matchedUri = await FaceMatchingService.findBestMatch(
            profileUrl,
            photosToCheck,
            (progressCount, totalCount) => {
              if (mountedRef.current) {
                setProgress((prev) => ({
                  ...prev,
                  progress: progressCount,
                  total: totalCount,
                }));
              }
            },
          );
          if (matchedUri && mountedRef.current) {
            results[friend.id] = matchedUri;
          }
        } catch {
          continue;
        }
      }

      if (mountedRef.current) {
        setMemoryPhotos((prev) => {
          const updated = { ...prev, ...results };
          AppStorage.set(config.storage.keys.memoryPhotos, updated);
          return updated;
        });
        setMatchingInProgress(false);
        setProgress(createProgress('complete', ''));
      }

      FaceMatchingService.dispose();
      return results;
    },
    [],
  );

  return {
    progress,
    memoryPhotos,
    matchingInProgress,
    startMatching,
    setMemoryPhoto,
    getMemoryPhoto,
  };
}
