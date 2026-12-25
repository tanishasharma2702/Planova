import { db, auth, isFirebaseConfigured } from './firebase';
import { signInAnonymously } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
} from 'firebase/firestore';
import {
  UserProfile,
  PlanovaEvent,
  ExpenseItem,
  GuestItem,
  TaskItem,
  VendorItem,
  Theme3DConfig,
  InvitationData,
  TimelineActivity,
  EventDocument,
  AppNotification,
  GuestGroup,
  RsvpStatus,
  DietaryPreference,
  DecorConcept,
  SeatingArrangementPlan,
  CateringMenuPlan,
  EventRiskAssessment,
} from '../types';
import {
  DEMO_USER_ID,
  DEMO_EVENT_ID,
  DEMO_USER_PROFILE,
  DEMO_EVENT,
  DEMO_EXPENSES,
  DEMO_GUESTS,
  DEMO_TASKS,
  DEMO_VENDORS,
  DEMO_SEATING_PLAN,
  DEMO_CATERING_PLAN,
  DEMO_RISK_ASSESSMENT,
  DEMO_DECOR_CONCEPT,
  DEMO_INVITATION,
} from '../data/demoData';

// Helper for local persistent fallback
const getLocalCollection = <T>(collectionName: string): T[] => {
  try {
    const raw = localStorage.getItem(`planova_store_${collectionName}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const setLocalCollection = <T>(collectionName: string, items: T[]): void => {
  try {
    localStorage.setItem(`planova_store_${collectionName}`, JSON.stringify(items));
  } catch (err) {
    console.error('Failed to write to local persistent storage', err);
  }
};

// ==================== USER PROFILE ====================
export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'users', uid));
      if (snap.exists()) {
        return snap.data() as UserProfile;
      }
    } catch (err) {
      console.warn('Firestore getUserProfile error, checking persistent storage', err);
    }
  }
  const users = getLocalCollection<UserProfile>('users');
  return users.find((u) => u.uid === uid) || null;
};

export const saveUserProfile = async (profile: UserProfile): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'users', profile.uid), profile);
    } catch (err) {
      console.warn('Firestore saveUserProfile error', err);
    }
  }
  const users = getLocalCollection<UserProfile>('users');
  const index = users.findIndex((u) => u.uid === profile.uid);
  if (index >= 0) {
    users[index] = profile;
  } else {
    users.push(profile);
  }
  setLocalCollection('users', users);
};

export const updateUserProfile = async (
  uid: string,
  updates: Partial<UserProfile>
): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await updateDoc(doc(db, 'users', uid), updates as any);
    } catch (err) {
      console.warn('Firestore updateUserProfile error', err);
    }
  }
  const users = getLocalCollection<UserProfile>('users');
  const index = users.findIndex((u) => u.uid === uid);
  if (index >= 0) {
    users[index] = { ...users[index], ...updates };
    setLocalCollection('users', users);
  }
};

// ==================== EVENTS ====================
export const getEventsByUser = async (userId: string): Promise<PlanovaEvent[]> => {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(
        collection(db, 'events'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<PlanovaEvent, 'id'>),
      }));
    } catch (err) {
      console.warn('Firestore getEventsByUser error, checking persistent storage', err);
    }
  }
  const events = getLocalCollection<PlanovaEvent>('events');
  return events
    .filter((e) => e.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getPublicEventById = async (eventId: string): Promise<PlanovaEvent | null> => {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'events', eventId));
      if (snap.exists()) {
        return { ...(snap.data() as PlanovaEvent), id: snap.id };
      }
    } catch (err) {
      console.warn('Firestore getPublicEventById error', err);
    }
  }
  const events = getLocalCollection<PlanovaEvent>('events');
  return events.find((e) => e.id === eventId) || null;
};

export const getEventById = async (
  eventId: string,
  userId: string
): Promise<PlanovaEvent | null> => {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'events', eventId));
      if (snap.exists()) {
        const data = snap.data() as PlanovaEvent;
        if (data.userId === userId) {
          return { ...data, id: snap.id };
        }
      }
    } catch (err) {
      console.warn('Firestore getEventById error', err);
    }
  }
  const events = getLocalCollection<PlanovaEvent>('events');
  return events.find((e) => e.id === eventId && e.userId === userId) || null;
};

export const createEvent = async (eventData: Omit<PlanovaEvent, 'id'>): Promise<PlanovaEvent> => {
  const newId = `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const fullEvent: PlanovaEvent = {
    ...eventData,
    id: newId,
  };

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'events', newId), fullEvent);
    } catch (err) {
      console.warn('Firestore createEvent error', err);
    }
  }

  const events = getLocalCollection<PlanovaEvent>('events');
  events.push(fullEvent);
  setLocalCollection('events', events);
  return fullEvent;
};

