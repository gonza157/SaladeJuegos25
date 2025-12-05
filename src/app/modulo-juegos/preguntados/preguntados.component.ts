import { Component } from '@angular/core';
import { HpImageService } from '../../servicios/hp-image.service';
import { FormsModule, NgModel } from '@angular/forms';
import { BtnVolverComponent } from "../btn-volver/btn-volver.component";
import { CommonModule } from '@angular/common';
import { addDoc, collection, Firestore } from '@angular/fire/firestore';

@Component({
    selector: 'app-preguntados',
    standalone: true,
    templateUrl: './preguntados.component.html',
    styleUrl: './preguntados.component.css',
    imports: [FormsModule, BtnVolverComponent, CommonModule, ]
})

export class PreguntadosComponent {
  personaje: any = [];
  arrayPersonajes: any = [];
  nombres: any = [];
  opciones: any = [];
  cargo: boolean = false;
  eleccion!: string;
  cuenta = 0;
  puntos = 0;
  Mensaje!: string;
  vidas = 5;
  termino = false;
  showSpinner = false;
  teclasBloqueadas: boolean = false;
  mostrarFin: boolean = false;
  intentos: number = 0;
  public name ="Preguntados"


  constructor(private hpService: HpImageService, private firestore: Firestore) {}

  async traerPersonajes()
  {
    for(let i= 0; i<10; i++){
      this.hpService.getPersonajes().subscribe((personaje:any) =>{
        this.arrayPersonajes.push(personaje[i]);
        
      });
    }
    
    

  }
  
  cargarSpinner()
  {
    this.showSpinner = true;
    
    setTimeout(() => {
      this.showSpinner = false;
    }, 4000)
  }

  ngOnInit() { 
    this.cargarSpinner();
    this.traerPersonajes();
     }

   cargarPersonaje()
   {
    
    this.termino=false;
    this.cuenta=0;
    this.puntos=0;
    this.vidas=5;
    this.intentos=0;
    this.eleccion="";
    this.opciones = [];
    this.reiniciarNombres();
    let num= Math.floor(Math.random() * 10)
    this.personaje = this.arrayPersonajes[num];
    this.generarOpciones();
    this.cargo = true;
    
   }
   

   cargarPersonaje2()
   {
    this.eleccion = "";
    this.opciones = [];
    this.reiniciarNombres();
    
    if (this.personaje && this.personaje.name) {
      this.arrayPersonajes = this.arrayPersonajes.filter((p: any) => p.name !== this.personaje.name);
    }
    
    if (this.arrayPersonajes.length === 0) {
      console.log("Se han agotado todos los personajes, recargando nuevos...");
      this.traerPersonajes();
      return;
    }
    
    let num = Math.floor(Math.random() * this.arrayPersonajes.length);
    this.personaje = this.arrayPersonajes[num];
    
    console.log(`Personaje seleccionado: ${this.personaje.name}`);
    this.generarOpciones();
    this.cargo = true;
   }

   
   generarOpciones() {
      this.nombres.sort(() => Math.random() - 0.5);
      
      const opcionesSet = new Set<string>();
      
      opcionesSet.add(this.personaje.name);
      
      let i = 0;
      while (opcionesSet.size < 4 && i < this.nombres.length) {
        if (this.nombres[i] !== this.personaje.name) {
          opcionesSet.add(this.nombres[i]);
        }
        i++;
      }
      
      if (opcionesSet.size < 4) {
        const nombresExtras = ["Albus Dumbledore", "Luna Lovegood", "Ginny Weasley", 
                            "Sirius Black", "Remus Lupin", "Lord Voldemort"];
        
        for (const nombre of nombresExtras) {
          if (opcionesSet.size >= 4) break;
          if (nombre !== this.personaje.name) {
            opcionesSet.add(nombre);
          }
        }
      }
      
      this.opciones = Array.from(opcionesSet);
      console.log("Opciones generadas:", this.opciones);
      
      const opcionesUnicas = new Set(this.opciones).size;
      console.log(`Opciones únicas: ${opcionesUnicas} de ${this.opciones.length}`);
      
      this.opciones.sort(() => Math.random() - 0.5);
   }

   reiniciarNombres()
   {
    this.nombres = [
      "Harry Potter", 
      "Hermione Granger",
      "Ron Weasley",
      "Draco Malfoy",
      "Minerva McGonagall",
      "Cedric Diggory",
      "Cho Chang",
      "Severus Snape",
      "Rubeus Hagrid",
      "Neville Longbottom",
      "Albus Dumbledore",
      "Luna Lovegood",
      "Ginny Weasley",
      "Sirius Black",
      "Remus Lupin",
      "Lord Voldemort",
      "Bellatrix Lestrange",
      "Dobby",
      "Dolores Umbridge",
      "Fred Weasley"
    ];
    
    this.nombres.sort(() => Math.random() - 0.5);
   }
   


  verificar() {
    if (this.vidas > 0) {
      this.intentos++;
      if (this.personaje.name == this.eleccion) {
        this.cuenta = this.cuenta + 1;
        this.puntos += 10;
        this.MostarMensaje("Muy bien, adivinaste el personaje", true);
      } else {
        this.MostarMensaje("Ups, no adivinaste el personaje", false);
      }
      this.cargarPersonaje2();
      this.vidas = this.vidas - 1;
      if (this.vidas === 0) {
        this.mostrarFin = true;
        this.guardarResultado();
      }
    }
  }


  reiniciar() {
    this.cuenta = 0;
    this.puntos = 0;
    this.vidas = 5;
    this.intentos = 0;
    this.mostrarFin = false;
    this.termino = false;
    this.cargo = false;
    this.eleccion = "";
    this.opciones = [];
    this.cargarPersonaje();
  }

  reiniciar2()
    {
      this.mostrarFin = false;
      this.cargo = false;
      this.termino = false;
      this.cuenta = 0;
      this.puntos = 0;
      this.vidas = 5;
      this.intentos = 0;
      this.eleccion = "";
      this.opciones = [];
      this.reiniciarNombres();
      this.traerPersonajes();
    }

  async guardarResultado() {
    try {
      const usuario = sessionStorage.getItem('user') ;
      const fecha = new Date();
      
      const resultado = {
        usuario: usuario,
        fecha: fecha,
        puntos: this.puntos,
        juego: 'Preguntados'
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
    this.teclasBloqueadas = true;
   var x = document.getElementById("snackbar");
   if(gano)
       x!.className = "show Ganador";
    else
      x!.className = "show Perdedor"
   var modelo = this;
   setTimeout(function(){ 
     x!.className = x!.className.replace("show", "");
     modelo.teclasBloqueadas = false;
    }, 3000);


  }

}
