
import { Component, ChangeDetectionStrategy, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CrmService } from '../../core/services/crm.service';
import { Trip, Customer } from '../../core/models/crm.models';
import { TripModalComponent } from '../trip-modal/trip-modal.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, TripModalComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  crmService = inject(CrmService);

  trips = this.crmService.getTrips;
  customers = this.crmService.getCustomers;
  leads = this.crmService.getLeads;

  selectedTrip = signal<Trip | null>(null);
  isModalOpen = signal(false);

  totalRevenue = computed(() => {
    // This is a simplified calculation. A real app would convert currencies.
    return this.trips()
      .filter(t => t.status !== 'Cancelled' && t.financials.currencyPrimary === 'USD')
      .reduce((sum, trip) => sum + trip.financials.totalPricePrimary, 0);
  });
  
  activeTripsCount = computed(() => {
      return this.trips().filter(t => t.status === 'In Progress' || t.status === 'Booked').length;
  });

  getCustomerForTrip(trip: Trip): Customer | undefined {
    return this.customers().find(c => c.id === trip.customerId);
  }

  hasExpiringPassport(trip: Trip): boolean {
    return trip.documents.some(doc => 
      doc.type === 'Passport' && doc.expiryDate && this.crmService.isPassportExpiring(doc.expiryDate)
    );
  }

  openTripModal(trip: Trip) {
    this.selectedTrip.set(trip);
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
    this.selectedTrip.set(null);
  }
  
  getLeadScoreClass(score: number): string {
    if (score > 85) return 'bg-green-500';
    if (score > 60) return 'bg-yellow-500';
    return 'bg-red-500';
  }
}