export const updateEvent = async (
  eventId: string,
  updates: Partial<PlanovaEvent>
): Promise<void> => {
  const finalUpdates = {
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    try {
      await updateDoc(doc(db, 'events', eventId), finalUpdates as any);
    } catch (err) {
      console.warn('Firestore updateEvent error', err);
    }
  }

  const events = getLocalCollection<PlanovaEvent>('events');
  const index = events.findIndex((e) => e.id === eventId);
  if (index >= 0) {
    events[index] = { ...events[index], ...finalUpdates };
    setLocalCollection('events', events);
  }
};

export const deleteEvent = async (eventId: string): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, 'events', eventId));
    } catch (err) {
      console.warn('Firestore deleteEvent error', err);
    }
  }

  // Also clean up associated records
  const events = getLocalCollection<PlanovaEvent>('events').filter((e) => e.id !== eventId);
  setLocalCollection('events', events);

  const expenses = getLocalCollection<ExpenseItem>('expenses').filter((x) => x.eventId !== eventId);
  setLocalCollection('expenses', expenses);

  const guests = getLocalCollection<GuestItem>('guests').filter((g) => g.eventId !== eventId);
  setLocalCollection('guests', guests);

  const tasks = getLocalCollection<TaskItem>('tasks').filter((t) => t.eventId !== eventId);
  setLocalCollection('tasks', tasks);

  const vendors = getLocalCollection<VendorItem>('vendors').filter((v) => v.eventId !== eventId);
  setLocalCollection('vendors', vendors);

  const timeline = getLocalCollection<TimelineActivity>('timeline').filter((t) => t.eventId !== eventId);
  setLocalCollection('timeline', timeline);

  const documents = getLocalCollection<EventDocument>('documents').filter((d) => d.eventId !== eventId);
  setLocalCollection('documents', documents);

  const notifications = getLocalCollection<AppNotification>('notifications').filter((n) => n.eventId !== eventId);
  setLocalCollection('notifications', notifications);
};

// ==================== EXPENSES ====================
export const getExpensesByEvent = async (
  eventId: string,
  userId: string
): Promise<ExpenseItem[]> => {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(
        collection(db, 'expenses'),
        where('eventId', '==', eventId),
        where('userId', '==', userId)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<ExpenseItem, 'id'>),
      }));
    } catch (err) {
      console.warn('Firestore getExpensesByEvent error', err);
    }
  }
  const expenses = getLocalCollection<ExpenseItem>('expenses');
  return expenses.filter((x) => x.eventId === eventId && x.userId === userId);
};

export const addExpense = async (
  expenseData: Omit<ExpenseItem, 'id'>
): Promise<ExpenseItem> => {
  const newId = `exp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const item: ExpenseItem = { ...expenseData, id: newId };

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'expenses', newId), item);
    } catch (err) {
      console.warn('Firestore addExpense error', err);
    }
  }

  const expenses = getLocalCollection<ExpenseItem>('expenses');
  expenses.push(item);
  setLocalCollection('expenses', expenses);
  return item;
};

export const updateExpense = async (
  expenseId: string,
  updates: Partial<ExpenseItem>
): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await updateDoc(doc(db, 'expenses', expenseId), updates as any);
    } catch (err) {
      console.warn('Firestore updateExpense error', err);
    }
  }
  const expenses = getLocalCollection<ExpenseItem>('expenses');
  const index = expenses.findIndex((x) => x.id === expenseId);
  if (index >= 0) {
    expenses[index] = { ...expenses[index], ...updates };
    setLocalCollection('expenses', expenses);
  }
};

export const deleteExpense = async (expenseId: string): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, 'expenses', expenseId));
    } catch (err) {
      console.warn('Firestore deleteExpense error', err);
    }
  }
  const expenses = getLocalCollection<ExpenseItem>('expenses').filter((x) => x.id !== expenseId);
  setLocalCollection('expenses', expenses);
};

// ==================== GUESTS ====================
export const getGuestsByEvent = async (
  eventId: string,
  userId: string
): Promise<GuestItem[]> => {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(
        collection(db, 'guests'),
        where('eventId', '==', eventId),
        where('userId', '==', userId)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<GuestItem, 'id'>),
      }));
    } catch (err) {
      console.warn('Firestore getGuestsByEvent error', err);
    }
  }
  const guests = getLocalCollection<GuestItem>('guests');
  return guests.filter((g) => g.eventId === eventId && g.userId === userId);
};

export const addGuest = async (guestData: Omit<GuestItem, 'id'>): Promise<GuestItem> => {
  const newId = `gst_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const item: GuestItem = { ...guestData, id: newId };

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'guests', newId), item);
    } catch (err) {
      console.warn('Firestore addGuest error', err);
    }
  }

  const guests = getLocalCollection<GuestItem>('guests');
  guests.push(item);
  setLocalCollection('guests', guests);
  return item;
};

