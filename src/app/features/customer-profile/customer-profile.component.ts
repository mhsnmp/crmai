
import { Component, ChangeDetectionStrategy, signal, inject, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CrmService } from '../../core/services/crm.service';
import { UserService } from '../../core/services/user.service';
import { SettingsService } from '../../core/services/settings.service';
import { Customer, Trip, ContactLog, FeedbackResponse, FeedbackForm } from '../../core/models/crm.models';
import { AddContactModalComponent } from '../add-contact-modal/add-contact-modal.component';
import { AddTripModalComponent } from '../add-trip-modal/add-trip-modal.component';
import { AddCustomerModalComponent } from '../add-customer-modal/add-customer-modal.component';
import { FeedbackSubmissionModalComponent } from '../feedback-submission-modal/feedback-submission-modal.component';


@Component({
  selector: 'app-customer-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, AddContactModalComponent, AddTripModalComponent, AddCustomerModalComponent, FormsModule, FeedbackSubmissionModalComponent],
  templateUrl: './customer-profile.component.html',
  styleUrls: ['./customer-profile.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerProfileComponent implements OnInit {
  route = inject(ActivatedRoute);
  crmService = inject(CrmService);
  userService = inject(UserService);
  settingsService = inject(SettingsService);

  private customerId = signal(0);

  visibleTabs = computed(() => {
    return this.settingsService.customerProfileTabs()
        .filter(tab => tab.isVisible)
        .sort((a, b) => a.order - b.order);
  });

  activeTab = signal<string>('travel');

  customer = computed(() => {
    const id = this.customerId();
    return id ? this.crmService.getCustomerById(id) : null;
  });

  whatsappLink = computed(() => {
    const phone = this.customer()?.phone;
    if (!phone) return '#';
    // Assuming Iranian numbers starting with 09... remove leading 0 and add country code
    const formattedPhone = phone.startsWith('0') ? '98' + phone.substring(1) : phone;
    return `https://wa.me/${formattedPhone.replace(/\s/g, '')}`;
  });

  customerTrips = computed(() => {
      const id = this.customerId();
      return id ? this.crmService.getTripsForCustomer(id) : [];
  });
  
  customerContactLogs = computed(() => {
      const id = this.customerId();
      return id ? this.crmService.getContactLogsForCustomer(id) : [];
  });
  
  customerFeedback = computed(() => {
      const id = this.customerId();
      return id ? this.crmService.getFeedbackResponsesForCustomer(id) : [];
  });

  tripsWithFeedback = computed(() => {
    // Only show feedback options for completed trips
    const trips = this.customerTrips().filter(t => t.status === 'Completed');
    const feedbacks = this.customerFeedback();
    return trips.map(trip => {
        const feedback = feedbacks.find(f => f.tripId === trip.id);
        return { trip, feedback };
    }).sort((a, b) => new Date(b.trip.endDate).getTime() - new Date(a.trip.endDate).getTime());
  });

  newPreference = signal('');
  isAddContactModalOpen = signal(false);
  isAddTripModalOpen = signal(false);
  isEditCustomerModalOpen = signal(false);
  selectedTripForEdit = signal<Trip | null>(null);
  
  // Feedback Modal Signals
  isFeedbackModalOpen = signal(false);
  selectedFeedbackResponse = signal<FeedbackResponse | null>(null);
  selectedFeedbackForm = signal<FeedbackForm | null>(null);

  currentUser = this.userService.currentUser;
  loyaltyBadges = this.settingsService.loyaltyBadgeSettings;


  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const customerId = Number(params.get('id'));
      if (customerId) {
        this.customerId.set(customerId);
      }
    });

    const firstVisibleTab = this.visibleTabs()[0];
    if (firstVisibleTab) {
        this.activeTab.set(firstVisibleTab.tabId);
    }
  }

  setTab(tabId: string): void {
    this.activeTab.set(tabId);
  }

  handleContactAdded(logData: Partial<ContactLog>): void {
    const cust = this.customer();
    if (cust) {
      this.crmService.addContactLog(logData, cust.id, this.currentUser().name);
      this.isAddContactModalOpen.set(false);
    }
  }
  
  handleTripAdded(tripData: Pick<Trip, 'tripName' | 'destination' | 'startDate' | 'endDate'>): void {
    const cust = this.customer();
    if (cust) {
        const fullTripData: Omit<Trip, 'id' | 'status' | 'documents'> = {
            ...tripData,
            customerId: cust.id,
            createdBy: this.currentUser().name,
            components: [],
            financials: {
                totalPricePrimary: 0,
                currencyPrimary: 'USD',
                totalPriceSecondary: 0,
                currencySecondary: 'IRR',
                payments: [],
            }
        };
        this.crmService.addTour(fullTripData);
        this.isAddTripModalOpen.set(false);
    }
  }

  handleCustomerUpdated(updatedCustomer: Customer): void {
    this.crmService.updateCustomer(updatedCustomer);
    this.isEditCustomerModalOpen.set(false);
  }

  handleTripUpdated(tripData: Trip): void {
    this.crmService.updateTour(tripData);
    this.closeAddTripModal();
  }

  deleteTrip(tripId: number): void {
    if (confirm('آیا از حذف این سفر اطمینان دارید؟')) {
      this.crmService.deleteTour(tripId);
    }
  }

  openEditTripModal(trip: Trip): void {
    this.selectedTripForEdit.set(trip);
    this.isAddTripModalOpen.set(true);
  }

  closeAddTripModal(): void {
    this.isAddTripModalOpen.set(false);
    this.selectedTripForEdit.set(null);
  }

  addPreference(): void {
    const cust = this.customer();
    const pref = this.newPreference().trim();
    if (cust && pref) {
        this.crmService.addCustomerPreference(cust.id, pref);
        this.newPreference.set('');
    }
  }

  removePreference(preference: string): void {
      const cust = this.customer();
      if (cust) {
          this.crmService.removeCustomerPreference(cust.id, preference);
      }
  }

  getFormForFeedback(feedback: FeedbackResponse): FeedbackForm | undefined {
      return this.crmService.getFeedbackForms().find(f => f.id === feedback.formId);
  }

  getFeedbackOverallScore(feedback: FeedbackResponse): { score: number, max: number } {
    let score = 0;
    let max = 0;
    for (const answer of feedback.answers) {
      const form = this.getFormForFeedback(feedback);
      const question = form?.questions.find(q => q.id === answer.questionId);
      if (question?.type === 'Rating') {
        score += Number(answer.value);
        max += 5;
      }
    }
    return { score, max };
  }
  
  sendFeedbackForm(tripId: number): void {
    const externalTourForm = this.crmService.getFeedbackForms().find(f => f.type === 'ExternalTour');
    if (externalTourForm) {
      this.crmService.createPendingFeedback(tripId, externalTourForm.id);
    }
  }

  openFeedbackModal(response: FeedbackResponse): void {
    const form = this.crmService.getFeedbackFormById(response.formId);
    if (form) {
        this.selectedFeedbackResponse.set(response);
        this.selectedFeedbackForm.set(form);
        this.isFeedbackModalOpen.set(true);
    }
  }

  handleFeedbackSubmitted(event: { responseId: number, answers: any[] }): void {
    this.crmService.submitFeedback(event.responseId, event.answers);
    this.isFeedbackModalOpen.set(false);
    this.selectedFeedbackResponse.set(null);
    this.selectedFeedbackForm.set(null);
  }

  getFeedbackMessage(responseId: number, tripName: string): string {
    const customerName = this.customer()?.name || '';
    const link = `https://my-agency.com/feedback/${responseId}`;
    const message = `سلام ${customerName} عزیز. وقت بخیر. لطفا با کلیک روی لینک زیر، نظر خود را در مورد سفر ${tripName} با ما در میان بگذارید: ${link}`;
    return encodeURIComponent(message);
  }

  getWhatsAppPhoneNumber(): string {
      const phone = this.customer()?.phone;
      if (!phone) return '';
      return phone.startsWith('0') ? '98' + phone.substring(1) : phone;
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

  getTripStatusClass(status: string): string {
     switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'In Progress': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'Booked': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'Cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  hasExpiringPassport(trip: Trip): boolean {
    return trip.documents.some(doc => 
      doc.type === 'Passport' && doc.expiryDate && this.crmService.isPassportExpiring(doc.expiryDate)
    );
  }

  getContactLogIcon(type: 'Call' | 'Email' | 'Meeting' | 'Note'): string {
    switch(type) {
      case 'Call': return `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.518.759a11.03 11.03 0 006.258 6.258l.759-1.518a1 1 0 011.06-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>`;
      case 'Email': return `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>`;
      case 'Meeting': return `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" /></svg>`;
      case 'Note': return `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd" /></svg>`;
    }
  }

  // Analytics computed signals
  totalLifetimeValue = computed(() => {
    return this.customerTrips()
      .reduce((sum, trip) => sum + trip.financials.totalPricePrimary, 0);
  });
  
  destinationAnalytics = computed(() => {
     if (this.customerTrips().length === 0) return [];
     const destinationCounts: {[key: string]: number} = {};
     this.customerTrips().forEach(trip => {
       const dest = trip.destination.split(',')[1]?.trim() || trip.destination;
       destinationCounts[dest] = (destinationCounts[dest] || 0) + 1;
     });
     return Object.entries(destinationCounts).map(([name, count]) => ({name, count}));
  });

  customerTravelHistory = computed(() => this.customer()?.travelHistory ?? 0);
}
