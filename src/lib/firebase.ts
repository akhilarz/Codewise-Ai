import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, doc, setDoc, updateDoc, deleteDoc, query, orderBy } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

// Initialize Firebase App
const app = initializeApp({
  apiKey: firebaseConfig.apiKey,
  authDomain: firebaseConfig.authDomain,
  projectId: firebaseConfig.projectId,
  storageBucket: firebaseConfig.storageBucket,
  messagingSenderId: firebaseConfig.messagingSenderId,
  appId: firebaseConfig.appId
});

// Initialize Firestore with the specific databaseId from config
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || "(default)");

// Collection names
const CUSTOM_SECTIONS_COLL = "custom_sections";
const MEMORIES_COLL = "learned_memories";

// Interface for database payload
export interface CustomSectionDoc {
  id: string;
  standardId: string;
  standardName: string;
  number: string;
  title: string;
  content: string;
  keywords: string[];
  category: string;
  createdAt: string;
  author: string;
  authorEmail?: string;
}

export interface LearnedMemoryDoc {
  id: string;
  topic: string;
  contextQuery: string;
  correction: string;
  sourceQuestion?: string;
  createdAt: string;
  enabled: boolean;
  useCount: number;
  author: string;
  authorEmail?: string;
}

/**
 * Fetch all custom code sections from the shared Firestore
 */
export async function fetchCustomSections(): Promise<CustomSectionDoc[]> {
  try {
    const q = query(collection(db, CUSTOM_SECTIONS_COLL));
    const snapshot = await getDocs(q);
    const sections: CustomSectionDoc[] = [];
    snapshot.forEach(doc => {
      sections.push(doc.data() as CustomSectionDoc);
    });
    return sections;
  } catch (error) {
    console.error("Error fetching custom sections from Firestore:", error);
    return [];
  }
}

/**
 * Save a custom section to the shared Firestore
 */
export async function saveCustomSection(section: CustomSectionDoc): Promise<boolean> {
  try {
    await setDoc(doc(db, CUSTOM_SECTIONS_COLL, section.id), section);
    return true;
  } catch (error) {
    console.error("Error saving custom section to Firestore:", error);
    return false;
  }
}

/**
 * Fetch all shared learned memories from Firestore
 */
export async function fetchSharedMemories(): Promise<LearnedMemoryDoc[]> {
  try {
    // Sort by newest created
    const q = query(collection(db, MEMORIES_COLL));
    const snapshot = await getDocs(q);
    const memories: LearnedMemoryDoc[] = [];
    snapshot.forEach(doc => {
      memories.push(doc.data() as LearnedMemoryDoc);
    });
    // Sort client-side for compatibility
    return memories.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.error("Error fetching memories from Firestore:", error);
    return [];
  }
}

/**
 * Save a learned memory to Firestore
 */
export async function saveSharedMemory(memory: LearnedMemoryDoc): Promise<boolean> {
  try {
    await setDoc(doc(db, MEMORIES_COLL, memory.id), memory);
    return true;
  } catch (error) {
    console.error("Error saving memory to Firestore:", error);
    return false;
  }
}

/**
 * Toggle the enabled status of a shared memory in Firestore
 */
export async function toggleSharedMemory(id: string, enabled: boolean): Promise<boolean> {
  try {
    const docRef = doc(db, MEMORIES_COLL, id);
    await updateDoc(docRef, { enabled });
    return true;
  } catch (error) {
    console.error("Error updating memory status in Firestore:", error);
    return false;
  }
}

/**
 * Increment the use count of a shared memory (when LLM applies it)
 */
export async function incrementMemoryUse(id: string, currentCount: number): Promise<boolean> {
  try {
    const docRef = doc(db, MEMORIES_COLL, id);
    await updateDoc(docRef, { useCount: currentCount + 1 });
    return true;
  } catch (error) {
    console.error("Error incrementing memory use count in Firestore:", error);
    return false;
  }
}

/**
 * Delete a shared memory from Firestore
 */
export async function deleteSharedMemory(id: string): Promise<boolean> {
  try {
    await deleteDoc(doc(db, MEMORIES_COLL, id));
    return true;
  } catch (error) {
    console.error("Error deleting memory from Firestore:", error);
    return false;
  }
}
