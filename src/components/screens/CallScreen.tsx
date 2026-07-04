import React, { useState, useEffect, useRef, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { CameraView } from 'expo-camera';
import { setAudioModeAsync } from 'expo-audio';
import { Friend } from '../../types/friend';
import { CallType, CallLog } from '../../types/chat';
import { colors, borderRadius, spacing } from '../../constants/theme';
import { Avatar } from '../shared/Avatar';
import { MediaPermissionService } from '../../services/media/MediaPermissionService';
import { formatCallDuration } from '../../utils/date';

interface CallScreenProps {
  friend: Friend;
  callType: CallType;
  callLog: CallLog;
  onEndCall: (callId: string) => void;
  onBack: () => void;
}

export const CallScreenComponent: React.FC<CallScreenProps> = ({
  friend,
  callType,
  callLog,
  onEndCall,
  onBack,
}) => {
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [callStatus, setCallStatus] = useState<'calling' | 'connected' | 'ended'>('calling');
  const [elapsed, setElapsed] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [facing, setFacing] = useState<'front' | 'back'>('front');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let mounted = true;
    const initCall = async () => {
      const granted = await MediaPermissionService.requestCall(callType);
      if (!mounted) return;
      setPermissionsGranted(granted);
      if (!granted) {
        onEndCall(callLog.id);
        onBack();
        return;
      }

      if (callType === 'audio') {
        await setAudioModeAsync({
          playsInSilentMode: true,
          shouldPlayInBackground: true,
          interruptionMode: 'duckOthers' as const,
        });
      }

      setTimeout(() => {
        if (!mounted) return;
        setCallStatus('connected');
        timerRef.current = setInterval(() => {
          setElapsed((prev) => prev + 1);
        }, 1000);
      }, 1500);
    };
    initCall();

    return () => {
      mounted = false;
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [callType, callLog.id, onEndCall, onBack]);

  const handleEndCall = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setCallStatus('ended');
    onEndCall(callLog.id);
    onBack();
  }, [callLog.id, onEndCall, onBack]);

  const toggleMute = useCallback(() => setIsMuted((prev) => !prev), []);

  const toggleSpeaker = useCallback(() => {
    setIsSpeakerOn((prev) => {
      const next = !prev;
      setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: true,
        interruptionMode: 'duckOthers' as const,
        ...(next
          ? { shouldRouteThroughEarpiece: false }
          : { shouldRouteThroughEarpiece: true }),
      });
      return next;
    });
  }, []);

  const toggleFacing = useCallback(() => {
    setFacing((prev) => (prev === 'front' ? 'back' : 'front'));
  }, []);

  if (callType === 'video' && permissionsGranted) {
    return (
      <View style={styles.videoContainer}>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing={facing}
          mode="video"
          mute={isMuted}
        />
        <View style={styles.videoTopOverlay}>
          <Text style={styles.videoCallStatus}>
            {callStatus === 'calling' ? 'Calling...' : formatCallDuration(elapsed)}
          </Text>
        </View>

        <View style={styles.videoBottomOverlay}>
          <Avatar uri={friend.photoUrl} size={64} />
          <Text style={styles.pipName}>{friend.name}</Text>
          <Text style={styles.pipStatus}>
            {callStatus === 'calling' ? 'Connecting...' : 'Connected'}
          </Text>

          <View style={styles.videoControls}>
            <TouchableOpacity
              style={[styles.videoCtrlBtn, isMuted && styles.activeCtrl]}
              onPress={toggleMute}
              accessibilityRole="button"
              accessibilityLabel={isMuted ? 'Unmute' : 'Mute'}
            >
              <Text style={styles.ctrlIcon}>{isMuted ? '\uD83D\uDD07' : '\uD83C\uDFA4'}</Text>
              <Text style={styles.ctrlLabel}>{isMuted ? 'Unmute' : 'Mute'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.endCallBtn}
              onPress={handleEndCall}
              accessibilityRole="button"
              accessibilityLabel="End call"
            >
              <Text style={styles.endCallIcon}>{'\uD83D\uDCDE'}</Text>
              <Text style={styles.endCallLabel}>End</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.videoCtrlBtn}
              onPress={toggleFacing}
              accessibilityRole="button"
              accessibilityLabel="Flip camera"
            >
              <Text style={styles.ctrlIcon}>{'\uD83D\uDD04'}</Text>
              <Text style={styles.ctrlLabel}>Flip</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topSection}>
        <Avatar uri={friend.photoUrl} size={120} />
        <Text style={styles.name}>{friend.name}</Text>
        <Text style={styles.callStatus}>
          {callStatus === 'calling' ? 'Calling...' : 'Connected'}
        </Text>
        {callStatus === 'connected' && (
          <Text style={styles.timer}>{formatCallDuration(elapsed)}</Text>
        )}
      </View>

      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlBtn, isMuted && styles.activeCtrl]}
          onPress={toggleMute}
          accessibilityRole="button"
          accessibilityLabel={isMuted ? 'Unmute' : 'Mute'}
        >
          <Text style={styles.controlIcon}>{isMuted ? '\uD83D\uDD07' : '\uD83C\uDFA4'}</Text>
          <Text style={styles.controlLabel}>{isMuted ? 'Unmute' : 'Mute'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.endCallBtn}
          onPress={handleEndCall}
          accessibilityRole="button"
          accessibilityLabel="End call"
        >
          <Text style={styles.endCallIcon}>{'\uD83D\uDCDE'}</Text>
          <Text style={styles.endCallLabel}>End Call</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlBtn, isSpeakerOn && styles.activeCtrl]}
          onPress={toggleSpeaker}
          accessibilityRole="button"
          accessibilityLabel={isSpeakerOn ? 'Speaker on' : 'Speaker off'}
        >
          <Text style={styles.controlIcon}>
            {isSpeakerOn ? '\uD83D\uDD0A' : '\uD83D\uDD08'}
          </Text>
          <Text style={styles.controlLabel}>Speaker</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.call.background,
    justifyContent: 'space-between',
    paddingTop: 80,
    paddingBottom: 60,
  },
  topSection: { alignItems: 'center', marginTop: 40 },
  name: { fontSize: 26, fontWeight: '700', color: colors.text.inverse, marginBottom: 8 },
  callStatus: { fontSize: 16, color: colors.call.connected, marginBottom: 12 },
  timer: {
    fontSize: 48,
    fontWeight: '200',
    color: colors.text.inverse,
    fontVariant: ['tabular-nums'],
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: spacing.xxxl,
  },
  controlBtn: {
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.call.controlBg,
    borderRadius: borderRadius.round,
    width: 72,
    height: 72,
    justifyContent: 'center',
  },
  activeCtrl: { backgroundColor: colors.call.activeControl },
  controlIcon: { fontSize: 24 },
  controlLabel: { fontSize: 11, color: colors.call.connected, marginTop: spacing.xs },
  endCallBtn: {
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.call.endCall,
    borderRadius: borderRadius.round,
    width: 80,
    height: 80,
    justifyContent: 'center',
  },
  endCallIcon: { fontSize: 28, transform: [{ rotate: '135deg' }] },
  endCallLabel: { fontSize: 11, color: colors.text.inverse, marginTop: spacing.xs },
  videoContainer: { flex: 1, backgroundColor: '#000' },
  videoTopOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 60,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  videoCallStatus: {
    fontSize: 14,
    color: colors.text.inverse,
    backgroundColor: colors.overlay,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    overflow: 'hidden',
  },
  videoBottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 40,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  pipName: { fontSize: 18, fontWeight: '700', color: colors.text.inverse, marginTop: spacing.sm },
  pipStatus: { fontSize: 13, color: colors.call.connected, marginTop: 2 },
  videoControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: spacing.xl,
    marginTop: spacing.xl,
  },
  videoCtrlBtn: {
    alignItems: 'center',
    padding: 14,
    backgroundColor: colors.call.controlBg,
    borderRadius: borderRadius.round,
    width: 64,
    height: 64,
    justifyContent: 'center',
  },
  ctrlIcon: { fontSize: 22 },
  ctrlLabel: { fontSize: 10, color: colors.text.inverse, marginTop: 3 },
});
