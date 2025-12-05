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
        const data = doc.data();
        this.resultados.push({
          id: doc.id,
          ...data
        });
      });
      
    } catch (error) {
      console.error('❌ Error al cargar los resultados:', error);
      this.resultados = [];
    }
  }

  formatearFecha(fecha: any): string {
    try {
      if (!fecha) return 'Sin fecha';
      
      // Si es un Timestamp de Firebase
      if (fecha.toDate && typeof fecha.toDate === 'function') {
        return fecha.toDate().toLocaleDateString('es-ES');
      }
      
      // Si es un objeto Date
      if (fecha instanceof Date) {
        return fecha.toLocaleDateString('es-ES');
      }
      
      // Si es un string
      if (typeof fecha === 'string') {
        return new Date(fecha).toLocaleDateString('es-ES');
      }
      
      // Por defecto
      return 'Fecha inválida';
    } catch (error) {
      console.error('Error al formatear fecha:', error);
      return 'Error de fecha';
    }
  }
}
