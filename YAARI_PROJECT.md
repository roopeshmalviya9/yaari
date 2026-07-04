# Yaari - Project Documentation

> A React Native (Expo) social reconnection app that helps users rediscover lost connections with friends through AI-powered reminders, chat, calls, and photo memories.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native 0.81.5 |
| Platform Runtime | Expo SDK 54 |
| Language | TypeScript 5.9 |
| Navigation | Manual screen state (no React Navigation) |
| Auth | Local stub (`yaari` / `yaari123`) |
| Notifications | `expo-notifications` |
| Camera/Video | `expo-camera` |
| Audio | `expo-audio` |
| Media Library | `expo-media-library` |
| Image Picker | `expo-image-picker` |
| File System | `expo-file-system` |
| Face Detection | `@tensorflow/tfjs` + `@tensorflow-models/blazeface` |
| Image Decoding | `jpeg-js` |

---

## Project Structure

```
Yaari/
├── App.tsx                       # Root component, screen routing
├── app.json                      # Expo config + plugins + permissions
├── index.ts                      # Entry point (registerRootComponent)
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config (strict)
├── AGENTS.md                     # AI agent instructions
├── CLAUDE.md                     # References AGENTS.md
├── YAARI_PROJECT.md              # ← This file
├── .claude/
│   └── settings.json             # Claude plugin config
├── assets/                       # Icons, splash screen
└── src/
    ├── types/
    │   └── index.ts              # All TypeScript interfaces
    ├── services/
    │   ├── AuthService.ts             # Stub login/logout
    │   ├── MediaPermissionService.ts  # Camera, mic, gallery perms
    │   ├── NotificationService.ts     # Push/local notifications
    │   ├── GalleryService.ts          # MediaLibrary photo fetching
    │   └── FaceMatchingService.ts     # TF.js blazeface face detection & matching
    ├── hooks/
    │   ├── useAuth.ts            # Auth state management
    │   ├── useChat.ts            # Chat, calls, sessions
    │   └── useFriendsAI.ts       # Friend data, memory photos, notifications
    └── components/
        ├── LoginScreen.tsx       # Auth screen
        ├── Header.tsx            # Top bar with logout
        ├── FriendCard.tsx        # Friend card + memory photos
        ├── ChatScreen.tsx        # Messaging UI
        └── CallScreen.tsx        # Audio/video call UI
```

---

## App Flow

```
App.tsx
 ├── Not authenticated → LoginScreen
 ├── screen.name === "chat" → ChatScreen
 ├── screen.name === "call" → CallScreen
 └── screen.name === "home" → Header + FlatList of FriendCard
```

Screen navigation is handled via a `useState<Screen>` union type in `App.tsx`. No React Navigation is used.

---

## Types (`src/types/index.ts`)

| Type | Fields |
|------|--------|
| `Friend` | `id`, `name`, `lastContactDays`, `photoUrl`, `chatContext` |
| `User` | `username`, `displayName` |
| `AuthCredentials` | `username`, `password` |
| `Message` | `id`, `friendId`, `text`, `timestamp`, `sender`, `status` |
| `CallLog` | `id`, `friendId`, `callType`, `startTime`, `endTime`, `duration` |
| `ChatSession` | `friendId`, `startedAt`, `endedAt`, `messageCount`, `hadCall` |
| `CallType` | `'audio' \| 'video'` |
| `MessageStatus` | `'sending' \| 'sent' \| 'delivered' \| 'read'` |
| `CallStatus` | `'calling' \| 'ringing' \| 'connected' \| 'ended'` |

---

## Services

### AuthService (`src/services/AuthService.ts`)

- Stub authentication with hardcoded credentials: `yaari` / `yaari123`
- Simulates 500ms network delay
- Stores current user in memory (static class)

### MediaPermissionService (`src/services/MediaPermissionService.ts`)

- **requestCameraPermission()** — `expo-camera` permissions, redirects to Settings if denied
- **requestMicrophonePermission()** — `expo-audio` (`AudioModule.requestRecordingPermissionsAsync`), redirects to Settings if denied
- **requestGalleryPermission()** — `expo-media-library` permissions, redirects to Settings if denied
- **requestCallPermissions(type)** — Combines camera (for video) + mic

### NotificationService (`src/services/NotificationService.ts`)

- **registerPermissions()** — Requests notification permissions, creates Android channel "Yaari Reminders"
- **sendSmartNotification(friend, message)** — Sends an immediate local notification
- **scheduleReconnectNotification(friend, hadCallOrChat, daysUntilNotify)** — Schedules a future notification

### GalleryService (`src/services/GalleryService.ts`)

- **getPhotos(limit)** — Fetches recent photos from device media library via `MediaLibrary.getAssetsAsync`
- Gracefully returns empty array on error (handles Expo Go limited access)

### FaceMatchingService (`src/services/FaceMatchingService.ts`)

