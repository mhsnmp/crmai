
import { Component, ChangeDetectionStrategy, output, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Lead, Customer } from '../../core/models/crm.models';
import { CrmService } from '../../core/services/crm.service';
import { UserService } from '../../core/services/user.service';
import { AddCustomerModalComponent } from '../add-customer-modal/add-customer-modal.component';

@Component({
  selector: 'app-add-lead-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AddCustomerModalComponent],
  templateUrl: './add-lead-modal.component.html',
  styleUrls: ['./add-lead-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddLeadModalComponent {
  fb = inject(FormBuilder);
  crmService = inject(CrmService);
  userService = inject(UserService);
  close = output<void>();
  leadAdded = output<Partial<Lead>>();

  searchResults = signal<Customer[]>([]);
  selectedCustomerId = signal<number | null>(null);
  isAddCustomerModalOpen = signal(false);

  leadForm: FormGroup = this.fb.group({
    customerName: ['', Validators.required],
    destinationInterest: ['', Validators.required],
    source: ['Website', Validators.required],
    score: [50, [Validators.required, Validators.min(0), Validators.max(100)]],
  });
  
  onNameInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const query = input.value;
    
    // If user clears input or types something different from selected, reset selection
    if (this.selectedCustomerId()) {
        const selectedCustomer = this.crmService.getCustomerById(this.selectedCustomerId()!);
        if (selectedCustomer?.name !== query) {
            this.selectedCustomerId.set(null);
        }
    }
    
    this.searchResults.set(this.crmService.searchCustomers(query));
  }
  
  selectCustomer(customer: Customer): void {
    this.leadForm.get('customerName')?.setValue(customer.name);
    this.selectedCustomerId.set(customer.id);
    this.searchResults.set([]); // Hide search results
  }

  addNewCustomer(): void {
    const newName = this.leadForm.get('customerName')?.value;
    if (!newName) return;
    this.isAddCustomerModalOpen.set(true);
  }

  handleNewCustomerAdded(customerData: Partial<Customer>): void {
    const currentUser = this.userService.currentUser();
    const newCustomer = this.crmService.addCustomer(customerData, currentUser.name);
    this.selectCustomer(newCustomer);
    this.isAddCustomerModalOpen.set(false);
  }

  onSubmit(): void {
    if (this.leadForm.valid) {
      const formValue = this.leadForm.value;
      const leadData: Partial<Lead> = {
        ...formValue,
        customerId: this.selectedCustomerId() ?? undefined,
      };
      this.leadAdded.emit(leadData);
    }
  }

  closeModal(): void {
    this.close.emit();
  }
}