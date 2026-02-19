import { Component, ChangeDetectionStrategy, output, inject, input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Trip } from '../../core/models/crm.models';

@Component({
  selector: 'app-add-trip-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-trip-modal.component.html',
  styleUrls: ['./add-trip-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddTripModalComponent implements OnInit {
  fb = inject(FormBuilder);
  close = output<void>();
  tripAdded = output<Pick<Trip, 'tripName' | 'destination' | 'startDate' | 'endDate'>>();
  tripUpdated = output<Trip>();

  tripToEdit = input<Trip | null>(null);

  tripForm: FormGroup = this.fb.group({
    tripName: ['', Validators.required],
    destination: ['', Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
  });

  ngOnInit(): void {
    const editData = this.tripToEdit();
    if (editData) {
      this.tripForm.patchValue({
        tripName: editData.tripName,
        destination: editData.destination,
        startDate: editData.startDate,
        endDate: editData.endDate,
      });
    }
  }
  
  onSubmit(): void {
    if (this.tripForm.valid) {
      const editData = this.tripToEdit();
      if (editData) {
        this.tripUpdated.emit({ ...editData, ...this.tripForm.value });
      } else {
        this.tripAdded.emit(this.tripForm.value);
      }
    }
  }

  closeModal(): void {
    this.close.emit();
  }
}
