
import { Component, ChangeDetectionStrategy, output, inject, signal, input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Trip, Customer } from '../../core/models/crm.models';
import { CrmService } from '../../core/services/crm.service';
import { UserService } from '../../core/services/user.service';
import { AddCustomerModalComponent } from '../add-customer-modal/add-customer-modal.component';

@Component({
  selector: 'app-add-tour-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AddCustomerModalComponent],
  templateUrl: './add-tour-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddTourModalComponent implements OnInit {
  fb = inject(FormBuilder);
  crmService = inject(CrmService);
  userService = inject(UserService);

  close = output<void>();
  tourAdded = output<Omit<Trip, 'id' | 'status' | 'documents'>>();
  tourUpdated = output<Trip>();

  tripToEdit = input<Trip | null>(null);

  tourForm: FormGroup;
  
  // Customer search signals
  searchResults = signal<Customer[]>([]);
  selectedCustomerId = signal<number | null>(null);
  isAddCustomerModalOpen = signal(false);

  constructor() {
    this.tourForm = this.fb.group({
      customerName: ['', Validators.required],
      tripName: ['', Validators.required],
      destination: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      financials: this.fb.group({
        totalPricePrimary: [0, [Validators.required, Validators.min(0)]],
        currencyPrimary: ['USD', Validators.required],
        totalPriceSecondary: [0, [Validators.min(0)]],
        currencySecondary: ['IRR', Validators.required],
      }),
      components: this.fb.array([]),
    });
  }

  ngOnInit(): void {
    const editData = this.tripToEdit();
    if (editData) {
      const customer = this.crmService.getCustomerById(editData.customerId);
      this.tourForm.patchValue({
        customerName: customer?.name || '',
        tripName: editData.tripName,
        destination: editData.destination,
        startDate: editData.startDate,
        endDate: editData.endDate,
        financials: {
          totalPricePrimary: editData.financials.totalPricePrimary,
          currencyPrimary: editData.financials.currencyPrimary,
          totalPriceSecondary: editData.financials.totalPriceSecondary,
          currencySecondary: editData.financials.currencySecondary,
        }
      });
      this.selectedCustomerId.set(editData.customerId);
      
      this.components.clear();
      editData.components.forEach(comp => {
        this.components.push(this.fb.group({
          id: [comp.id],
          name: [comp.name, Validators.required],
          supplier: [comp.supplier, Validators.required],
          cost: [comp.cost, [Validators.required, Validators.min(0)]],
          currency: [comp.currency, Validators.required],
          type: [comp.type, Validators.required],
          description: [comp.description],
        }));
      });
    }
  }

  get components(): FormArray {
    return this.tourForm.get('components') as FormArray;
  }

  addComponent(): void {
    const componentForm = this.fb.group({
      name: ['', Validators.required],
      supplier: ['', Validators.required],
      cost: [0, [Validators.required, Validators.min(0)]],
      currency: ['USD', Validators.required],
      type: ['Service', Validators.required],
      description: [''],
    });
    this.components.push(componentForm);
  }

  removeComponent(index: number): void {
    this.components.removeAt(index);
  }

  // Customer search methods
  onNameInput(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    if (this.selectedCustomerId()) {
        const selectedCustomer = this.crmService.getCustomerById(this.selectedCustomerId()!);
        if (selectedCustomer?.name !== query) {
            this.selectedCustomerId.set(null);
        }
    }
    this.searchResults.set(this.crmService.searchCustomers(query));
  }
  
  selectCustomer(customer: Customer): void {
    this.tourForm.get('customerName')?.setValue(customer.name);
    this.selectedCustomerId.set(customer.id);
    this.searchResults.set([]);
  }

  addNewCustomer(): void {
    this.isAddCustomerModalOpen.set(true);
  }

  handleNewCustomerAdded(customerData: Partial<Customer>): void {
    const newCustomer = this.crmService.addCustomer(customerData, this.userService.currentUser().name);
    this.selectCustomer(newCustomer);
    this.isAddCustomerModalOpen.set(false);
  }

  // Form submission
  onSubmit(): void {
    this.tourForm.markAllAsTouched();
    if (this.tourForm.valid && this.selectedCustomerId()) {
      const formValue = this.tourForm.value;
      const editData = this.tripToEdit();

      if (editData) {
        const updatedTour: Trip = {
          ...editData,
          customerId: this.selectedCustomerId()!,
          tripName: formValue.tripName,
          destination: formValue.destination,
          startDate: formValue.startDate,
          endDate: formValue.endDate,
          financials: {
            ...editData.financials,
            ...formValue.financials
          },
          components: formValue.components,
        };
        this.tourUpdated.emit(updatedTour);
      } else {
        const newTour: Omit<Trip, 'id' | 'status' | 'documents'> = {
          customerId: this.selectedCustomerId()!,
          tripName: formValue.tripName,
          destination: formValue.destination,
          startDate: formValue.startDate,
          endDate: formValue.endDate,
          financials: formValue.financials,
          components: formValue.components,
          createdBy: this.userService.currentUser().name,
        };
        this.tourAdded.emit(newTour);
      }
    } else {
      // Handle case where customer is not selected or form is invalid
      console.error("Form is invalid or customer not selected.");
    }
  }

  closeModal(): void {
    this.close.emit();
  }
}