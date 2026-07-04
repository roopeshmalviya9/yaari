import { Camera } from 'expo-camera';
import { AudioModule } from 'expo-audio';
import * as MediaLibrary from 'expo-media-library';
import { Alert, Linking } from 'react-native';

export type PermissionType = 'camera' | 'microphone' | 'gallery' | 'call';

export class MediaPermissionService {
  static async requestCamera(): Promise<boolean> {
    const { status: existing } = await Camera.getCameraPermissionsAsync();
    if (existing === 'granted') return true;

    const { status } = await Camera.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Camera Permission Needed',
        'Yaari needs camera access for video calls. Please enable it in Settings.',
        [
          { text: 'Not Now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ],
      );
      return false;
    }
    return true;
  }

  static async requestMicrophone(): Promise<boolean> {
    const { status: existing } = await AudioModule.getRecordingPermissionsAsync();
    if (existing === 'granted') return true;

    const { status } = await AudioModule.requestRecordingPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Microphone Permission Needed',
        'Yaari needs microphone access for calls. Please enable it in Settings.',
        [
          { text: 'Not Now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ],
      );
      return false;
    }
    return true;
  }

  static async requestCall(callType: 'audio' | 'video'): Promise<boolean> {
    if (callType === 'video') {
      const cam = await MediaPermissionService.requestCamera();
      if (!cam) return false;
    }
    const mic = await MediaPermissionService.requestMicrophone();
    return mic;
  }

  static async requestGallery(): Promise<boolean> {
    const { status: existing } = await MediaLibrary.getPermissionsAsync();
    if (existing === 'granted') return true;

    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Gallery Permission Needed',
        'Yaari needs access to your photo gallery to find memory photos of your friends. Please enable it in Settings.',
        [
          { text: 'Not Now', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ],
      );
      return false;
    }
    return true;
  }

  static async requestAll(): Promise<Record<PermissionType, boolean>> {
    const [camera, mic, gallery] = await Promise.all([
      MediaPermissionService.requestCamera(),
      MediaPermissionService.requestMicrophone(),
      MediaPermissionService.requestGallery(),
    ]);
    return {
      camera,
      microphone: mic,
      gallery,
      call: camera && mic,
    };
  }
}
