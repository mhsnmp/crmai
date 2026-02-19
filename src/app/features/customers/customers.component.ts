
import { Component, ChangeDetectionStrategy, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CrmService } from '../../core/services/crm.service';
import { UserService } from '../../core/services/user.service';
import { SettingsService } from '../../core/services/settings.service';
import { Customer } from '../../core/models/crm.models';
import { AddCustomerModalComponent } from '../add-customer-modal/add-customer-modal.component';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, AddCustomerModalComponent],
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomersComponent {
  crmService = inject(CrmService);
  userService = inject(UserService);
  settingsService = inject(SettingsService);
  router = inject(Router);

  private allCustomers = this.crmService.getCustomersWithBadges;
  currentUser = this.userService.currentUser;
  loyaltyBadges = this.settingsService.loyaltyBadgeSettings;

  // Signals for filters
  loyaltyFilter = signal<string>('All');
  minTripsFilter = signal<number>(0);
  registeredByFilter = signal<string>('All'); // For manager view

  // Signal for modal visibility
  isAddModalOpen = signal(false);

  // Options for manager's filter dropdown
  registeredByOptions = computed(() => {
    const names = this.allCustomers().map(c => c.registeredBy);
    return ['All', ...new Set(names)];
  });

  // Computed signal for filtered customers
  filteredCustomers = computed(() => {
    const loyalty = this.loyaltyFilter();
    const minTrips = this.minTripsFilter();
    const registeredBy = this.registeredByFilter();
    const user = this.currentUser();
    
    let customers = this.allCustomers();

    // Role-based filtering
    if (user.role === 'Employee') {
      customers = customers.filter(c => c.registeredBy === user.name);
    } else { // Manager
      if (registeredBy !== 'All') {
        customers = customers.filter(c => c.registeredBy === registeredBy);
      }
    }

    // Apply other filters
    return customers.filter(customer => {
      const loyaltyMatch = loyalty === 'All' || customer.loyaltyBadges.includes(loyalty);
      const tripsMatch = customer.travelHistory >= minTrips;
      return loyaltyMatch && tripsMatch;
    });
  });

  // Filter update methods
  onLoyaltyChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    this.loyaltyFilter.set(selectElement.value);
  }

  onMinTripsChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    this.minTripsFilter.set(Number(selectElement.value));
  }

  onRegisteredByChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    this.registeredByFilter.set(selectElement.value);
  }

  getBadgeClass(badgeName: string): string {
    const badge = this.loyaltyBadges().find(l => l.name === badgeName);
    if (!badge) return 'bg-gray-100 text-gray-800'; // default
    
    const colorMap: { [key: string]: string } = {
        'yellow': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
        'gray': 'bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-200',
        'orange': 'bg-orange-200 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
        'blue': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
        'green': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
        'indigo': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300',
        'purple': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
        'pink': 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-300',
        'red': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    };
    return colorMap[badge.color] || 'bg-gray-100 text-gray-800';
  }

  // Modal methods
  openAddModal(): void {
    this.isAddModalOpen.set(true);
  }

  closeAddModal(): void {
    this.isAddModalOpen.set(false);
  }

  handleCustomerAdded(customerData: Partial<Customer>): void {
    this.crmService.addCustomer(customerData, this.currentUser().name);
    this.closeAddModal();
  }

  viewProfile(customerId: number): void {
    this.router.navigate(['/customers', customerId]);
  }
}
