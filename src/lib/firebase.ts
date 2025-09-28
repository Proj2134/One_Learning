

// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut as firebaseSignOut, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { getFirestore, addDoc, collection } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import type { Employee } from "./data";


// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAs4ck3Y5t1YXE2mNRhniItbGpJWyBSwxw",
  authDomain: "uninest-mu6v7.firebaseapp.com",
  projectId: "uninest-mu6v7",
  storageBucket: "uninest-mu6v7.firebasestorage.app",
  messagingSenderId: "213218023965",
  appId: "1:213218023965:web:69ffaa5da507870a0744f4"
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export const signInWithEmail = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error: any) {
    const errorCode = error.code;
    const errorMessage = error.message;
    console.error({ errorCode, errorMessage });
    // Provide a more user-friendly error message
    if (errorCode === 'auth/user-not-found' || errorCode === 'auth/wrong-password' || errorCode === 'auth/invalid-credential') {
      throw new Error('Invalid email or password.');
    }
    throw new Error(errorMessage);
  }
};

export const signUpWithEmail = async (name: string, email: string, password: string, jobTitle: string, department: Employee['department']) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update user profile with display name
    await updateProfile(user, { displayName: name });
    
    // Create an employee record in Firestore
    const employeeData: Omit<Employee, 'id'> = {
      name: name,
      jobTitle: jobTitle,
      department: department,
      avatarId: `employee-${Math.floor(Math.random() * 5) + 1}`,
    };
    await addDoc(collection(db, 'employees'), employeeData);

    return user;
  } catch (error: any) {
    const errorCode = error.code;
    const errorMessage = error.message;
    console.error({ errorCode, errorMessage });
    if (errorCode === 'auth/email-already-in-use') {
      throw new Error('This email address is already in use.');
    }
    if (errorCode === 'auth/weak-password') {
      throw new Error('The password is too weak. It must be at least 6 characters long.');
    }
    throw new Error(errorMessage);
  }
};

export const signOut = () => {
  return firebaseSignOut(auth);
};
