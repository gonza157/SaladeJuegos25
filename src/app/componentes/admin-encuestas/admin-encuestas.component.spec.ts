import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminEncuestasComponent } from './admin-encuestas.component';
import { Firestore } from '@angular/fire/firestore';

describe('AdminEncuestasComponent', () => {
  let component: AdminEncuestasComponent;
  let fixture: ComponentFixture<AdminEncuestasComponent>;

  beforeEach(async () => {
    const firestoreMock = jasmine.createSpyObj('Firestore', ['collection', 'getDocs']);

    await TestBed.configureTestingModule({
      imports: [AdminEncuestasComponent],
      providers: [
        { provide: Firestore, useValue: firestoreMock }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminEncuestasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load encuestas on init', () => {
    spyOn(component, 'loadEncuestas');
    component.ngOnInit();
    expect(component.loadEncuestas).toHaveBeenCalled();
  });

  it('should have empty encuestas initially', () => {
    expect(component.encuestas.length).toBe(0);
  });
});