- Uses **TensorFlow.js** (`@tensorflow/tfjs`) with CPU backend + **BlazeFace** model (`@tensorflow-models/blazeface`) for on-device face detection
- **initialize()** — Initializes TF.js CPU backend and loads the BlazeFace model (model loaded from Google CDN, cached in memory)
- **detectFaces(imageUri)** — Reads a local image via `expo-file-system`, decodes JPEG via `jpeg-js`, creates a `tf.Tensor3D`, runs BlazeFace inference, returns 6 facial landmarks (eyes, nose, mouth, ears) plus bounding box
- **findBestMatch(profilePhotoUrl, galleryPhotos)** — Full pipeline: downloads the contact's profile photo → runs face detection on it → normalizes landmarks relative to bounding box → iterates gallery photos → detects faces → normalizes landmarks → computes similarity via average Euclidean distance across 6 landmarks → returns best match URI if under `0.5` threshold
- **Landmark comparison** — All 6 keypoints (rightEye, leftEye, nose, mouth, rightEar, leftEar) are normalized to `[0..1]` range within the face bounding box, then compared using mean Euclidean distance
- Gracefully returns `null` at every failure point (no face detected, model not loaded, image read error, etc.)
- Model is disposed after matching via `dispose()`

---

## Hooks

### useAuth (`src/hooks/useAuth.ts`)

- **State:** `user`, `loading`
- **Returns:** `{ user, isAuthenticated, loading, login, logout }`

### useChat (`src/hooks/useChat.ts`)

- Full chat simulation with mock AI replies
- Message status progression: sending → sent → delivered → read
- Per-friend typing indicators with animated dots
- Call log tracking with duration
- Chat session tracking with auto-scheduled reconnect notifications
- **Returns:** `{ getMessages, sendMessage, startCall, endCall, endSession, clearMessages, callLogs, sessions, typingFriends }`

### useFriendsAI (`src/hooks/useFriendsAI.ts`)

- Manages 2 mock friends: "Ankit" and "Utkarsh"
- **Auto face matching on mount** — On first render, requests gallery permission → initializes TF.js → loads BlazeFace model → fetches 50 recent gallery photos → runs `FaceMatchingService.findBestMatch` for each friend → populates `memoryPhotos` with matched URIs
- **pickMemoryPhoto(friendId)** — Manual override: launches `expo-image-picker` for user to select a photo, replaces AI match
- **getMemoryPhoto(friendId)** — Returns AI-matched photo → user-picked override → fallback Unsplash image
- **analyzeAndNotify(friend)** — Shows alert, then sends notification after 3s
- **toggleNotification(friendId)** — Toggles visibility of memory notification card
- **Returns:** `{ friends, notificationMessages, notificationVisibility, getMemoryPhoto, pickMemoryPhoto, toggleNotification, analyzeAndNotify, faceMatching, faceMatchingProgress }`

---

## Components

### LoginScreen

- Username/password form
- "Yaari" branding
- Shows loading state during auth

### Header

- App title "Yaari"
- Logout button

### FriendCard

- Shows friend avatar, name, last contact days
- Action buttons: 🔔 (notify), 💬 (chat)
- Action row: 👁️ Show/Hide memory, 📷 Pick Memory (opens image picker)
- Expandable notification section with memory photo + AI message

### ChatScreen

- Full messaging UI with FlatList
- Animated typing indicators (3 bouncing dots)
- Date separators (Today/Yesterday/full date)
- Message status icons (sending/sent/delivered/read)
- Audio/Video call buttons in header
- KeyboardAvoidingView for iOS/Android

### CallScreen

- Audio and video call UI
- Camera preview via `expo-camera` (`CameraView`)
- Mute, speaker, flip camera controls
- Call timer
- End call button

---

## Permissions (iOS Info.plist via app.json)

- `NSCameraUsageDescription` — "Yaari needs camera access for video calls."
- `NSMicrophoneUsageDescription` — "Yaari needs microphone access for audio and video calls."
- `NSPhotoLibraryUsageDescription` — For gallery/memory photo access
- `NSPhotoLibraryAddUsageDescription` — For saving memory photos

---

## Expo Plugins (`app.json`)

```json
[
  ["expo-notifications", { "color": "#6200ee" }],
  ["expo-camera", {
    "cameraPermission": "Yaari needs camera access for video calls.",
    "microphonePermission": "Yaari needs microphone access for video calls."
  }],
  ["expo-media-library", {
    "photosPermission": "Yaari needs access to your photo gallery...",
    "savePhotosPermission": "Yaari needs permission to save memory photos.",
    "isAccessMediaLocationEnabled": false
  }],
  "expo-audio"
]
```

---

## Mock Data

### Friends
| ID | Name | Last Contact | Photo | Context |
|----|------|-------------|-------|---------|
| 1 | Ankit | 45 days | Unsplash (man) | college trip, bike rides, debugging |
| 2 | Utkarsh | 20 days | Unsplash (man) | deployments, hackathons, parties |

