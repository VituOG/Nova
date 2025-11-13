// Import the functions you need from the SDKs you need
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDnmudC2SKmYHbqrq6QgSrLeTTGYhUDHdI",
  authDomain: "anbur-3f960.firebaseapp.com",
  projectId: "anbur-3f960",
  storageBucket: "anbur-3f960.firebasestorage.app",
  messagingSenderId: "561356061889",
  appId: "1:561356061889:web:cef389a2f4e305a6b42840",
  measurementId: "G-Z0X97FS597"
};

// Initialize Firebase App
let app;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

// Initialize Auth - usando getAuth diretamente para Expo
const auth = getAuth(app);

export { auth };
export default app;