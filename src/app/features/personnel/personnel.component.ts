
import { Component, ChangeDetectionStrategy, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PersonnelService } from '../../core/services/personnel.service';
import { Employee, PayrollRun, PayrollSettings } from '../../core/models/crm.models';
import { AddEditEmployeeModalComponent } from '../add-edit-employee-modal/add-edit-employee-modal.component';
import { PayrollDetailsModalComponent } from '../payroll-details-modal/payroll-details-modal.component';


@Component({
  selector: 'app-personnel',
  standalone: true,
  imports: [CommonModule, FormsModule, AddEditEmployeeModalComponent, PayrollDetailsModalComponent],
  templateUrl: './personnel.component.html',
  styleUrls: ['./personnel.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PersonnelComponent implements OnInit {
  personnelService = inject(PersonnelService);

  activeTab = signal<'employees' | 'payroll' | 'settings'>('employees');
  
  // Modals state
  isAddEditModalOpen = signal(false);
  isDetailsModalOpen = signal(false);
  
  editingEmployee = signal<Employee | null>(null);
  selectedPayrollRun = signal<PayrollRun | null>(null);

  payrollRunStatus = signal<{ success: boolean; message: string } | null>(null);

  employees = this.personnelService.getEmployees;
  payrollHistory = this.personnelService.getPayrollHistory;
  
  // Writable signal for settings form
  payrollSettings = signal<PayrollSettings>({} as PayrollSettings);
  saveStatus = signal<'idle' | 'saving' | 'saved'>('idle');


  ngOnInit(): void {
    this.payrollSettings.set(this.personnelService.getPayrollSettings());
  }

  setTab(tab: 'employees' | 'payroll' | 'settings'): void {
    this.activeTab.set(tab);
    this.payrollRunStatus.set(null); // Clear status message when switching tabs
  }

  openAddModal(): void {
    this.editingEmployee.set(null);
    this.isAddEditModalOpen.set(true);
  }

  openEditModal(employee: Employee): void {
    this.editingEmployee.set(employee);
    this.isAddEditModalOpen.set(true);
  }

  openDetailsModal(run: PayrollRun): void {
    this.selectedPayrollRun.set(run);
    this.isDetailsModalOpen.set(true);
  }

  handleSaveEmployee(employeeData: Employee | Omit<Employee, 'id'>): void {
    if ('id' in employeeData) {
      this.personnelService.updateEmployee(employeeData);
    } else {
      this.personnelService.addEmployee(employeeData);
    }
    this.isAddEditModalOpen.set(false);
  }

  runPayroll(): void {
    const result = this.personnelService.runPayroll();
    this.payrollRunStatus.set(result);
  }

  saveSettings(): void {
    this.saveStatus.set('saving');
    this.personnelService.updatePayrollSettings(this.payrollSettings());
    setTimeout(() => {
        this.saveStatus.set('saved');
        setTimeout(() => this.saveStatus.set('idle'), 2000);
    }, 500);
  }
  
  getStatusClass(status: string): string {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'On Leave': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'Terminated': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
}
