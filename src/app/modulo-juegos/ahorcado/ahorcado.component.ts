import { Component, OnInit } from '@angular/core';
import { Palabras } from '../../clases/palabras';
import { Router } from '@angular/router';
import { BtnVolverComponent } from "../btn-volver/btn-volver.component";
import { CommonModule } from '@angular/common';
import { addDoc, collection, Firestore } from '@angular/fire/firestore';

@Component({
    selector: 'app-ahorcado',
    standalone: true,
    templateUrl: './ahorcado.component.html',
    styleUrl: './ahorcado.component.css',
    imports: [BtnVolverComponent, CommonModule]
})
export class AhorcadoComponent implements OnInit {

  teclasBloqueadas = false;

  URL_IMAGENES_PRE = "/assets/imagenes/ahorcado/"
  URL_IMAGENES_EXT = ".jpg"  
  
   palabras!: Palabras;
   palabraoculta!: string; 
   Mensaje!:string;
  mascara='';
  abecedario:  Array<string> = [];
  vidas = 6;
  letrasUsadas = "";
  mensaje = "";
  vidaImagen = this.URL_IMAGENES_PRE+"ahorcado1"+this.URL_IMAGENES_EXT; //URL imagen cambiante durante los fallos en el juego
  letrasSeleccionadas: Set<string> = new Set();
  puntos: number = 0;
  public name ="Ahorcado"

  
  
  // Cuenta atras del juego. Si la cuenta llega a cero, el juego se acaba. 
  
  timeLeft: number = 90;
  interval:any;
  juegoOn = true;
  juegoOff = !this.juegoOn;
  selectedLetter:any;
  
    constructor(
      private route: Router,
      private firestore: Firestore
      ) {
        this.palabras = new Palabras();

       //Rellenamos en el constructor las letras que vamos a utilizar para el juego (minusculas de la a-z)
     for(let letter=0; letter<26; letter++) {
        this.abecedario[letter] = String.fromCharCode(97+letter)
      }     
     }     //Booleanos que controlan la aparicion o desaparicion de los botones de jugar y volver a intentar   
  
  
    //Definimos las variables del scope que van a interactuar con el DOM por medio del bindeado
  
  
  
  ngOnInit() {   
    this.getPalabras(); //inicializamos el metodo que realiza un servicio GET y se trae todas las palabras del diccionario
    }
  
  //Creamos el método dibujar juego que, una vez elegida la palabra a adivinar, va a enmascararla y mostrarla oculta en el DOM
  
  dibujarJuego(elegida: string) {
    this.palabraoculta = elegida.toUpperCase(); // Convertimos a mayúsculas para consistencia
    console.log("Palabra elegida:", this.palabraoculta); // Para debugging
    let temp = [];  
    for (let i = 0; i < elegida.length; i++) {   
      temp[i] = '-';
    }    
    this.mascara = temp.join(' '); // Agregamos espacios entre los guiones para mejor visualización
    console.log("Máscara inicial:", this.mascara); // Para debugging
  }     
  
  //Metodo o función principal que se encarga de ejecutar todas las acciones del juego, una vez que pulsamos el boton de "probar suerte" (en el HTML)
  
