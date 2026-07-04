import * as MediaLibrary from 'expo-media-library';

export interface GalleryPhoto {
  id: string;
  uri: string;
  width: number;
  height: number;
  creationTime: number;
}

export interface GalleryResult {
  photos: GalleryPhoto[];
  hasMore: boolean;
  endCursor: string | undefined;
}

export class GalleryService {
  static async getPhotos(params?: {
    limit?: number;
    after?: string;
  }): Promise<GalleryResult> {
    try {
      const { assets, endCursor, hasNextPage } =
        await MediaLibrary.getAssetsAsync({
          mediaType: MediaLibrary.MediaType.photo,
          first: params?.limit ?? 50,
          after: params?.after,
          sortBy: [[MediaLibrary.SortBy.creationTime, false]],
        });

      return {
        photos: assets.map((a) => ({
          id: a.id,
          uri: a.uri,
          width: a.width,
          height: a.height,
          creationTime: a.creationTime,
        })),
        hasMore: hasNextPage,
        endCursor: endCursor ?? undefined,
      };
    } catch {
      return { photos: [], hasMore: false, endCursor: undefined };
    }
  }

  static async getAllPhotos(limit: number = 50): Promise<GalleryPhoto[]> {
    const all: GalleryPhoto[] = [];
    let cursor: string | undefined;
    let hasMore = true;

    while (hasMore && all.length < limit) {
      const remaining = limit - all.length;
      const result = await GalleryService.getPhotos({
        limit: Math.min(remaining, 50),
        after: cursor,
      });
      all.push(...result.photos);
      hasMore = result.hasMore;
      cursor = result.endCursor;
    }

    return all;
  }
}
