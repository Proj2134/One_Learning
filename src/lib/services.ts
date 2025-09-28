

'use server';

import { db, storage, auth } from '@/lib/firebase';
import {
  collection,
  getDocs,
  addDoc,
  doc,
  getDoc,
  Timestamp,
  updateDoc,
  deleteDoc,
  query,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import type {
  TrainingModule,
  Quiz,
  KnowledgeArticle,
  Employee,
} from '@/lib/data';

// A mock function to check if the current user is an admin.
// In a real app, this would involve checking custom claims on the user's auth token.
async function isAdmin() {
    // For demonstration, we'll assume the first logged-in user via email/password is an admin.
    // This is NOT secure and should be replaced with a proper custom claims system.
    // We are just simulating the logic here.
    return auth.currentUser?.email?.startsWith('admin@') ?? false;
}


// Generic fetch function
async function fetchCollection<T>(collectionName: string): Promise<T[]> {
  const querySnapshot = await getDocs(collection(db, collectionName));
  const items: T[] = querySnapshot.docs.map(doc => {
    const data = doc.data();
    // Convert any Timestamps to ISO strings
    Object.keys(data).forEach(key => {
      if (data[key] instanceof Timestamp) {
        data[key] = data[key].toDate().toISOString();
      }
    });
    return { id: doc.id, ...data } as T;
  });
  return items;
}

// Specific fetch functions
export async function getTrainingModules(): Promise<TrainingModule[]> {
    const modules = await fetchCollection<TrainingModule>('trainingModules');
    // Sort by a timestamp if available, otherwise by title or another field
    return modules.sort((a, b) => a.title.localeCompare(b.title));
}
export async function getQuizzes(): Promise<Quiz[]> {
    const quizzes = await fetchCollection<Quiz>('quizzes');
    return quizzes.sort((a, b) => a.title.localeCompare(b.title));
}
export async function getKnowledgeArticles(): Promise<KnowledgeArticle[]> {
    const querySnapshot = await getDocs(collection(db, 'knowledgeArticles'));
    const articles = querySnapshot.docs.map(doc => {
        const data = doc.data();
        const lastUpdated = (data.lastUpdated as Timestamp).toDate().toLocaleDateString();
        return {
            id: doc.id,
            ...data,
            lastUpdated,
        } as KnowledgeArticle;
    });
    return articles.sort((a, b) => a.title.localeCompare(b.title));
}
export async function getEmployees(): Promise<Employee[]> {
    return fetchCollection<Employee>('employees');
}


// Generic fetch single document function
export async function getDocument<T>(collectionName: string, id: string): Promise<T | null> {
  const docRef = doc(db, collectionName, id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    const data = docSnap.data();
    // Check if there are any Timestamp fields and convert them
    const convertedData: { [key: string]: any } = {};
    for (const key in data) {
      if (data[key] instanceof Timestamp) {
        convertedData[key] = data[key].toDate().toISOString();
      } else {
        convertedData[key] = data[key];
      }
    }
    return { id: docSnap.id, ...convertedData } as T;
  } else {
    return null;
  }
}

// Upload file to Firebase Storage
export async function uploadFile(file: File, path: string): Promise<string> {
  const storageRef = ref(storage, path);
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);
  return downloadURL;
}

// Helper to delete a file from a URL
async function deleteFileFromUrl(fileUrl: string) {
    if (!fileUrl) return;
    try {
        const storageRef = ref(storage, fileUrl);
        await deleteObject(storageRef);
    } catch (error: any) {
        if (error.code === 'storage/object-not-found') {
            console.warn("File to delete was not found, it might have been already deleted:", fileUrl);
        } else {
            console.error("Error deleting file from storage:", error);
        }
    }
}


// === Training Module Services ===

export async function addTrainingModule(moduleData: Omit<TrainingModule, 'id' | 'thumbnailUrl' | 'enrolled' | 'sections' | 'enrolledUsers' | 'createdAt'>, thumbnailFile: File) {
  const thumbnailUrl = await uploadFile(thumbnailFile, `thumbnails/${Date.now()}-${thumbnailFile.name}`);
  const newModule = {
    ...moduleData,
    thumbnailUrl,
    enrolled: 0,
    sections: [],
    enrolledUsers: [],
    createdAt: Timestamp.now(),
  };
  const docRef = await addDoc(collection(db, 'trainingModules'), newModule);
  return docRef.id;
}


