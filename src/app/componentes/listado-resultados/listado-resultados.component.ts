import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Firestore, collection, query, orderBy, limit, getDocs } from '@angular/fire/firestore';
import { inject } from '@angular/core';

@Component({
  selector: 'app-listado-resultados',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './listado-resultados.component.html',
  styleUrl: './listado-resultados.component.css'
})
export class ListadoResultadosComponent implements OnInit {
  private firestore = inject(Firestore);
  resultados: any[] = [];

  ngOnInit() {
    this.cargarResultados();
  }

  async cargarResultados() {
    try {
      const resultadosCollection = collection(this.firestore, 'listaResultado');
      

      const q = query(
        resultadosCollection, 
        orderBy('fecha', 'desc'),
        limit(50)
      );
      
      const querySnapshot = await getDocs(q);
      
      this.resultados = [];
      querySnapshot.forEach((doc) => {
        this.resultados.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
    } catch (error) {
      console.error('Error al cargar los resultados:', error);
      this.resultados = [];
    }
  }
}
