import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js';
import { getFirestore, doc, setDoc, getDoc, collection, getDocs, query, orderBy, limit } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js';

// Configuración de Firebase (Reemplazar con tus credenciales reales de la consola de Firebase)
const firebaseConfig = {
  apiKey: "AIzaSyC1Dfq7U-ItlhhkPU7TJUe0hRFQlqXnhBM",
  authDomain: "mango-be2f5.firebaseapp.com",
  projectId: "mango-be2f5",
  storageBucket: "mango-be2f5.firebasestorage.app",
  messagingSenderId: "817386665327",
  appId: "1:817386665327:web:c181d48d3e555aef03e49a",
  measurementId: "G-1Q82JQ7TQE"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

const googleProvider = new GoogleAuthProvider();

// Iniciar sesión con Google
export function loginWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

// Cerrar sesión
export function logoutUser() {
  return signOut(auth);
}

// Guardar progreso en Firestore
export async function saveUserProgress(uid, stateData) {
  try {
    const userDocRef = doc(db, "users", uid);
    const dataToSave = {
      email: stateData.user?.email || null,
      displayName: stateData.user?.displayName || null,
      xp: stateData.xp || 0,
      streak: stateData.streak || 0,
      completedModules: stateData.completedModules || [],
      unlockedAchievements: stateData.unlockedAchievements || [],
      lastActiveDate: stateData.lastActiveDate || null,
      lives: stateData.lives !== undefined ? stateData.lives : 5,
      updatedAt: new Date().toISOString()
    };
    await setDoc(userDocRef, dataToSave, { merge: true });
    console.log("Progreso guardado en Firebase.");
  } catch (error) {
    console.error("Error al guardar progreso en Firebase:", error);
  }
}

// Obtener progreso desde Firestore
export async function getUserProgress(uid) {
  try {
    const userDocRef = doc(db, "users", uid);
    const docSnap = await getDoc(userDocRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error al obtener progreso de Firebase:", error);
    return null;
  }
}

// Obtener los mejores usuarios para el ranking
export async function getTopUsers(limitCount = 10) {
  try {
    const usersColl = collection(db, "users");
    const q = query(usersColl, orderBy("xp", "desc"), limit(limitCount));
    const querySnapshot = await getDocs(q);
    const users = [];
    querySnapshot.forEach((doc) => {
      users.push({
        uid: doc.id,
        ...doc.data()
      });
    });
    return users;
  } catch (error) {
    console.error("Error al obtener ranking de Firebase:", error);
    return [];
  }
}