export const updateGuest = async (
  guestId: string,
  updates: Partial<GuestItem>
): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await updateDoc(doc(db, 'guests', guestId), updates as any);
    } catch (err) {
      console.warn('Firestore updateGuest error', err);
    }
  }
  const guests = getLocalCollection<GuestItem>('guests');
  const index = guests.findIndex((g) => g.id === guestId);
  if (index >= 0) {
    guests[index] = { ...guests[index], ...updates };
    setLocalCollection('guests', guests);
  }
};

export const deleteGuest = async (guestId: string): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, 'guests', guestId));
    } catch (err) {
      console.warn('Firestore deleteGuest error', err);
    }
  }
  const guests = getLocalCollection<GuestItem>('guests').filter((g) => g.id !== guestId);
  setLocalCollection('guests', guests);
};

// ==================== TASKS ====================
export const getTasksByEvent = async (
  eventId: string,
  userId: string
): Promise<TaskItem[]> => {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(
        collection(db, 'tasks'),
        where('eventId', '==', eventId),
        where('userId', '==', userId)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<TaskItem, 'id'>),
      }));
    } catch (err) {
      console.warn('Firestore getTasksByEvent error', err);
    }
  }
  const tasks = getLocalCollection<TaskItem>('tasks');
  return tasks.filter((t) => t.eventId === eventId && t.userId === userId);
};

export const addTask = async (taskData: Omit<TaskItem, 'id'>): Promise<TaskItem> => {
  const newId = `tsk_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const status = taskData.status || (taskData.isCompleted ? 'Completed' : 'Pending');
  const isCompleted = status === 'Completed' || !!taskData.isCompleted;
  const item: TaskItem = { ...taskData, status, isCompleted, id: newId };

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'tasks', newId), item);
    } catch (err) {
      console.warn('Firestore addTask error', err);
    }
  }

  const tasks = getLocalCollection<TaskItem>('tasks');
  tasks.push(item);
  setLocalCollection('tasks', tasks);
  return item;
};

export const updateTask = async (
  taskId: string,
  updates: Partial<TaskItem>
): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await updateDoc(doc(db, 'tasks', taskId), updates as any);
    } catch (err) {
      console.warn('Firestore updateTask error', err);
    }
  }
  const tasks = getLocalCollection<TaskItem>('tasks');
  const index = tasks.findIndex((t) => t.id === taskId);
  if (index >= 0) {
    tasks[index] = { ...tasks[index], ...updates };
    setLocalCollection('tasks', tasks);
  }
};

export const deleteTask = async (taskId: string): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, 'tasks', taskId));
    } catch (err) {
      console.warn('Firestore deleteTask error', err);
    }
  }
  const tasks = getLocalCollection<TaskItem>('tasks').filter((t) => t.id !== taskId);
  setLocalCollection('tasks', tasks);
};

// ==================== VENDORS ====================
export const getVendorsByEvent = async (
  eventId: string,
  userId: string
): Promise<VendorItem[]> => {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(
        collection(db, 'vendors'),
        where('eventId', '==', eventId),
        where('userId', '==', userId)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<VendorItem, 'id'>),
      }));
    } catch (err) {
      console.warn('Firestore getVendorsByEvent error', err);
    }
  }
  const vendors = getLocalCollection<VendorItem>('vendors');
  return vendors.filter((v) => v.eventId === eventId && v.userId === userId);
};

export const addVendor = async (vendorData: Omit<VendorItem, 'id'>): Promise<VendorItem> => {
  const newId = `vnd_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const item: VendorItem = { ...vendorData, id: newId };

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'vendors', newId), item);
    } catch (err) {
      console.warn('Firestore addVendor error', err);
    }
  }

  const vendors = getLocalCollection<VendorItem>('vendors');
  vendors.push(item);
  setLocalCollection('vendors', vendors);
  return item;
};

