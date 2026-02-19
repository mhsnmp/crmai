import { Component, ChangeDetectionStrategy, output, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Trip } from '../../models/crm.models';

@Component({
  selector: 'app-add-trip-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-trip-modal.component.html',
  styleUrls: ['./add-trip-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddTripModalComponent {
  fb = inject(FormBuilder);
  close = output<void>();
  // FIX: Updated the output event type to be more specific to the form's output.
  tripAdded = output<Pick<Trip, 'tripName' | 'destination' | 'startDate' | 'endDate'>>();

  tripForm: FormGroup = this.fb.group({
    tripName: ['', Validators.required],
    destination: ['', Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
  });
  
  onSubmit(): void {
    if (this.tripForm.valid) {
      // FIX: Implemented the submit handler to emit the form value.
      this.tripAdded.emit(this.tripForm.value);
    }
  }

  closeModal(): void {
    this.close.emit();
  }
}
