
import { Component, ChangeDetectionStrategy, output, inject, input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TourComponent } from '../../core/models/crm.models';

@Component({
  selector: 'app-add-tour-component-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-tour-component-modal.component.html',
  styleUrls: ['./add-tour-component-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddTourComponentModalComponent implements OnInit {
  fb = inject(FormBuilder);
  
  close = output<void>();
  componentAdded = output<Omit<TourComponent, 'id'>>();
  componentType = input.required<TourComponent['type']>();

  componentForm!: FormGroup;

  modalTitle = 'افزودن آیتم جدید';

  ngOnInit(): void {
    this.componentForm = this.fb.group({
      type: [this.componentType(), Validators.required],
      name: ['', Validators.required],
      description: [''],
      supplier: ['', Validators.required],
      cost: [0, [Validators.required, Validators.min(0)]],
      currency: ['USD', Validators.required],
    });

    switch (this.componentType()) {
      case 'Flight':
        this.modalTitle = 'افزودن پرواز جدید';
        break;
      case 'Hotel':
        this.modalTitle = 'افزودن هتل جدید';
        break;
      case 'Service':
        this.modalTitle = 'افزودن خدمت جدید';
        break;
    }
  }
  
  onSubmit(): void {
    if (this.componentForm.valid) {
      this.componentAdded.emit(this.componentForm.value);
    }
  }

  closeModal(): void {
    this.close.emit();
  }
}