export const updateVendor = async (
  vendorId: string,
  updates: Partial<VendorItem>
): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await updateDoc(doc(db, 'vendors', vendorId), updates as any);
    } catch (err) {
      console.warn('Firestore updateVendor error', err);
    }
  }
  const vendors = getLocalCollection<VendorItem>('vendors');
  const index = vendors.findIndex((v) => v.id === vendorId);
  if (index >= 0) {
    vendors[index] = { ...vendors[index], ...updates };
    setLocalCollection('vendors', vendors);
  }
};

export const deleteVendor = async (vendorId: string): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, 'vendors', vendorId));
    } catch (err) {
      console.warn('Firestore deleteVendor error', err);
    }
  }
  const vendors = getLocalCollection<VendorItem>('vendors').filter((v) => v.id !== vendorId);
  setLocalCollection('vendors', vendors);
};

// ==================== THEME CONFIGS ====================
export const saveThemeConfig = async (
  eventId: string,
  themeConfig: Theme3DConfig
): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'themes', eventId), { ...themeConfig, eventId });
    } catch (err) {
      console.warn('Firestore saveThemeConfig error', err);
    }
  }
  const themes = getLocalCollection<{ eventId: string; config: Theme3DConfig }>('themes');
  const index = themes.findIndex((t) => t.eventId === eventId);
  if (index >= 0) {
    themes[index].config = themeConfig;
  } else {
    themes.push({ eventId, config: themeConfig });
  }
  setLocalCollection('themes', themes);
};

export const getThemeConfig = async (eventId: string): Promise<Theme3DConfig | null> => {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'themes', eventId));
      if (snap.exists()) {
        return snap.data() as Theme3DConfig;
      }
    } catch (err) {
      console.warn('Firestore getThemeConfig error', err);
    }
  }
  const themes = getLocalCollection<{ eventId: string; config: Theme3DConfig }>('themes');
  const found = themes.find((t) => t.eventId === eventId);
  return found ? found.config : null;
};

// ==================== INVITATIONS ====================
export const saveInvitation = async (invitation: InvitationData): Promise<void> => {
  const id = invitation.id || `inv_${invitation.eventId}`;
  const finalData: InvitationData = { ...invitation, id };

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'invitations', id), finalData);
    } catch (err) {
      console.warn('Firestore saveInvitation error', err);
    }
  }

  const invitations = getLocalCollection<InvitationData>('invitations');
  const index = invitations.findIndex((i) => i.eventId === invitation.eventId);
  if (index >= 0) {
    invitations[index] = finalData;
  } else {
    invitations.push(finalData);
  }
  setLocalCollection('invitations', invitations);
};

export const getInvitationByEvent = async (eventId: string): Promise<InvitationData | null> => {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'invitations'), where('eventId', '==', eventId));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        return snapshot.docs[0].data() as InvitationData;
      }
    } catch (err) {
      console.warn('Firestore getInvitationByEvent error', err);
    }
  }
  const invitations = getLocalCollection<InvitationData>('invitations');
  return invitations.find((i) => i.eventId === eventId) || null;
};

// ==================== TIMELINE & SCHEDULE ====================
export const getTimelineByEvent = async (
  eventId: string,
  userId?: string
): Promise<TimelineActivity[]> => {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'timeline'), where('eventId', '==', eventId));
      const snapshot = await getDocs(q);
      const list = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<TimelineActivity, 'id'>),
      }));
      return list.sort((a, b) => {
        if (a.dayNumber !== b.dayNumber) return a.dayNumber - b.dayNumber;
        return a.startTime.localeCompare(b.startTime);
      });
    } catch (err) {
      console.warn('Firestore getTimelineByEvent error, checking persistent storage', err);
    }
  }
  const timeline = getLocalCollection<TimelineActivity>('timeline');
  return timeline
    .filter((t) => t.eventId === eventId && (!userId || t.userId === userId))
    .sort((a, b) => {
      if (a.dayNumber !== b.dayNumber) return a.dayNumber - b.dayNumber;
      return a.startTime.localeCompare(b.startTime);
    });
};

