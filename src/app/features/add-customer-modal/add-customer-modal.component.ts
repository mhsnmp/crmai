
import { Component, ChangeDetectionStrategy, output, inject, input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Customer } from '../../core/models/crm.models';
import { SettingsService } from '../../core/services/settings.service';

@Component({
  selector: 'app-add-customer-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-customer-modal.component.html',
  styleUrls: ['./add-customer-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddCustomerModalComponent implements OnInit {
  fb = inject(FormBuilder);
  settingsService = inject(SettingsService);

  close = output<void>();
  customerAdded = output<Partial<Customer>>();
  customerUpdated = output<Customer>();
  initialName = input<string | null>(null);
  customerToEdit = input<Customer | null>(null);

  customerForm!: FormGroup;
  
  ngOnInit(): void {
    const fieldSettings = this.settingsService.customerFormFieldSettings();
    
    const nationalIdValidators = fieldSettings.find(s => s.fieldId === 'nationalId' && s.isRequired) ? [Validators.required] : [];
    const birthDateValidators = fieldSettings.find(s => s.fieldId === 'birthDate' && s.isRequired) ? [Validators.required] : [];
    const sourceValidators = fieldSettings.find(s => s.fieldId === 'source' && s.isRequired) ? [Validators.required] : [];

    this.customerForm = this.fb.group({
      name: ['', Validators.required],
      phone: ['', Validators.required],
      nationalId: ['', nationalIdValidators],
      birthDate: ['', birthDateValidators],
      source: ['', sourceValidators],
    });

    if (this.initialName()) {
      this.customerForm.patchValue({ name: this.initialName() });
    }

    const editData = this.customerToEdit();
    if (editData) {
      this.customerForm.patchValue({
        name: editData.name,
        phone: editData.phone,
        nationalId: editData.nationalId,
        birthDate: editData.birthDate,
        source: editData.source,
      });
    }
  }
  
  isFieldRequired(fieldId: 'nationalId' | 'birthDate' | 'source'): boolean {
    return this.settingsService.customerFormFieldSettings().find(s => s.fieldId === fieldId)?.isRequired ?? false;
  }

  onSubmit(): void {
    if (this.customerForm.valid) {
      const editData = this.customerToEdit();
      if (editData) {
        this.customerUpdated.emit({ ...editData, ...this.customerForm.value });
      } else {
        this.customerAdded.emit(this.customerForm.value);
      }
    }
  }

  closeModal(): void {
    this.close.emit();
  }
}
