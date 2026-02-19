
import { Component, ChangeDetectionStrategy, output, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ContactLog } from '../../core/models/crm.models';

@Component({
  selector: 'app-add-contact-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-contact-modal.component.html',
  styleUrls: ['./add-contact-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddContactModalComponent {
  fb = inject(FormBuilder);
  close = output<void>();
  contactAdded = output<Partial<ContactLog>>();

  contactForm: FormGroup = this.fb.group({
    type: ['Call', Validators.required],
    summary: ['', Validators.required],
  });
  
  onSubmit(): void {
    if (this.contactForm.valid) {
      this.contactAdded.emit(this.contactForm.value);
    }
  }

  closeModal(): void {
    this.close.emit();
  }
}