export const addTimelineActivity = async (
  activityData: Omit<TimelineActivity, 'id' | 'createdAt'>
): Promise<TimelineActivity> => {
  const newId = `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const item: TimelineActivity = {
    ...activityData,
    id: newId,
    createdAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'timeline', newId), item);
    } catch (err) {
      console.warn('Firestore addTimelineActivity error', err);
    }
  }

  const list = getLocalCollection<TimelineActivity>('timeline');
  list.push(item);
  setLocalCollection('timeline', list);
  return item;
};

export const updateTimelineActivity = async (
  activityId: string,
  updates: Partial<TimelineActivity>
): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await updateDoc(doc(db, 'timeline', activityId), updates as any);
    } catch (err) {
      console.warn('Firestore updateTimelineActivity error', err);
    }
  }
  const list = getLocalCollection<TimelineActivity>('timeline');
  const index = list.findIndex((a) => a.id === activityId);
  if (index >= 0) {
    list[index] = { ...list[index], ...updates };
    setLocalCollection('timeline', list);
  }
};

export const deleteTimelineActivity = async (activityId: string): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, 'timeline', activityId));
    } catch (err) {
      console.warn('Firestore deleteTimelineActivity error', err);
    }
  }
  const list = getLocalCollection<TimelineActivity>('timeline').filter((a) => a.id !== activityId);
  setLocalCollection('timeline', list);
};

// ==================== DOCUMENTS & FILES ====================
export const getDocumentsByEvent = async (
  eventId: string,
  userId?: string
): Promise<EventDocument[]> => {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'documents'), where('eventId', '==', eventId));
      const snapshot = await getDocs(q);
      const list = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<EventDocument, 'id'>),
      }));
      return list.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
    } catch (err) {
      console.warn('Firestore getDocumentsByEvent error', err);
    }
  }
  const documents = getLocalCollection<EventDocument>('documents');
  return documents
    .filter((d) => d.eventId === eventId && (!userId || d.userId === userId))
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
};

export const addDocument = async (
  docData: Omit<EventDocument, 'id' | 'uploadedAt'>
): Promise<EventDocument> => {
  const newId = `doc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const item: EventDocument = {
    ...docData,
    id: newId,
    uploadedAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'documents', newId), item);
    } catch (err) {
      console.warn('Firestore addDocument error', err);
    }
  }

  const documents = getLocalCollection<EventDocument>('documents');
  documents.push(item);
  setLocalCollection('documents', documents);
  return item;
};

export const deleteDocument = async (documentId: string): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, 'documents', documentId));
    } catch (err) {
      console.warn('Firestore deleteDocument error', err);
    }
  }
  const documents = getLocalCollection<EventDocument>('documents').filter((d) => d.id !== documentId);
  setLocalCollection('documents', documents);
};