### Fallback Memory Photos
- Friend 1: `https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400`
- Friend 2: `https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=400`

### Auth Credentials
- Username: `yaari`
- Password: `yaari123`

---

## Features by Screen

### Home Screen
- [x] List friends with avatars, names, last contact days
- [x] AI "notify" button triggers notification
- [x] Chat button opens direct messaging
- [x] **Automatic face matching** — On mount, scans gallery photos with TF.js + BlazeFace, matches faces against contact profile photos, shows matched memory photo (with manual override via "Pick Memory" button)
- [x] Show/Hide memory notification card with photo
- [x] Face matching progress banner (model init → loading photos → matching per friend)

### Chat Screen
- [x] Real-time messaging with mock AI replies
- [x] Message status progression
- [x] Typing indicators
- [x] Date separators
- [x] Audio/Video call initiation
- [x] Auto-scheduled reconnect notification on exit

### Call Screen
- [x] Audio call UI with mute/speaker
- [x] Video call UI with camera preview, flip
- [x] Call timer
- [x] End call button

### Login Screen
- [x] Username/password authentication
- [x] Loading states

---

## Known Limitations

| Issue | Impact | Solution |
|-------|--------|----------|
| `expo-notifications` push not available in Expo Go | Android push won't work in Go | Use development build |
| `expo-media-library` limited access in Expo Go | Gallery shows only selected photos | Use development build for full access |
| BlazeFace model loaded from CDN | Requires network on first run | Bundle model weights locally for offline |
| TF.js CPU backend is slow | Face matching takes several seconds per photo | Use dev build with WebGL/GPU backend |
| JPEG-only decoding | PNG/HEIC photos won't be decoded | Add support for additional formats |
| No backend/API | All data is mock/local | Future: Firebase/Supabase integration |
| No React Navigation | Manual screen state management | Future: migrate to expo-router |
| Hardcoded friend list | Limited to 2 friends | Future: dynamic friend management |

---

## Running the App

```bash
cd Yaari
npx expo start
```

Press `i` for iOS simulator, `a` for Android emulator, or scan QR with Expo Go.

For full native functionality (notifications, media library), create a development build:

```bash
npx expo run:ios    # or
npx expo run:android
```

---

## Future Enhancement Roadmap

### Short-term (using current dependencies)
- [ ] **Persist memory photos** — Save AI-matched and user-picked photo URIs to AsyncStorage so they persist across app restarts
- [ ] **Multiple memories per friend** — Allow picking multiple photos, show as gallery/carousel
- [ ] **Re-trigger face matching** — Button to re-scan gallery (e.g. after new photos are added)
- [ ] **Improve matching accuracy** — Experiment with BlazeFace scoreThreshold and similarity threshold tuning
- [ ] **Support more image formats** — Handle PNG, HEIC in addition to JPEG (expand `decodeJpegToRGB`)
- [ ] **Bundle BlazeFace model locally** — Preload model weights to avoid CDN dependency
- [ ] **Real friend management** — Add/edit/delete friends with a form
- [ ] **Improve chat UX** — Image sharing, voice notes

### Medium-term (new dependencies needed)
- [x] **On-device face matching** — Implemented with `@tensorflow/tfjs` + `@tensorflow-models/blazeface`. Auto-matches contact profile faces against gallery photos using landmark similarity. Improvement areas: switch to GPU/WebGL backend, use 468-point `face-landmarks-detection` model for better accuracy, bundle model weights locally
- [ ] **Backend integration** — Firebase Auth, Firestore for friends/messages, Cloud Functions for AI
- [ ] **Push notifications** — Production push via Expo Push API or FCM
- [ ] **Expo Router** — Migrate from manual screen state to file-based routing
- [ ] **User profiles** — Photo, bio, status
- [ ] **Real contacts integration** — `expo-contacts` to pull real friends from device address book

### Long-term
- [ ] **AI-powered reconnection scheduling** — Smart timing for reconnect nudges based on user activity patterns
- [ ] **Memory timeline** — Auto-generated timeline of memories with each friend
- [ ] **Group chats** — Multi-friend conversations
- [ ] **End-to-end encryption** — For messaging privacy
- [ ] **Widgets** — iOS home screen widget showing next reconnect suggestion
- [ ] **Apple Watch / Wear OS** — Companion app for quick reconnection nudges

---

## Configuration Reference

### app.json Plugins

The `expo-media-library` plugin requires a development build for full functionality. In Expo Go, it provides limited (user-selected) photo access.

### Permissions

All permissions are declared in `app.json` via the respective plugin configurations. No manual native project editing is needed when using Expo's config plugins with CNG (Continuous Native Generation).

### TypeScript

Strict mode is enabled. The project uses `expo/tsconfig.base` as the base config.
