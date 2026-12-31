import { initializeApp } from 'firebase/app';
import {
  connectAuthEmulator,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut,
} from 'firebase/auth';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

let auth;
let authAdmin;

function validarConfig() {
  if (Object.values(config).some((value) => !value)) {
    throw new Error('Configure o Firebase para habilitar o login.');
  }
  if (
    import.meta.env.VITE_FIREBASE_USE_EMULATOR === 'true' &&
    !import.meta.env.DEV
  ) {
    throw new Error(
      'O emulador de autenticação está disponível apenas em desenvolvimento.',
    );
  }
}

function getFirebaseAuth() {
  if (auth) return auth;
  validarConfig();
  auth = getAuth(initializeApp(config));
  if (import.meta.env.VITE_FIREBASE_USE_EMULATOR === 'true') {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', {
      disableWarnings: true,
    });
  }
  return auth;
}

function getFirebaseAuthAdmin() {
  if (authAdmin) return authAdmin;
  validarConfig();
  authAdmin = getAuth(initializeApp(config, 'administracao'));
  if (import.meta.env.VITE_FIREBASE_USE_EMULATOR === 'true') {
    connectAuthEmulator(authAdmin, 'http://127.0.0.1:9099', {
      disableWarnings: true,
    });
  }
  return authAdmin;
}

export function acompanharLogin(onChange, onError) {
  try {
    return onAuthStateChanged(getFirebaseAuth(), onChange, onError);
  } catch (error) {
    onError(error);
    return () => {};
  }
}

export function entrarComGoogle() {
  return signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider());
}

export function sair() {
  return signOut(getFirebaseAuth());
}

export function acompanharAdmin(onChange, onError) {
  try {
    return onAuthStateChanged(getFirebaseAuthAdmin(), onChange, onError);
  } catch (error) {
    onError(error);
    return () => {};
  }
}

export function entrarAdmin(email, senha) {
  return signInWithEmailAndPassword(getFirebaseAuthAdmin(), email, senha);
}

export function sairAdmin() {
  return signOut(getFirebaseAuthAdmin());
}

export function enviarVerificacaoAdmin(usuario) {
  return sendEmailVerification(usuario);
}