// ==================== NOTIFICATIONS ====================
export const getNotificationsByUser = async (userId: string): Promise<AppNotification[]> => {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(
        collection(db, 'notifications'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<AppNotification, 'id'>),
      }));
    } catch (err) {
      console.warn('Firestore getNotificationsByUser error', err);
    }
  }
  const notifications = getLocalCollection<AppNotification>('notifications');
  return notifications
    .filter((n) => n.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const addNotification = async (
  notifData: Omit<AppNotification, 'id' | 'createdAt' | 'isRead'>
): Promise<AppNotification> => {
  const newId = `ntf_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const item: AppNotification = {
    ...notifData,
    id: newId,
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'notifications', newId), item);
    } catch (err) {
      console.warn('Firestore addNotification error', err);
    }
  }

  const notifications = getLocalCollection<AppNotification>('notifications');
  notifications.unshift(item);
  setLocalCollection('notifications', notifications);
  return item;
};

export const markNotificationRead = async (notificationId: string): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await updateDoc(doc(db, 'notifications', notificationId), { isRead: true });
    } catch (err) {
      console.warn('Firestore markNotificationRead error', err);
    }
  }
  const notifications = getLocalCollection<AppNotification>('notifications');
  const index = notifications.findIndex((n) => n.id === notificationId);
  if (index >= 0) {
    notifications[index].isRead = true;
    setLocalCollection('notifications', notifications);
  }
};

export const markAllNotificationsRead = async (userId: string): Promise<void> => {
  const notifications = getLocalCollection<AppNotification>('notifications');
  notifications.forEach((n) => {
    if (n.userId === userId) {
      n.isRead = true;
    }
  });
  setLocalCollection('notifications', notifications);
};

export const deleteNotification = async (notificationId: string): Promise<void> => {
  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, 'notifications', notificationId));
    } catch (err) {
      console.warn('Firestore deleteNotification error', err);
    }
  }
  const notifications = getLocalCollection<AppNotification>('notifications').filter((n) => n.id !== notificationId);
  setLocalCollection('notifications', notifications);
};

// ==================== PUBLIC RSVP SUBMISSION ====================
export const submitPublicRsvp = async (
  eventId: string,
  guestData: {
    name: string;
    email: string;
    phone: string;
    group?: GuestGroup;
    rsvpStatus: RsvpStatus;
    dietary: DietaryPreference;
    plusOnes: number;
    specialRequirements?: string;
    rsvpMessage?: string;
  }
): Promise<{ success: boolean; guestId: string }> => {
  const targetEvent = await getPublicEventById(eventId);
  if (!targetEvent) {
    throw new Error('Event not found');
  }

  // Ensure anonymous sign-in for zero-cost secure public RSVP submission
  let guestUid: string | undefined = undefined;
  if (isFirebaseConfigured && auth) {
    try {
      if (!auth.currentUser) {
        const anonCred = await signInAnonymously(auth);
        guestUid = anonCred.user.uid;
      } else {
        guestUid = auth.currentUser.uid;
      }
    } catch (authErr) {
      console.warn('Anonymous sign-in for public RSVP error:', authErr);
    }
  }

  // Look for existing guest by email or phone for this event
  const existingGuests = getLocalCollection<GuestItem>('guests');
  const existing = existingGuests.find(
    (g) => g.eventId === eventId && (
      (guestData.email && g.email && g.email.toLowerCase() === guestData.email.toLowerCase()) ||
      (guestData.phone && g.phone && g.phone === guestData.phone)
    )
  );

  const guestId = existing?.id || `gst_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const updatedGuest: GuestItem = {
    id: guestId,
    eventId,
    userId: targetEvent.userId,
    guestUid,
    name: guestData.name.trim().substring(0, 100),
    email: (guestData.email || '').trim().toLowerCase(),
    phone: guestData.phone.trim().substring(0, 20),
    group: existing?.group || guestData.group || 'Friends',
    invitationStatus: 'Opened',
    rsvpStatus: guestData.rsvpStatus,
    dietary: guestData.dietary,
    plusOnes: Math.max(0, Math.min(10, Math.floor(Number(guestData.plusOnes) || 0))),
    specialRequirements: (guestData.specialRequirements || '').trim().substring(0, 500),
    rsvpMessage: (guestData.rsvpMessage || '').trim().substring(0, 1000),
    rsvpSubmittedAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'guests', guestId), updatedGuest);
    } catch (err) {
      console.warn('Firestore submitPublicRsvp error', err);
    }
  }

  const guestsList = getLocalCollection<GuestItem>('guests');
  const idx = guestsList.findIndex((g) => g.id === guestId);
  if (idx >= 0) {
    guestsList[idx] = updatedGuest;
  } else {
    guestsList.push(updatedGuest);
  }
  setLocalCollection('guests', guestsList);

  // Trigger Host In-App Notification
  await addNotification({
    userId: targetEvent.userId,
    eventId: targetEvent.id,
    eventName: targetEvent.name,
    type: 'rsvp_received',
    title: `New RSVP: ${guestData.name}`,
    titleHi: `नया RSVP: ${guestData.name}`,
    message: `${guestData.name} responded "${guestData.rsvpStatus}" (${guestData.plusOnes > 0 ? `+${guestData.plusOnes} guest(s)` : 'Solo'}).`,
    messageHi: `${guestData.name} ने उत्तर दिया: "${guestData.rsvpStatus}" (${guestData.plusOnes > 0 ? `+${guestData.plusOnes} अतिरिक्त मेहमान` : 'अकेले'}).`,
    link: `/events/${targetEvent.id}?tab=guests`,
  });

  return { success: true, guestId };
};

// ==================== DECOR CONCEPTS ====================
export const getDecorConceptByEvent = async (eventId: string): Promise<DecorConcept | null> => {
  const list = getLocalCollection<DecorConcept>('decor_concepts');
  return list.find((d) => d.eventId === eventId) || null;
};

