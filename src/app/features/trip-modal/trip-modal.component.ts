
import { Component, ChangeDetectionStrategy, input, output, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Trip, Customer, Document, Payment, FeedbackResponse, FeedbackForm, FeedbackQuestion } from '../../core/models/crm.models';
import { CrmService } from '../../core/services/crm.service';
import { SettingsService } from '../../core/services/settings.service';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FeedbackSubmissionModalComponent } from '../feedback-submission-modal/feedback-submission-modal.component';

@Component({
  selector: 'app-trip-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FeedbackSubmissionModalComponent],
  templateUrl: './trip-modal.component.html',
  styleUrls: ['./trip-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TripModalComponent implements OnInit {
  trip = input.required<Trip>();
  close = output<void>();

  crmService = inject(CrmService);
  settingsService = inject(SettingsService);
  fb = inject(FormBuilder);

  activeTab = signal<'details' | 'docs' | 'financials' | 'feedback'>('details');
  isFeedbackModalOpen = signal(false);

  newPaymentForm!: FormGroup;
  
  ngOnInit(): void {
    this.newPaymentForm = this.fb.group({
      amount: [0, [Validators.required, Validators.min(1)]],
      currency: [this.trip().financials.currencyPrimary, Validators.required],
      method: ['Cash', Validators.required],
      description: [''],
    });
  }

  customer = computed<(Customer & { loyaltyBadges: string[] }) | undefined>(() => {
    return this.crmService.getCustomerById(this.trip().customerId);
  });

  profit = computed(() => {
    return this.crmService.calculateProfit(this.trip());
  });

  paymentInfo = computed(() => {
    return this.crmService.getTripPaymentInfo(this.trip());
  });
  
  passport = computed<Document | undefined>(() => {
    return this.trip().documents.find(d => d.type === 'Passport');
  });

  isPassportExpiring = computed(() => {
    const pass = this.passport();
    if (pass && pass.expiryDate) {
      return this.crmService.isPassportExpiring(pass.expiryDate);
    }
    return false;
  });

  // --- Feedback Signals ---
  feedbackResponse = computed<FeedbackResponse | undefined>(() => {
    return this.crmService.getFeedbackResponseForTrip(this.trip().id);
  });

  feedbackForm = computed<FeedbackForm | undefined>(() => {
    const response = this.feedbackResponse();
    if (response) {
      return this.crmService.getFeedbackFormById(response.formId);
    }
    return undefined;
  });

  // --- Methods ---

  addPayment() {
    this.newPaymentForm.markAllAsTouched();
    if (this.newPaymentForm.valid) {
      const paymentData = this.newPaymentForm.value as Omit<Payment, 'id' | 'date'>;
      this.crmService.addPaymentToTrip(this.trip().id, paymentData);
      this.newPaymentForm.reset({
        amount: 0,
        currency: this.trip().financials.currencyPrimary,
        method: 'Cash',
        description: ''
      });
    }
  }

  closeModal() {
    this.close.emit();
  }
  
  setTab(tab: 'details' | 'docs' | 'financials' | 'feedback') {
    this.activeTab.set(tab);
  }

  sendFeedbackForm(): void {
    // In a real app, you'd determine which form to send. We'll default to the first one.
    const externalTourForm = this.crmService.getFeedbackForms().find(f => f.type === 'ExternalTour');
    if (externalTourForm) {
      this.crmService.createPendingFeedback(this.trip().id, externalTourForm.id);
    }
  }

  getQuestion(questionId: number): FeedbackQuestion | undefined {
    return this.feedbackForm()?.questions.find(q => q.id === questionId);
  }
  
  handleFeedbackSubmitted(event: { responseId: number, answers: any[] }): void {
      this.crmService.submitFeedback(event.responseId, event.answers);
      this.isFeedbackModalOpen.set(false);
  }

  getFeedbackMessage(responseId: number): string {
    const customerName = this.customer()?.name || '';
    const tripName = this.trip().tripName;
    const link = `https://my-agency.com/feedback/${responseId}`;
    const message = `سلام ${customerName} عزیز. وقت بخیر. لطفا با کلیک روی لینک زیر، نظر خود را در مورد سفر ${tripName} با ما در میان بگذارید: ${link}`;
    return encodeURIComponent(message);
  }

  getWhatsAppPhoneNumber(): string {
      const phone = this.customer()?.phone;
      if (!phone) return '';
      return phone.startsWith('0') ? '98' + phone.substring(1) : phone;
  }
}
