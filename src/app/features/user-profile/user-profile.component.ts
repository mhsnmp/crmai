
import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService, User } from '../../core/services/user.service';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserProfileComponent implements OnInit {
  userService = inject(UserService);
  fb = inject(FormBuilder);
  
  currentUser = this.userService.currentUser;
  profileForm!: FormGroup;
  avatarPreview = signal<string | null>(null);
  saveStatus = signal<'idle' | 'saving' | 'saved'>('idle');

  ngOnInit(): void {
    const user = this.currentUser();
    this.profileForm = this.fb.group({
      name: [{ value: user.name, disabled: true }],
      title: [user.title, Validators.required],
      phone: [user.phone || '', Validators.required],
    });
  }

  triggerFileUpload(fileInput: HTMLInputElement): void {
    fileInput.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        this.avatarPreview.set(e.target?.result as string);
        this.saveStatus.set('idle');
      };
      reader.readAsDataURL(file);
    }
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.saveStatus.set('saving');

    const updatedUser: User = {
      ...this.currentUser(),
      ...this.profileForm.getRawValue(),
      avatar: this.avatarPreview() || this.currentUser().avatar,
    };
    
    this.userService.updateUserProfile(updatedUser);

    setTimeout(() => {
      this.saveStatus.set('saved');
      setTimeout(() => this.saveStatus.set('idle'), 2000);
    }, 500);
  }
}
