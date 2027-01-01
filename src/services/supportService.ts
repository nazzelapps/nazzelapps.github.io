import {
  addDoc,
  collection,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { SupportMessage } from '../types/app';
import { formatArabicConsoleError, SUPPORT_MESSAGE_MAX_LENGTH } from '../utils/access';
import { deriveDisplayName } from '../utils/auth';

export const SUPPORT_CHATS_COLLECTION = 'support_chats';
const MESSAGES_SUBCOLLECTION = 'messages';
const MESSAGES_LIMIT = 100;

function toDateOrNull(value: unknown): Date | null {
  if (!value) {
    return null;
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }
  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof (value as Timestamp).toDate === 'function'
  ) {
    try {
      const converted = (value as Timestamp).toDate();
      return Number.isNaN(converted.getTime()) ? null : converted;
    } catch {
      return null;
    }
  }
  return null;
}

export function subscribeSupportMessages(
  userId: string,
  onMessages: (messages: SupportMessage[]) => void,
  onError: (arabicMessage: string) => void,
): () => void {
  const q = query(
    collection(db, SUPPORT_CHATS_COLLECTION, userId, MESSAGES_SUBCOLLECTION),
    orderBy('createdAt', 'asc'),
    limit(MESSAGES_LIMIT),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const parsed: SupportMessage[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data() as Record<string, unknown>;
        const senderRole =
          data.senderRole === 'admin' || data.senderRole === 'user'
            ? data.senderRole
            : undefined;
        return {
          id: docSnap.id,
          senderId: typeof data.senderId === 'string' ? data.senderId : '',
          senderName:
            typeof data.senderName === 'string' && data.senderName.trim()
              ? data.senderName.trim()
              : 'إدارة نزّل',
          ...(senderRole ? { senderRole } : {}),
          text: typeof data.text === 'string' ? data.text : '',
          createdAt: toDateOrNull(data.createdAt),
        };
      });
      onMessages(parsed);
    },
    (error) => {
      const msg = 'تعذّر تحميل رسائل المحادثة من Firestore. تأكد من اتصالك وصلاحيات قاعدة البيانات.';
      console.error(formatArabicConsoleError(msg, error));
      onError(msg);
    },
  );
}

export async function sendSupportMessage(params: {
  userId: string;
  userEmail: string;
  userName?: string;
  text: string;
}): Promise<void> {
  const cleanText = params.text.trim().slice(0, SUPPORT_MESSAGE_MAX_LENGTH);
  const cleanEmail = params.userEmail.trim().slice(0, 254);
  const cleanName = (params.userName?.trim() || deriveDisplayName(cleanEmail)).slice(0, 60);
  const preview = cleanText.slice(0, 240);

  const chatRef = doc(db, SUPPORT_CHATS_COLLECTION, params.userId);
  const messagesRef = collection(db, SUPPORT_CHATS_COLLECTION, params.userId, MESSAGES_SUBCOLLECTION);

  try {
    const existing = await getDoc(chatRef);
    if (!existing.exists()) {
      await setDoc(chatRef, {
        userId: params.userId,
        userName: cleanName,
        userEmail: cleanEmail,
        lastMessage: preview,
        lastMessageAt: serverTimestamp(),
        unreadForAdmin: 1,
      });
    } else {
      await updateDoc(chatRef, {
        userName: cleanName,
        lastMessage: preview,
        lastMessageAt: serverTimestamp(),
        unreadForAdmin: increment(1),
      });
    }

    await addDoc(messagesRef, {
      senderId: params.userId,
      senderName: cleanName,
      text: cleanText,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error(
      formatArabicConsoleError('تعذّر إرسال رسالة الدعم وحفظها في Firestore', error),
    );
    throw error;
  }
}
