// Import the functions you need
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';
import { getStorage } from 'firebase/storage';

// Firebase config pulled from .env
const firebaseConfig = {
  apiKey: 'AIzaSyCzeQTfF8itIdc7QVZwYu1dE0sb1HxuYH8',
  authDomain: 'sm-comics.firebaseapp.com',
  projectId: 'sm-comics',
  storageBucket: 'sm-comics.appspot.com',
  messagingSenderId: '979644002209',
  appId: '1:979644002209:web:bdabe91fdb1827428d65e0',
  measurementId: 'G-BLW93MLN45',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const firestore = getFirestore(app);
const storage = getStorage(app);
const functions = getFunctions(app, 'us-central1');

// Auth with persistence (works on React Native)
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

// const auth = getAuth(app);

export { app, auth, firestore, functions, storage };
