
import { Injectable, signal } from '@angular/core';

export interface User {
  name: string;
  title: string;
  avatar: string;
  role: 'Manager' | 'Employee';
  phone?: string;
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private users: User[] = [
    { name: 'آرش قاسمی', title: 'مدیر عملیات', avatar: 'https://i.pravatar.cc/100?u=arash', role: 'Manager', phone: '09120001122' },
    { name: 'نگار زمانی', title: 'کارشناس فروش', avatar: 'https://i.pravatar.cc/100?u=negar', role: 'Employee', phone: '09120003344' },
    { name: 'شیما محمدی', title: 'مدیر مالی', avatar: 'https://i.pravatar.cc/100?u=shima', role: 'Employee', phone: '09120005566' },
  ];
  
  private currentUserIndex = signal(0);
  
  currentUser = signal<User>(this.users[this.currentUserIndex()]);
  allUsers = signal<User[]>(this.users);

  cycleUser(): void {
    const nextIndex = (this.currentUserIndex() + 1) % this.users.length;
    this.currentUserIndex.set(nextIndex);
    this.currentUser.set(this.users[nextIndex]);
  }

  updateUserProfile(updatedUser: User): void {
    const userIndex = this.users.findIndex(u => u.name === updatedUser.name);
    if (userIndex !== -1) {
        this.users[userIndex] = { ...this.users[userIndex], ...updatedUser };

        // If the updated user is the current user, update the signal
        if (this.currentUser().name === updatedUser.name) {
            this.currentUser.set(this.users[userIndex]);
        }
        
        // Update the allUsers signal to ensure other parts of the app get the update
        this.allUsers.set([...this.users]);
    }
  }
}