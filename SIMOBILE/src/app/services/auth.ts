import { Injectable } from '@angular/core';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from './firebase';

const emailDomain = '@simobile.example.com';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly auth = auth;

  async login(username: string, password: string): Promise<void> {
    const cleanUsername = username.trim().toLowerCase();
    if (!/^[a-z0-9._-]+$/.test(cleanUsername)) {
      throw new Error('Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda minus.');
    }
    await signInWithEmailAndPassword(auth, cleanUsername + emailDomain, password);
  }

  logout(): Promise<void> {
    return signOut(auth);
  }

  get username(): string {
    return auth.currentUser?.email?.split('@')[0] ?? '';
  }
}
