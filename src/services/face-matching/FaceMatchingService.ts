import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-cpu';
import * as blazeface from '@tensorflow-models/blazeface';
import * as jpeg from 'jpeg-js';
import { File, Paths } from 'expo-file-system';
import { GalleryPhoto } from '../media/GalleryService';
import { AppError, ErrorCodes } from '../../errors/AppError';
import { config } from '../../constants/config';

interface NormalizedLandmarks {
  rightEye: [number, number];
  leftEye: [number, number];
  nose: [number, number];
  mouth: [number, number];
  rightEar: [number, number];
  leftEar: [number, number];
}

interface FaceResult {
  landmarks: NormalizedLandmarks;
  topLeft: [number, number];
  bottomRight: [number, number];
}

interface FaceMatchCandidate {
  uri: string;
  score: number;
}

let model: blazeface.BlazeFaceModel | null = null;
let tfInitialized = false;
let modelLoading = false;

async function initTF(): Promise<boolean> {
  if (tfInitialized) return true;
  try {
    await tf.setBackend('cpu');
    await tf.ready();
    tfInitialized = true;
    return true;
  } catch {
    return false;
  }
}

async function loadModel(): Promise<blazeface.BlazeFaceModel | null> {
  if (model) return model;
  if (modelLoading) return null;

  modelLoading = true;
  try {
    model = await blazeface.load({
      maxFaces: 1,
      inputWidth: 128,
      inputHeight: 128,
      scoreThreshold: config.faceMatching.modelScoreThreshold,
    });
    return model;
  } catch {
    return null;
  } finally {
    modelLoading = false;
  }
}

async function readImageBytes(uri: string): Promise<Uint8Array | null> {
  try {
    const file = new File(uri);
    if (file.exists) {
      return await file.bytes();
    }
    return null;
  } catch {
    return null;
  }
}

function decodeJpegToRGB(bytes: Uint8Array): {
  pixels: Uint8Array;
  width: number;
  height: number;
} | null {
  try {
    const raw = jpeg.decode(bytes, { useTArray: true });
    const { width, height, data } = raw;
    const numPixels = width * height;
    const rgb = new Uint8Array(numPixels * 3);
    for (let i = 0; i < numPixels; i++) {
      const offset = i * 4;
      rgb[i * 3] = data[offset];
      rgb[i * 3 + 1] = data[offset + 1];
      rgb[i * 3 + 2] = data[offset + 2];
    }
    return { pixels: rgb, width, height };
  } catch {
    return null;
  }
}

function extractLandmarks(
  face: blazeface.NormalizedFace,
): NormalizedLandmarks | null {
  const lm = face.landmarks as number[][];
  if (!lm || lm.length < 6) return null;
  return {
    rightEye: [lm[0][0], lm[0][1]],
    leftEye: [lm[1][0], lm[1][1]],
    nose: [lm[2][0], lm[2][1]],
    mouth: [lm[3][0], lm[3][1]],
    rightEar: [lm[4][0], lm[4][1]],
    leftEar: [lm[5][0], lm[5][1]],
  };
}

function normalizeLandmarks(
  landmarks: NormalizedLandmarks,
  box: { topLeft: [number, number]; bottomRight: [number, number] },
): NormalizedLandmarks {
  const x0 = box.topLeft[0];
  const y0 = box.topLeft[1];
  const w = box.bottomRight[0] - x0;
  const h = box.bottomRight[1] - y0;

  const norm = (p: [number, number]): [number, number] => [
    (p[0] - x0) / w,
    (p[1] - y0) / h,
  ];

  return {
    rightEye: norm(landmarks.rightEye),
    leftEye: norm(landmarks.leftEye),
    nose: norm(landmarks.nose),
    mouth: norm(landmarks.mouth),
    rightEar: norm(landmarks.rightEar),
    leftEar: norm(landmarks.leftEar),
  };
}

function compareLandmarks(
  a: NormalizedLandmarks,
  b: NormalizedLandmarks,
): number {
  const keys: (keyof NormalizedLandmarks)[] = [
    'rightEye', 'leftEye', 'nose', 'mouth', 'rightEar', 'leftEar',
  ];
  let totalDist = 0;
  for (const key of keys) {
    const dx = a[key][0] - b[key][0];
    const dy = a[key][1] - b[key][1];
    totalDist += Math.sqrt(dx * dx + dy * dy);
  }
  return totalDist / keys.length;
}

function pickBestCandidate(candidates: FaceMatchCandidate[]): string | null {
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.score - b.score);
  const best = candidates[0];
  return best.score <= config.faceMatching.similarityThreshold
    ? best.uri
    : null;
}

export class FaceMatchingService {
  static async ensureInitialized(): Promise<boolean> {
    const tfReady = await initTF();
    if (!tfReady) return false;
    const m = await loadModel();
    return m !== null;
  }

  static get isReady(): boolean {
    return model !== null;
  }

  static get isLoading(): boolean {
    return modelLoading;
  }

  static async detectFaces(imageUri: string): Promise<FaceResult | null> {
    const m = model;
    if (!m) return null;

    try {
      const bytes = await readImageBytes(imageUri);
      if (!bytes) return null;

      const decoded = decodeJpegToRGB(bytes);
      if (!decoded) return null;

      const { pixels, width, height } = decoded;
      const tensor = tf.tensor3d(pixels, [height, width, 3]);
      const predictions = await m.estimateFaces(tensor);
      tensor.dispose();

      if (predictions.length === 0) return null;

      const face = predictions[0];
      const landmarks = extractLandmarks(face);
      if (!landmarks) return null;

      const topLeft = face.topLeft as [number, number];
      const bottomRight = face.bottomRight as [number, number];

      return { landmarks, topLeft, bottomRight };
    } catch {
      return null;
    }
  }

  static async findBestMatch(
    profilePhotoUri: string,
    galleryPhotos: GalleryPhoto[],
    onProgress?: (progress: number, total: number) => void,
  ): Promise<string | null> {
    const initialized = await FaceMatchingService.ensureInitialized();
    if (!initialized) return null;

    const profileFace = await FaceMatchingService.detectFaces(profilePhotoUri);
    if (!profileFace) return null;

    const profileNorm = normalizeLandmarks(profileFace.landmarks, {
      topLeft: profileFace.topLeft,
      bottomRight: profileFace.bottomRight,
    });

    const candidates: FaceMatchCandidate[] = [];
    const total = galleryPhotos.length;

    for (let i = 0; i < total; i++) {
      try {
        const face = await FaceMatchingService.detectFaces(galleryPhotos[i].uri);
        if (!face) continue;

        const norm = normalizeLandmarks(face.landmarks, {
          topLeft: face.topLeft,
          bottomRight: face.bottomRight,
        });

        const score = compareLandmarks(profileNorm, norm);
        candidates.push({ uri: galleryPhotos[i].uri, score });
      } catch {

      }
      onProgress?.(i + 1, total);
    }

    return pickBestCandidate(candidates);
  }

  static dispose(): void {
    if (model) {
      model.dispose();
      model = null;
    }
    tfInitialized = false;
    modelLoading = false;
  }
}
