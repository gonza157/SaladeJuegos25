import { Routes } from '@angular/router';
import { LoginComponent } from './componentes/login/login.component';
import { HomeComponent } from './componentes/home/home.component';
import { QuienSoyComponent } from './componentes/quien-soy/quien-soy.component';
import { RegistroComponent } from './componentes/registro/registro.component';
import { ChatComponent } from './componentes/chat/chat.component';
import { ErrorComponent } from './componentes/error/error.component';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';
import { AuthService } from './servicios/auth.service';
import { ListadoResultadosComponent } from './componentes/listado-resultados/listado-resultados.component';
import { EncuestaComponent } from './componentes/encuesta/encuesta.component';
import { AdminEncuestasComponent } from './componentes/admin-encuestas/admin-encuestas.component';


export const routes: Routes = [
    { path: '', redirectTo: '/login', pathMatch: "full" },
    {path: 'login', component: LoginComponent},
    {path: 'home', component: HomeComponent, canActivate:[authGuard]},
    {path: 'quienSoy', component: QuienSoyComponent},
    {path: 'registro', component: RegistroComponent},
    {path: 'listado', component: ListadoResultadosComponent, canActivate:[authGuard]},
    {path: 'encuesta', component: EncuestaComponent, canActivate:[authGuard]},
    {path: 'admin/encuestas', component: AdminEncuestasComponent, canActivate:[authGuard, adminGuard]},
    {path: 'chat', component: ChatComponent,canActivate:[authGuard]},
    {path: 'juegos',  loadChildren: () => import('./modulo-juegos/modulo-juegos.module')
.then(m => m.ModuloJuegosModule), canActivate:[authGuard]},

{path: '**' , component: ErrorComponent},

{path: 'error' , component: ErrorComponent}];