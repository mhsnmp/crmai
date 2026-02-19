
import { Component, ChangeDetectionStrategy, output, inject, input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Employee } from '../../core/models/crm.models';

@Component({
  selector: 'app-add-edit-employee-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-edit-employee-modal.component.html',
  styleUrls: ['./add-edit-employee-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddEditEmployeeModalComponent implements OnInit {
  fb = inject(FormBuilder);
  
  employee = input<Employee | null>(null);
  close = output<void>();
  save = output<Employee | Omit<Employee, 'id'>>();

  employeeForm!: FormGroup;
  isEditMode = false;
  modalTitle = 'افزودن کارمند جدید';

  ngOnInit(): void {
    this.isEditMode = !!this.employee();
    this.modalTitle = this.isEditMode ? `ویرایش اطلاعات ${this.employee()!.name}` : 'افزودن کارمند جدید';

    this.employeeForm = this.fb.group({
      name: ['', Validators.required],
      title: ['', Validators.required],
      department: ['Sales', Validators.required],
      hireDate: ['', Validators.required],
      status: ['Active', Validators.required],
      salaryType: ['Monthly', Validators.required],
      salaryAmount: [0, [Validators.required, Validators.min(0)]],
      currency: ['IRR', Validators.required],
      childrenCount: [0, [Validators.required, Validators.min(0)]],
      bankName: [''],
      bankAccountNumber: [''],
    });
    
    if (this.isEditMode) {
      this.employeeForm.patchValue(this.employee()!);
    }
  }

  onSubmit(): void {
    if (this.employeeForm.valid) {
      if (this.isEditMode) {
        this.save.emit({ ...this.employee()!, ...this.employeeForm.value });
      } else {
        this.save.emit(this.employeeForm.value);
      }
    }
  }

  closeModal(): void {
    this.close.emit();
  }
}
