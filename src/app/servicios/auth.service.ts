import { Injectable } from '@angular/core';
import {Auth,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut} from '@angular/fire/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private auth:Auth) { }

  user: any = "";
  lastError: string = ""; // Nueva propiedad para guardar el último error
  
  async login(email:any, password: any ) {
		try {
			const user = await signInWithEmailAndPassword(this.auth, email, password);
      this.user = user;
			return user;
		} catch (e: any) {
      console.error('Error en login:', e);
      // Manejo específico de errores de Firebase
      if (e.code === 'auth/user-not-found') {
        console.error('Usuario no encontrado');
      } else if (e.code === 'auth/wrong-password') {
        console.error('Contraseña incorrecta');
      } else if (e.code === 'auth/invalid-email') {
        console.error('Email inválido');
      }
			return null;
		}
	}

	async logout() {
		return signOut(this.auth);
	}

  async register(email: any, password: any)
  {
    try{
      const user = await createUserWithEmailAndPassword(this.auth, email, password);
      this.user = user;
      return user;
    }
    catch(e: any)
    {
      console.error('Error en registro:', e);
      
      // Guardar el tipo de error para que el componente pueda accederlo
      this.lastError = e.code;
      
      if (e.code === 'auth/email-already-in-use') {
        console.error('El email ya está en uso');
        throw new Error('EMAIL_EXISTS');
      } else if (e.code === 'auth/weak-password') {
        console.error('La contraseña es muy débil');
        throw new Error('WEAK_PASSWORD');
      } else if (e.code === 'auth/invalid-email') {
        console.error('Email inválido');
        throw new Error('INVALID_EMAIL');
      } else {
        throw new Error('UNKNOWN_ERROR');
      }
    }
  }

  isAuth()
  {
    return this.user;
  }
}