export const saveDecorConcept = async (concept: DecorConcept): Promise<void> => {
  const list = getLocalCollection<DecorConcept>('decor_concepts');
  const index = list.findIndex((d) => d.eventId === concept.eventId);
  if (index >= 0) {
    list[index] = concept;
  } else {
    list.push(concept);
  }
  setLocalCollection('decor_concepts', list);
};

// ==================== SEATING ARRANGEMENTS ====================
export const getSeatingPlanByEvent = async (eventId: string): Promise<SeatingArrangementPlan | null> => {
  const list = getLocalCollection<SeatingArrangementPlan>('seating_plans');
  return list.find((s) => s.eventId === eventId) || null;
};

export const saveSeatingPlan = async (plan: SeatingArrangementPlan): Promise<void> => {
  const list = getLocalCollection<SeatingArrangementPlan>('seating_plans');
  const index = list.findIndex((s) => s.eventId === plan.eventId);
  if (index >= 0) {
    list[index] = plan;
  } else {
    list.push(plan);
  }
  setLocalCollection('seating_plans', list);
};

// ==================== CATERING PLANS ====================
export const getCateringPlanByEvent = async (eventId: string): Promise<CateringMenuPlan | null> => {
  const list = getLocalCollection<CateringMenuPlan>('catering_plans');
  return list.find((c) => c.eventId === eventId) || null;
};

export const saveCateringPlan = async (plan: CateringMenuPlan): Promise<void> => {
  const list = getLocalCollection<CateringMenuPlan>('catering_plans');
  const index = list.findIndex((c) => c.eventId === plan.eventId);
  if (index >= 0) {
    list[index] = plan;
  } else {
    list.push(plan);
  }
  setLocalCollection('catering_plans', list);
};

// ==================== RISK ASSESSMENTS ====================
export const getRiskAssessmentByEvent = async (eventId: string): Promise<EventRiskAssessment | null> => {
  const list = getLocalCollection<EventRiskAssessment>('risk_assessments');
  return list.find((r) => r.eventId === eventId) || null;
};

export const saveRiskAssessment = async (assessment: EventRiskAssessment): Promise<void> => {
  const list = getLocalCollection<EventRiskAssessment>('risk_assessments');
  const index = list.findIndex((r) => r.eventId === assessment.eventId);
  if (index >= 0) {
    list[index] = assessment;
  } else {
    list.push(assessment);
  }
  setLocalCollection('risk_assessments', list);
};

// ==================== SEED DEMO DATA ====================
export const seedDemoData = async (): Promise<void> => {
  // Save demo user profile
  await saveUserProfile(DEMO_USER_PROFILE);

  // Save demo event
  const events = getLocalCollection<PlanovaEvent>('events');
  const existingEvtIdx = events.findIndex((e) => e.id === DEMO_EVENT_ID);
  if (existingEvtIdx >= 0) {
    events[existingEvtIdx] = DEMO_EVENT;
  } else {
    events.push(DEMO_EVENT);
  }
  setLocalCollection('events', events);

  // Save expenses
  const allExpenses = getLocalCollection<ExpenseItem>('expenses').filter((e) => e.eventId !== DEMO_EVENT_ID);
  setLocalCollection('expenses', [...allExpenses, ...DEMO_EXPENSES]);

  // Save guests
  const allGuests = getLocalCollection<GuestItem>('guests').filter((g) => g.eventId !== DEMO_EVENT_ID);
  setLocalCollection('guests', [...allGuests, ...DEMO_GUESTS]);

  // Save tasks
  const allTasks = getLocalCollection<TaskItem>('tasks').filter((t) => t.eventId !== DEMO_EVENT_ID);
  setLocalCollection('tasks', [...allTasks, ...DEMO_TASKS]);

  // Save vendors
  const allVendors = getLocalCollection<VendorItem>('vendors').filter((v) => v.eventId !== DEMO_EVENT_ID);
  setLocalCollection('vendors', [...allVendors, ...DEMO_VENDORS]);

  // Save seating plan
  await saveSeatingPlan(DEMO_SEATING_PLAN);

  // Save catering plan
  await saveCateringPlan(DEMO_CATERING_PLAN);

  // Save risk assessment
  await saveRiskAssessment(DEMO_RISK_ASSESSMENT);

  // Save decor concept
  await saveDecorConcept(DEMO_DECOR_CONCEPT);

  // Save invitation
  await saveInvitation(DEMO_INVITATION);
};


