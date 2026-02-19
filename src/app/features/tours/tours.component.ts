
import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CrmService } from '../../core/services/crm.service';
import { TourComponent as TourComponentModel } from '../../core/models/crm.models';
import { AddTourComponentModalComponent } from '../add-tour-component-modal/add-tour-component-modal.component';

@Component({
  selector: 'app-tours',
  standalone: true,
  imports: [CommonModule, AddTourComponentModalComponent],
  templateUrl: './tours.component.html',
  styleUrls: ['./tours.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToursComponent {
  crmService = inject(CrmService);

  isAddModalOpen = signal(false);
  modalComponentType = signal<TourComponentModel['type']>('Flight');

  allComponents = this.crmService.getTourComponents;

  flights = computed(() => this.allComponents().filter(c => c.type === 'Flight'));
  hotels = computed(() => this.allComponents().filter(c => c.type === 'Hotel'));
  services = computed(() => this.allComponents().filter(c => c.type === 'Service'));

  openAddModal(type: TourComponentModel['type']): void {
    this.modalComponentType.set(type);
    this.isAddModalOpen.set(true);
  }

  closeAddModal(): void {
    this.isAddModalOpen.set(false);
  }

  handleComponentAdded(componentData: Omit<TourComponentModel, 'id'>): void {
    this.crmService.addTourComponent(componentData);
    this.closeAddModal();
  }

  removeComponent(id: number): void {
    // Optional: Add confirmation dialog here in a real app
    this.crmService.removeTourComponent(id);
  }
}
