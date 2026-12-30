// Gabrielómetro · conexión con Firebase (base de datos e inicio de sesión)
// Da a la app lo mismo que le daba Claude: db (colecciones y documentos), user (quién eres) y assets (fotos),
// para que el resto del código funcione igual.
import { initializeApp } from "firebase/app";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendEmailVerification,
  sendPasswordResetEmail, signOut, updateProfile, setPersistence, indexedDBLocalPersistence, browserLocalPersistence } from "firebase/auth";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, onSnapshot, setDoc, getDoc, deleteDoc }
  from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBgpMhneisu9SC4GXeZgZXrZgicXPLIo38",
  authDomain: "gabrielometro.firebaseapp.com",
  projectId: "gabrielometro",
  storageBucket: "gabrielometro.firebasestorage.app",
  messagingSenderId: "602550038225",
  appId: "1:602550038225:web:769e6b57003b290d1fdff0"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
auth.languageCode = "es";
try { await setPersistence(auth, indexedDBLocalPersistence); } catch (e) { try { await setPersistence(auth, browserLocalPersistence); } catch (e2) {} }
let fs;
try { fs = initializeFirestore(app, { ignoreUndefinedProperties: true, localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
catch (e) { fs = initializeFirestore(app, { ignoreUndefinedProperties: true }); }

const norm = e => String(e || "").trim().toLowerCase();
const wrapSnap = d => ({ id: d.id, exists: d.exists(), data: () => d.data() });
const db = {
  collection: name => ({
    onSnapshot: (cb, err) => onSnapshot(collection(fs, name), qs => cb({ docs: qs.docs.map(wrapSnap) }), e => { console.warn(e); err && err(e); })
  }),
  doc: path => ({
    get: async () => wrapSnap(await getDoc(doc(fs, path))),
    set: data => setDoc(doc(fs, path), JSON.parse(JSON.stringify(data))),
    delete: () => deleteDoc(doc(fs, path))
  })
};
// Las fotos de perfil van dentro del propio perfil, pequeñas (así no hace falta otro servicio)
const toDataUrl = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
async function shrinkTo(blob, max, q) {
  const bmp = await createImageBitmap(blob);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
  cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
  return await new Promise(r => cv.toBlob(r, "image/jpeg", q));
}
const assets = {
  upload: async blob => ({ id: await toDataUrl(await shrinkTo(blob, 256, .82)) }),
  delete: async () => {},
  photo: async (blob) => toDataUrl(await shrinkTo(blob, 1400, .82))   // fotos del grupo (pared)
};

const backend = {
  db, assets,
  user: { id: async () => auth.currentUser?.uid || null },
  email: () => auth.currentUser?.email || "",
  verified: () => !!auth.currentUser?.emailVerified,
  onUser: cb => onAuthStateChanged(auth, u => cb(u)),
  signIn: (e, p) => signInWithEmailAndPassword(auth, norm(e), p),
  signUp: async (e, p, name) => { const c = await createUserWithEmailAndPassword(auth, norm(e), p); try { if (name) await updateProfile(c.user, { displayName: name }); } catch (x) {} try { await sendEmailVerification(c.user); } catch (x) {} return c; },
  resendVerify: () => auth.currentUser ? sendEmailVerification(auth.currentUser) : null,
  refresh: async () => { if (auth.currentUser) { await auth.currentUser.reload(); await auth.currentUser.getIdToken(true); } return auth.currentUser; },
  reset: e => sendPasswordResetEmail(auth, norm(e)),
  displayName: () => auth.currentUser?.displayName || "",
  signOut: () => signOut(auth)
};
window.gabBackend = backend;
window.__gabReady && window.__gabReady(backend);
