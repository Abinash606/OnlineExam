import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [FormsModule,MatSnackBarModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  router = inject(Router);
  snack = inject(MatSnackBar);

  username = '';
  password = '';

    login() {
    if (this.username === 'admin' && this.password === 'admin') {
      this.snack.open('Login Successful!', 'OK', {
        duration: 2000,
        panelClass: 'success-snackbar'
      });
      this.router.navigate(['/home']);
    } else {
      this.snack.open('Invalid username or password', 'Close', {
        duration: 3000,
        panelClass: 'error-snackbar'
      });
    }
  }
}