export async function updateTrainingModule(
  moduleId: string,
  moduleData: Partial<Omit<TrainingModule, 'id'>>,
  newThumbnailFile?: File
) {
  const moduleRef = doc(db, 'trainingModules', moduleId);
  let updatedData: Partial<TrainingModule> = { ...moduleData };

  if (newThumbnailFile) {
    const oldModuleSnap = await getDoc(moduleRef);
    const oldModuleData = oldModuleSnap.data() as TrainingModule | undefined;
    if (oldModuleData?.thumbnailUrl) {
        await deleteFileFromUrl(oldModuleData.thumbnailUrl);
    }
    updatedData.thumbnailUrl = await uploadFile(newThumbnailFile, `thumbnails/${Date.now()}-${newThumbnailFile.name}`);
  }

  await updateDoc(moduleRef, updatedData as any);
}


export async function deleteTrainingModule(moduleId: string) {
  const moduleRef = doc(db, 'trainingModules', moduleId);
  const moduleSnap = await getDoc(moduleRef);
  const moduleData = moduleSnap.data() as TrainingModule | undefined;
  
  await deleteDoc(moduleRef);

  if (moduleData?.thumbnailUrl) {
    await deleteFileFromUrl(moduleData.thumbnailUrl);
  }
}

// === Quiz Services ===

export async function addQuiz(quizData: Omit<Quiz, 'id'>) {
  // When adding a quiz, also update the related training module.
  const batch = writeBatch(db);

  // 1. Add the quiz
  const quizCollection = collection(db, 'quizzes');
  const quizRef = doc(quizCollection); // Create a new doc ref with an auto-generated ID
  batch.set(quizRef, quizData);
  
  return batch.commit();
}


export async function updateQuiz(quizId: string, quizData: Partial<Omit<Quiz, 'id'>>) {
    const quizRef = doc(db, 'quizzes', quizId);
    await updateDoc(quizRef, quizData);
}

export async function deleteQuiz(quizId: string) {
    await deleteDoc(doc(db, 'quizzes', quizId));
}

// === Knowledge Article Services ===

export async function addKnowledgeArticle(
  articleData: Omit<KnowledgeArticle, 'id' | 'lastUpdated' | 'documentUrl'>,
  documentFile?: File
) {
  let documentUrl: string | undefined;
  if (documentFile) {
    documentUrl = await uploadFile(documentFile, `documents/${Date.now()}-${documentFile.name}`);
  }

  const newArticle = {
    ...articleData,
    documentUrl,
    lastUpdated: Timestamp.now(),
  };

  const docRef = await addDoc(collection(db, 'knowledgeArticles'), newArticle);
  return docRef.id;
}


export async function updateKnowledgeArticle(
  articleId: string,
  articleData: Partial<Omit<KnowledgeArticle, 'id'>>,
  newDocumentFile?: File
) {
    const articleRef = doc(db, 'knowledgeArticles', articleId);
    const updatedData: { [key: string]: any } = { ...articleData, lastUpdated: Timestamp.now() };

    if (newDocumentFile) {
        const oldArticleSnap = await getDoc(articleRef);
        const oldArticleData = oldArticleSnap.data() as KnowledgeArticle | undefined;
        if(oldArticleData?.documentUrl) {
            await deleteFileFromUrl(oldArticleData.documentUrl);
        }
        updatedData.documentUrl = await uploadFile(newDocumentFile, `documents/${Date.now()}-${newDocumentFile.name}`);
    }

    await updateDoc(articleRef, updatedData);
}

export async function deleteKnowledgeArticle(articleId: string) {
    const articleRef = doc(db, 'knowledgeArticles', articleId);
    const articleSnap = await getDoc(articleRef);
    const articleData = articleSnap.data() as KnowledgeArticle | undefined;
    
    await deleteDoc(articleRef);

    if (articleData?.documentUrl) {
        await deleteFileFromUrl(articleData.documentUrl);
    }
}

// === Employee Services ===
export async function addEmployee(employeeData: Omit<Employee, 'id'>) {
    const docRef = await addDoc(collection(db, 'employees'), employeeData);
    return docRef.id;
}