    game() {
      console.log("Game method called, selectedLetter:", this.selectedLetter); // Para debugging
      console.log("Estado actual - Mascara:", this.mascara, "Palabra:", this.palabraoculta);
      
      if (this.selectedLetter != null) {
        let selectedLetter = this.selectedLetter.toUpperCase();
        let temp = this.mascara.split(' ');  // Dividimos por espacios
        let letraEncontrada = false; // Variable para determinar si encontramos la letra

        console.log("Buscando letra:", selectedLetter, "en palabra:", this.palabraoculta);
        console.log("Máscara actual dividida:", temp);

        for (let i = 0; i < temp.length; i++) { // Recorremos la mascara
          if (this.palabraoculta.charAt(i) === selectedLetter) { // Si la palabra elegida existe en el bucle, se ejecuta la acción
            temp[i] = selectedLetter; // Sustituimos el guión por la letra
            letraEncontrada = true; // Indicamos que hemos encontrado la letra
          }
        } 
        
        // Actualizamos la máscara
        this.mascara = temp.join(' ');
        console.log("Nueva máscara:", this.mascara);
        
        // Siempre agregamos la letra a las letras usadas
        this.letrasEmpleadas(selectedLetter);
        
        if (!letraEncontrada) { // Si no encontramos la letra, perdemos vidas
          this.vidas--;
          this.lifes();
          this.MostarMensaje("La letra no está en la palabra", false);
          console.log("Letra incorrecta agregada. letrasUsadas ahora:", this.letrasUsadas);
        } else {
          this.MostarMensaje("Bien, adivinaste la letra", true);
          console.log("Letra correcta agregada. letrasUsadas ahora:", this.letrasUsadas);
        }
        
        // Verificamos si ganamos (sin espacios para comparar)
        let mascaraSinEspacios = this.mascara.replace(/ /g, '');
        if (mascaraSinEspacios === this.palabraoculta) { // Si la palabra de la mascara coincide con la palabra oculta, significa que hemos ganado
          this.calcularPuntos();
          this.MostarMensaje("Excelente, Adivinaste la Palabra Secreta", true);     
          this.gameOver(); // En tal caso, ejecutaríamos la función de fin de juego
        }   
      } 
    }    // Metodo que rellena el array de letras utilizadas durante el juego
  
    letrasEmpleadas(selectedLetter: any) {
      console.log("=== INICIO letrasEmpleadas ===");
      console.log("Letra recibida:", selectedLetter, "Tipo:", typeof selectedLetter);
      console.log("letrasUsadas ANTES:", `'${this.letrasUsadas}'`, "Longitud:", this.letrasUsadas.length);
      
      // Añadimos la letra al conjunto de letras seleccionadas (en minúsculas para comparación)
      this.letrasSeleccionadas.add(selectedLetter.toLowerCase());
      
      // Actualizamos la cadena de letras usadas para mostrar en pantalla
      if (this.letrasUsadas.trim() === "") {
        this.letrasUsadas = selectedLetter;
        console.log("Primera letra agregada");
      } else {
        this.letrasUsadas = this.letrasUsadas + " " + selectedLetter;
        console.log("Letra concatenada");
      }
      
      console.log("letrasUsadas DESPUÉS:", `'${this.letrasUsadas}'`, "Longitud:", this.letrasUsadas.length);
      console.log("Set de letras seleccionadas:", Array.from(this.letrasSeleccionadas));
      console.log("=== FIN letrasEmpleadas ===");
      
      // Forzar detección de cambios
      setTimeout(() => {
        console.log("Verificación después del timeout:", this.letrasUsadas);
      }, 100);
    }

    letraSeleccionada(letra: string) {
      return this.letrasSeleccionadas.has(letra.toLowerCase());
    }
  
  
    //Metodo que contiene un switch que nos permite cambiar la imagen que se muestra durante el juego y determinar si el jugador ha perdido, por medio del contador de vidas. 
  
    lifes() {
  switch(this.vidas) {
    case 6:
        this.vidaImagen = this.URL_IMAGENES_PRE+"ahorcado1"+this.URL_IMAGENES_EXT;    
      break;
      case 5:    
      this.vidaImagen = this.URL_IMAGENES_PRE+"ahorcado2"+this.URL_IMAGENES_EXT;    
      break;
      case 4: 
      this.vidaImagen = this.URL_IMAGENES_PRE+"ahorcado3"+this.URL_IMAGENES_EXT;    
      break;
      case 3: 
      this.vidaImagen = this.URL_IMAGENES_PRE+"ahorcado4"+this.URL_IMAGENES_EXT;    
      break;
      case 2: 
       this.vidaImagen = this.URL_IMAGENES_PRE+"ahorcado5"+this.URL_IMAGENES_EXT;    
      break;  
      case 1: 
       this.vidaImagen = this.URL_IMAGENES_PRE+"ahorcado6"+this.URL_IMAGENES_EXT;    
      break;    
      case 0: 
       this.vidaImagen = this.URL_IMAGENES_PRE+"ahorcado7"+this.URL_IMAGENES_EXT;    
      this.gameOver();
      break;   
  
      }
    }
  
