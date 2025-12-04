import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { addDoc, collection, Firestore } from '@angular/fire/firestore';

@Component({
  selector: 'app-encuesta',
  standalone: true,
  imports: [RouterModule, CommonModule, ReactiveFormsModule],
  templateUrl: './encuesta.component.html',
  styleUrl: './encuesta.component.css'
})
export class EncuestaComponent implements OnInit {
  formularioEncuesta: FormGroup;
  enviando = false;
   Mensaje!:string;

  constructor(
    private formBuilder: FormBuilder,
    private firestore: Firestore,
    private router: Router
  ) {
    this.formularioEncuesta = this.formBuilder.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      edad: ['', [Validators.required, Validators.min(18), Validators.max(99)]],
      telefono: ['', [Validators.required, Validators.pattern('^[0-9]{1,10}$')]],
      juegoFavorito: ['', Validators.required],
      generoEstrategia: [false],
      generoLogica: [false],
      generoAventura: [false],
      generoDeportes: [false],
      generoOtro: [false],
      frecuencia: ['', Validators.required],
      satisfaccion: [5],
      comentarios: [''],
    });
  }

  ngOnInit(): void {
    const usuario = sessionStorage.getItem('user');
    if (usuario) {
      
    }
  }

  seleccionarJuego(juego: string): void {
    this.formularioEncuesta.patchValue({
      juegoFavorito: juego
    });
  }
  
  toggleGenero(genero: string): void {
    const valor = this.formularioEncuesta.get(genero)?.value;
    this.formularioEncuesta.patchValue({
      [genero]: !valor
    });
  }

  async enviarEncuesta(): Promise<void> {
    if (this.formularioEncuesta.invalid) {
      Object.keys(this.formularioEncuesta.controls).forEach(key => {
        const control = this.formularioEncuesta.get(key);
        control?.markAsTouched();
      });
      return;
    }

    this.enviando = true;

    try {
      const generos = [];
      if (this.formularioEncuesta.get('generoEstrategia')?.value) generos.push('Estrategia');
      if (this.formularioEncuesta.get('generoLogica')?.value) generos.push('Lógica');
      if (this.formularioEncuesta.get('generoAventura')?.value) generos.push('Aventura Narrativa');
      if (this.formularioEncuesta.get('generoDeportes')?.value) generos.push('Deportes');
      if (this.formularioEncuesta.get('generoOtro')?.value) generos.push('Otro');


      const encuestaData = {
        nombre: this.formularioEncuesta.get('nombre')?.value,
        edad: this.formularioEncuesta.get('edad')?.value,
        telefono: this.formularioEncuesta.get('telefono')?.value,
        juegoFavorito: this.formularioEncuesta.get('juegoFavorito')?.value,
        generosPreferidos: generos,
        frecuencia: this.formularioEncuesta.get('frecuencia')?.value,
        satisfaccion: this.formularioEncuesta.get('satisfaccion')?.value,
        comentarios: this.formularioEncuesta.get('comentarios')?.value,
        fechaCreacion: new Date(),
        usuario: sessionStorage.getItem('user') || 'anónimo'
      };

      const encuestasRef = collection(this.firestore, 'encuestas');
      await addDoc(encuestasRef, encuestaData);


      this.MostarMensaje('¡Gracias por completar la encuesta!', true);
      setTimeout(() => {
        this.router.navigate(['/juegos']);
      }, 3000);
      
    } catch (error) {
      console.error('Error al guardar la encuesta:', error);
      this.MostarMensaje('Ocurrió un error al enviar la encuesta. Por favor, inténtalo de nuevo.', false);
    } finally {
      this.enviando = false;
    }
  }

   MostarMensaje(mensaje:string,gano:boolean) {
      this.Mensaje = `${mensaje}`;
     var x = document.getElementById("snackbar");
     if(gano)
         x!.className = "show Ganador";
     var modelo = this;
     setTimeout(function(){ 
       x!.className = x!.className.replace("show", "");
      }, 3000);
  
  
    }
}
