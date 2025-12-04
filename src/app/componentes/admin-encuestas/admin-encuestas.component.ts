import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Firestore, collectionData, collection, query, orderBy } from '@angular/fire/firestore';
import { inject } from '@angular/core';

@Component({
  selector: 'app-admin-encuestas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-encuestas.component.html',
  styleUrl: './admin-encuestas.component.css'
})
export class AdminEncuestasComponent implements OnInit {
  private firestore = inject(Firestore);
  encuestas: any[] = [];

  ngOnInit(): void {
    this.cargarEncuestas();
  }

  cargarEncuestas() {
    const colRef = collection(this.firestore, 'encuestas');
    const q = query(colRef, orderBy('fechaCreacion', 'desc'));
    const obs = collectionData(q, { idField: 'id' });
    obs.subscribe((docs: any[]) => {
      this.encuestas = docs.map(d => ({ ...d }));
    });
  }
}
