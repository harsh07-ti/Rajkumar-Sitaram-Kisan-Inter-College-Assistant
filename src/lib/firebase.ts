import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyDuXKWs6RwePwN1ua4pr-3l2yQ-3bi7lDs",
  authDomain: "school-project-e5efd.firebaseapp.com",
  databaseURL: "https://school-project-e5efd-default-rtdb.firebaseio.com",
  projectId: "school-project-e5efd",
  storageBucket: "school-project-e5efd.firebasestorage.app",
  messagingSenderId: "338346119381",
  appId: "1:338346119381:web:fc4c0ee79b6563f62c125c"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
