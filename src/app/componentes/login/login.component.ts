import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import {addDoc, collection, getDoc, getDocs, updateDoc, Firestore } from '@angular/fire/firestore';
import { AuthService } from '../../servicios/auth.service';
import { interval, timeInterval, Subscription } from 'rxjs';
import { FormsModule, NgModel } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit, OnDestroy {


  
  tipoUser!:string;
  user= { email : '', password : ''};
  Mensaje!:string;
  semuestra!:boolean;
  progreso!: number;
  progresoMensaje="esperando..."; 
  logeando=true;
  logueado!:boolean;
  ProgresoDeAncho!:string;
  hayError=false;
 

  clase="progress-bar progress-bar-info progress-bar-striped ";
  subscription: Subscription | null = null;

  constructor(
    private router: Router,
    public authService : AuthService,
    private firestore: Firestore) {
      
      this.progreso=0;
      this.ProgresoDeAncho="0%";
      const session = sessionStorage.getItem('user');
    

          if(session==null)
          {
          this.logueado=false;
          }
          else{
          this.logueado=true;  
          }
  }

  ngOnInit() {
    sessionStorage.clear();
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  async entrar()
  {
    if (!this.user.email || !this.user.password) {
      this.MostrarMensaje("Por favor complete todos los campos", true);
      this.hayError = true;
      return;
    }

    this.hayError = false;
    this.MoverBarraDeProgreso();
    
    try {
      const user = await this.authService.login(this.user.email, this.user.password);
      
      if (user) {
        await new Promise(resolve => setTimeout(resolve, 2500));
        sessionStorage.setItem("user", this.user.email);
        sessionStorage.setItem("muestra", "true");
        
        // Determinar tipo de usuario y almacenarlo
        if (this.user.email === "admin@admin.com") {
          sessionStorage.setItem("userType", "admin");
        } else {
          sessionStorage.setItem("userType", "user");
        }
        
        this.router.navigateByUrl('/juegos', { replaceUrl: true });
        this.guardarLogLogin();
      } else {
        this.resetearEstadoError();
        this.MostrarMensaje("Usuario o Clave incorrectos", true);
        this.hayError = true;
      }
    } catch (error: any) {
      console.error('Error en login:', error);
      this.resetearEstadoError();
      
      let errorMessage = "Email o contraseña incorrectos";
      
      // Mostrar mensaje más específico según el tipo de error
      if (error?.code) {
        switch(error.code) {
          case 'auth/invalid-credential':
            errorMessage = "Email o contraseña incorrectos";
            break;
          case 'auth/user-not-found':
            errorMessage = "Usuario no encontrado";
            break;
          case 'auth/wrong-password':
            errorMessage = "Contraseña incorrecta";
            break;
          case 'auth/too-many-requests':
            errorMessage = "Demasiados intentos. Intente más tarde";
            break;
          default:
            errorMessage = "Error de conexión. Intente nuevamente";
        }
      }
      
      this.MostrarMensaje(errorMessage, true);
      this.hayError = true;
    }
  }

  resetearEstadoError() {
    // Parar la barra de progreso
    if (this.subscription) {
      this.subscription.unsubscribe();
      this.subscription = null;
    }
    
    // Resetear todos los valores de progreso
    this.progreso = 0;
    this.ProgresoDeAncho = "0%";
    this.progresoMensaje = "esperando...";
    this.clase = "progress-bar progress-bar-info progress-bar-striped";
    
    // Volver a mostrar el formulario
    this.logeando = true;
    
    // Limpiar campos
    this.borrar();
  }

  guardarLogLogin()
  {
    const col= collection(this.firestore, 'logueos');
    addDoc(col, {email: this.user.email, fecha: Date.now()})
  }

  MoverBarraDeProgreso() {

    this.progreso=0;
    this.ProgresoDeAncho="0%";
    
    this.logeando=false;
    this.clase="progress-bar progress-bar-danger progress-bar-striped active";
    this.progresoMensaje="Iniciando comprobacion"; 
    let timer = interval(30);
    this.subscription = timer.subscribe(t => {
      this.progreso=this.progreso+1;
      this.ProgresoDeAncho=this.progreso+15+"%";
      switch (this.progreso) {
        case 15:
        this.clase="progress-bar progress-bar-warning progress-bar-striped active";
        this.progresoMensaje="Verificando Usuario..."; 
          break;
        case 30:
          this.clase="progress-bar progress-bar-Info progress-bar-striped active";
          this.progresoMensaje="Verificando contraseña.."; 
          break;
          case 60:
          this.clase="progress-bar progress-bar-success progress-bar-striped active";
          this.progresoMensaje="Recompilando Info del dispositivo..";
          break;
          case 75:
          this.clase="progress-bar progress-bar-success progress-bar-striped active";
          this.progresoMensaje="Desencriptacion de clave ..";
          break;
          case 85:
          this.clase="progress-bar progress-bar-success progress-bar-striped active";
          this.progresoMensaje="Clave ok, ingresando..";
          break;
          
        case 100:
          console.log("final");
          if (this.subscription) {
            this.subscription.unsubscribe();
          }
          break;
      }     
    });
    //this.logeando=true;
  }

  borrar() {
    this.user.email = '';
    this.user.password = '';
  }

  admin() {
    this.user.email = "admin@admin.com";
    this.user.password = "123456";
  }

  usuario() {
    this.user.email = "usuario@usuario.com";
    this.user.password = "123456";
  }

  MostrarMensaje(mensaje: string, esError: boolean = false) {
    this.Mensaje = mensaje;
    
    // Si no es un error, auto-ocultar después de 3.5 segundos
    if (!esError && !this.hayError) {
      var modelo = this;
      setTimeout(function(){ 
        modelo.Mensaje = "";
      }, 3500);
    }
    // Si es un error, mantener el mensaje visible hasta que el usuario actúe
  }

}
