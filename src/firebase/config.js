import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// ⚠️  Replace these placeholder values with your actual Firebase project config.
// See SETUP.md for step-by-step instructions on how to get these values.
const firebaseConfig = {
 apiKey: "AIzaSyDecOHwpgI87qhv9_lP7_1NbiFbLWN57Fs",
  authDomain: "family-connect-ec858.firebaseapp.com",
  projectId: "family-connect-ec858",
  storageBucket: "family-connect-ec858.firebasestorage.app",
  messagingSenderId: "843671332569",
  appId: "1:843671332569:web:cb5003662cc144c96d40c8",
  measurementId: "G-G9MZPK6THS"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
