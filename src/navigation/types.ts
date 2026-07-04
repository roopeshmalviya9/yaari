import { Friend } from '../types/friend';
import { CallType, CallLog } from '../types/chat';

export type Screen =
  | { name: 'home' }
  | { name: 'contactProfile'; friend: Friend }
  | { name: 'chat'; friend: Friend }
  | { name: 'call'; friend: Friend; callType: CallType; callLog: CallLog };