    getPalabras() {
      var palabraElegida: string;
  
      //Numero aleatorio que usa la longitud de la consulta para elaborar una posicion en el array
      let words = this.palabras.palabrasParaJuego;
      let aleatorio = (Math.floor(Math.random() * (words.length - 0 + 1)) + 0);
  
      palabraElegida = words[aleatorio];
      this.dibujarJuego(palabraElegida); //Al iniciar, ejecutamos el metodo dibujar      
      console.log(palabraElegida);
    }
  
    cuentaAtras() {
      this.interval = setInterval(() => {
        if(this.timeLeft > 0) {
          this.timeLeft--;
        } else {
         this.vidas = 0;
         this.lifes();
        }
      },1000)
    }
  
  
  //Metodo que ejecutamos cuando el juego se termina, tanto si hemos perdido o ganado
  
    gameOver() {
       this.juegoOn = false;
       this.juegoOff = !this.juegoOn;
       
       if (this.vidas == 0) { // Evaluamos si hemos perdido por medio del marcador de vidas del jugador
         // Mostramos la palabra completa con espacios
         this.mascara = this.palabraoculta.split('').join(' ');
         this.mensaje = "¡No lograste adivinar la palabra!"; 
       } else {
         this.mensaje = "¡Felicitaciones, has ganado!"; 
         clearInterval(this.interval);
       }
    }
    
    reiniciar() {
      // Reiniciar todas las variables del juego
      this.vidas = 6;
      this.letrasUsadas = "";
      this.mensaje = "";
      this.letrasSeleccionadas.clear();
      this.juegoOn = true;
      this.juegoOff = false;
      this.puntos = 0;
      this.timeLeft = 90;
      this.vidaImagen = this.URL_IMAGENES_PRE + "ahorcado1" + this.URL_IMAGENES_EXT;
      this.Mensaje = "";
      this.teclasBloqueadas = false;
      
      // Limpiar el intervalo si existe
      if (this.interval) {
        clearInterval(this.interval);
      }
      
      // Obtener una nueva palabra
      this.getPalabras();
    }
  
    letraElegida(obj: any) {
      // Verificar si el juego está activo y la letra no ha sido seleccionada
      if (!this.juegoOn || this.teclasBloqueadas || this.letraSeleccionada(obj)) {
        return;
      }
      
      console.log("Letra elegida:", obj); // Para debugging
      this.selectedLetter = obj.toUpperCase(); // Convertimos a mayúscula
      this.game();
    }
  
    //Metodo que nos permite regresar atras
  
    calcularPuntos() {
      switch(this.vidas) {
        case 6:
          this.puntos = 100;
          break;
        case 5:
          this.puntos = 80;
          break;
        case 4:
          this.puntos = 60;
          break;
        case 3:
          this.puntos = 40;
          break;
        case 2:
          this.puntos = 20;
          break;
        case 1:
          this.puntos = 10;
          break;
        default:
          this.puntos = 0;
          break;
      }
      this.guardarResultado();
    }

    async guardarResultado() {
      try {
        const usuario = sessionStorage.getItem('user');
        const fecha = new Date();
        
        const resultado = {
          usuario: usuario,
          fecha: fecha,
          puntos: this.puntos,
          juego: 'Ahorcado'
        };

        const col = collection(this.firestore, 'listaResultado');
        await addDoc(col, resultado);
        console.log('Resultado guardado correctamente');
      } catch (error) {
        console.error('Error al guardar resultado:', error);
      }
    }

    MostarMensaje(mensaje:string,gano:boolean) {
      this.Mensaje = mensaje;
      var x = document.getElementById("snackbar");
      if(gano)
        x!.className = "show Ganador";
      else
        x!.className = "show Perdedor";
      this.teclasBloqueadas = true;
      setTimeout(() => {
        x!.className = x!.className.replace("show", "");
        this.teclasBloqueadas = false;
      }, 3000);
    }
  

}
