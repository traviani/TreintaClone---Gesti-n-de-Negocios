import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail
} from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Test connection
async function testConnection() {
  try {
    await getDocFromServer(doc(db, '_connection_test_', 'init'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('permission-denied')) {
        // Permission denied is actually a good sign, it means we reached the server
        console.log("Firebase connection established (Rules active)");
    } else if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration or internet connection.");
    }
  }
}

testConnection();

export const loginWithGoogle = () => signInWithPopup(auth, googleProvider);
export const loginWithEmail = (email: string, pass: string) => signInWithEmailAndPassword(auth, email, pass);
export const registerWithEmail = (email: string, pass: string) => createUserWithEmailAndPassword(auth, email, pass);
export const recoverPassword = (email: string) => sendPasswordResetEmail(auth, email);
export const logout = () => signOut(auth);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export const FIRESTORE_ERROR_EVENT = 'traviani:firestore-error';

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const code = error && typeof error === 'object' && 'code' in error ? error.code : null;
  const message = code === 'permission-denied'
    ? 'Tu cuenta no tiene permiso para completar esta operación.'
    : operationType === OperationType.LIST || operationType === OperationType.GET
      ? 'No se pudieron cargar los datos. Revisa la conexión y vuelve a abrir la sección.'
      : 'No se pudo confirmar el cambio. Revisa el historial antes de volver a intentarlo.';
  console.error('Firestore:', operationType, path, code);
  window.dispatchEvent(new CustomEvent(FIRESTORE_ERROR_EVENT, { detail: message }));
}
