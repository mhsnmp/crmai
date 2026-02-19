
import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CrmService } from '../../services/crm.service';
import { Customer, Trip } from '../../models/crm.models';
import { AddTourModalComponent } from '../add-tour-modal/add-tour-modal.component';
import { TripModalComponent } from '../trip-modal/trip-modal.component';
import { ContractModalComponent } from '../contract-modal/contract-modal.component';

@Component({
  selector: 'app-trips',
  standalone: true,
  imports: [CommonModule, AddTourModalComponent, TripModalComponent, ContractModalComponent],
  templateUrl: './trips.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TripsComponent {
  crmService = inject(CrmService);

  isAddModalOpen = signal(false);
  isDetailsModalOpen = signal(false);
  isContractModalOpen = signal(false);
  selectedTrip = signal<Trip | null>(null);

  allTrips = this.crmService.getTrips;
  allCustomers = this.crmService.getCustomers;

  tripsWithStatus = computed(() => {
    return this.allTrips().map(trip => {
      const paymentInfo = this.crmService.getTripPaymentInfo(trip);
      return { ...trip, paymentStatus: paymentInfo.status };
    });
  });

  getCustomerName(customerId: number): string {
    return this.allCustomers().find(c => c.id === customerId)?.name ?? 'N/A';
  }

  getPaymentStatusClass(status: string): string {
    switch (status) {
      case 'Paid': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'Partial': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'Pending': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  openAddModal(): void {
    this.isAddModalOpen.set(true);
  }

  closeAddModal(): void {
    this.isAddModalOpen.set(false);
  }
  
  openDetailsModal(trip: Trip): void {
    this.selectedTrip.set(trip);
    this.isDetailsModalOpen.set(true);
  }

  closeDetailsModal(): void {
    this.isDetailsModalOpen.set(false);
    this.selectedTrip.set(null);
  }

  openContractModal(trip: Trip): void {
    this.selectedTrip.set(trip);
    this.isContractModalOpen.set(true);
  }

  closeContractModal(): void {
    this.isContractModalOpen.set(false);
    this.selectedTrip.set(null);
  }

  handleTourAdded(tourData: Omit<Trip, 'id' | 'status' | 'documents'>): void {
    this.crmService.addTour(tourData);
    this.closeAddModal();
  }
}
