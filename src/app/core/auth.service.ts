import { Injectable, signal } from '@angular/core';
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  type User
} from 'firebase/auth';
import { firebaseAuth } from './firebase';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly currentUser = signal<User | null>(null);
  readonly authReady = signal(false);

  private readonly readyPromise: Promise<void>;
  private resolveReady!: () => void;

  constructor() {
    this.readyPromise = new Promise<void>((resolve) => {
      this.resolveReady = resolve;
    });

    setPersistence(firebaseAuth, browserLocalPersistence).catch((error: unknown) => {
      console.error('Unable to persist the Firebase session.', error);
    });

    onAuthStateChanged(firebaseAuth, (user) => {
      this.currentUser.set(user);

      if (!this.authReady()) {
        this.authReady.set(true);
        this.resolveReady();
      }
    });
  }

  async waitUntilReady(): Promise<void> {
    if (this.authReady()) {
      return;
    }

    await this.readyPromise;
  }

  async signIn(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(firebaseAuth, email, password);
  }

  async signUp(email: string, password: string): Promise<void> {
    await createUserWithEmailAndPassword(firebaseAuth, email, password);
  }

  async signOut(): Promise<void> {
    await signOut(firebaseAuth);
  }

  async getIdToken(): Promise<string> {
    const user = firebaseAuth.currentUser;

    if (!user) {
      throw new Error('No authenticated user is available.');
    }

    return user.getIdToken();
  }
}
