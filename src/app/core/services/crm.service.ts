
import { Injectable, signal, inject, computed } from '@angular/core';
import { Customer, Trip, Lead, Financials, ContactLog, LeadStatus, TourComponent, Payment, FeedbackForm, FeedbackResponse, FeedbackAnswer, FeedbackQuestion, Referral, ReferralNote, ReferralAttachment } from '../models/crm.models';
import { SettingsService } from './settings.service';
import { AccountingService } from './accounting.service';

@Injectable({
  providedIn: 'root',
})
export class CrmService {
  private settingsService = inject(SettingsService);
  private accountingService = inject(AccountingService);

  private customers: Customer[] = [
    { id: 1, name: 'علی رضایی', phone: '09123456789', email: 'ali.rezaei@email.com', preferences: ['غذای حلال', 'اتاق با منظره دریا'], travelHistory: 2, registeredDate: '2023-10-15', registeredBy: 'نگار زمانی', nationalId: '1234567890', birthDate: '1985-05-20', source: 'Friend' },
    { id: 2, name: 'مریم احمدی', phone: '09129876543', email: 'maryam.ahmadi@email.com', preferences: ['پرواز مستقیم', 'هتل نزدیک مرکز شهر'], travelHistory: 1, registeredDate: '2024-01-20', registeredBy: 'آرش قاسمی', nationalId: '0987654321', birthDate: '1992-11-12', source: 'Website' },
    { id: 3, name: 'رضا قاسمی', phone: '09351112233', email: 'reza.ghasemi@email.com', preferences: [], travelHistory: 1, registeredDate: '2024-05-03', registeredBy: 'نگار زمانی', nationalId: '', birthDate: '1998-02-28', source: 'Instagram' },
  ];

  private initialTrips: Trip[] = [
    {
      id: 101, customerId: 1, tripName: 'سفر تابستانی ترکیه', destination: 'آنتالیا، ترکیه', startDate: '2024-08-15', endDate: '2024-08-22', status: 'In Progress', createdBy: 'نگار زمانی',
      customContractData: { 'pax': 2 },
      components: [
        { id: 1, type: 'Flight', name: 'Turkish Airlines TK879', description: 'IKA to AYT', supplier: 'Turkish Airlines', cost: 600, currency: 'USD' },
        { id: 2, type: 'Hotel', name: 'Rixos Premium Belek', description: '7 Nights, All-Inclusive', supplier: 'Rixos', cost: 1400, currency: 'EUR' },
        { id: 3, type: 'Service', name: 'VIP Transfer', description: 'Airport to Hotel', supplier: 'Local Agency', cost: 50, currency: 'EUR' },
      ],
      documents: [
        { id: 1, type: 'Passport', fileName: 'AR_Passport.pdf', issueDate: '2022-01-20', expiryDate: '2027-01-19', url: '#' },
        { id: 2, type: 'Ticket', fileName: 'Flight_TK879.pdf', issueDate: '2024-07-20', url: '#' },
      ],
      financials: { totalPricePrimary: 2500, currencyPrimary: 'EUR', totalPriceSecondary: 0, currencySecondary: 'IRR', payments: [
        { id: 1, date: '2024-07-01', amount: 1000, currency: 'EUR', method: 'Transfer', description: 'پیش پرداخت' },
        { id: 2, date: '2024-07-15', amount: 1500, currency: 'EUR', method: 'Card' },
      ] }
    },
    {
      id: 102, customerId: 2, tripName: 'تور نوروزی ارمنستان', destination: 'ایروان، ارمنستان', startDate: '2025-03-21', endDate: '2025-03-25', status: 'Booked', createdBy: 'آرش قاسمی',
      customContractData: {},
      components: [],
      documents: [
        { id: 3, type: 'Passport', fileName: 'MA_Passport.pdf', issueDate: '2023-09-10', expiryDate: '2024-12-25', url: '#' }, // Expiring soon!
        { id: 4, type: 'Contract', fileName: 'TourContract_102.pdf', issueDate: '2024-06-15', url: '#' },
      ],
      financials: { totalPricePrimary: 1200, currencyPrimary: 'USD', totalPriceSecondary: 0, currencySecondary: 'IRR', payments: [
        { id: 3, date: '2024-06-20', amount: 500, currency: 'USD', method: 'Cash' }
      ] }
    },
    {
      id: 103, customerId: 1, tripName: 'سفر کاری دبی', destination: 'دبی، امارات', startDate: '2023-11-05', endDate: '2023-11-10', status: 'Completed', createdBy: 'نگار زمانی',
      customContractData: {},
      components: [],
      documents: [],
      financials: { totalPricePrimary: 1800, currencyPrimary: 'USD', totalPriceSecondary: 0, currencySecondary: 'IRR', payments: [] }
    },
     {
      id: 104, customerId: 3, tripName: 'تور استانبول', destination: 'استانبول، ترکیه', startDate: '2024-06-05', endDate: '2024-06-10', status: 'Booked', createdBy: 'آرش قاسمی',
      customContractData: {},
      components: [],
      documents: [
        { id: 5, type: 'Passport', fileName: 'RG_Passport.pdf', issueDate: '2020-05-01', expiryDate: '2025-04-30', url: '#' },
      ],
      financials: { totalPricePrimary: 850, currencyPrimary: 'USD', totalPriceSecondary: 15000000, currencySecondary: 'IRR', payments: [
         { id: 4, date: '2024-07-10', amount: 850, currency: 'USD', method: 'Card' },
         { id: 5, date: '2024-07-10', amount: 10000000, currency: 'IRR', method: 'Cash' },
         { id: 6, date: '2024-07-25', amount: 5000000, currency: 'IRR', method: 'Check', description: 'چک شماره 54231' }
      ] }
    },
  ];
  
  private leads: Lead[] = [
      { id: 201, customerName: 'سارا حسینی', source: 'Instagram', destinationInterest: 'ایتالیا', score: 95, lastContacted: '2024-07-28', status: 'New', assignedTo: 'نگار زمانی' },
      { id: 202, customerId: 2, customerName: 'مریم احمدی', source: 'Website', destinationInterest: 'تایلند', score: 80, lastContacted: '2024-07-27', status: 'Contacted', assignedTo: 'آرش قاسمی' },
      { id: 203, customerName: 'پریسا موسوی', source: 'WhatsApp', destinationInterest: 'فرانسه', score: 65, lastContacted: '2024-07-25', status: 'New', assignedTo: 'نگار زمانی' },
      { id: 204, customerId: 1, customerName: 'علی رضایی', source: 'Website', destinationInterest: 'اسپانیا', score: 88, lastContacted: '2024-07-29', status: 'Qualified', assignedTo: 'آرش قاسمی' },
      { id: 205, customerName: 'زهرا اکبری', source: 'Walk-in', destinationInterest: 'ترکیه', score: 40, lastContacted: '2024-07-20', status: 'Lost', assignedTo: 'نگار زمانی' },
  ];

  private contactLogs: ContactLog[] = [
    { id: 301, customerId: 1, date: '2024-07-10', type: 'Call', summary: 'تماس اولیه برای تور تابستانی، اطلاعات پکیج‌ها ارسال شد.', employee: 'نگار زمانی' },
    { id: 302, customerId: 1, date: '2024-07-15', type: 'Email', summary: 'ارسال پیش‌فاکتور و مدارک مورد نیاز.', employee: 'نگار زمانی' },
    { id: 303, customerId: 2, date: '2024-06-05', type: 'Meeting', summary: 'جلسه حضوری برای مشاوره تورهای نوروزی.', employee: 'آرش قاسمی' },
    { id: 304, customerId: 1, date: '2023-10-20', type: 'Call', summary: 'پیگیری پس از سفر دبی و دریافت نظرات.', employee: 'نگار زمانی' },
    { id: 305, customerId: 1, date: '2023-10-22', type: 'Note', summary: 'از خدمات راضی بود', employee: 'نگار زمانی' },
    { id: 306, customerId: 1, date: '2023-10-25', type: 'Call', summary: 'تماس برای پیشنهاد جدید', employee: 'نگار زمانی' },
  ];

  private feedbackForms: FeedbackForm[] = [
    {
      id: 1, title: 'فرم بازخورد تور خارجی', type: 'ExternalTour',
      questions: [
        { id: 101, text: 'رضایت از کیفیت پرواز', type: 'Rating' },
        { id: 102, text: 'رضایت از هتل محل اقامت', type: 'Rating' },
        { id: 103, text: 'رضایت از راهنمای تور', type: 'Rating' },
        { id: 104, text: 'نقاط قوت سفر', type: 'Text' },
        { id: 105, text: 'نقاط ضعف و پیشنهادات', type: 'Text' },
      ]
    },
    { id: 2, title: 'فرم بازخورد تور داخلی', type: 'InternalTour', questions: [] },
    { id: 3, title: 'فرم بازخورد خدمات ویزا', type: 'Visa', questions: [] }
  ];

  private feedbackResponses: FeedbackResponse[] = [
    {
      id: 401, tripId: 103, customerId: 1, formId: 1, status: 'Completed', submittedDate: '2023-11-15',
      answers: [
        { questionId: 101, value: 4 },
        { questionId: 102, value: 5 },
        { questionId: 103, value: 5 },
        { questionId: 104, value: 'هتل بسیار عالی و راهنمای تور بسیار حرفه‌ای بود.' },
        { questionId: 105, value: 'ساعت پرواز برگشت می‌توانست بهتر باشد.' },
      ]
    }
  ];

  private referrals: Referral[] = [
    {
      id: 501, fromUser: 'آرش قاسمی', toUser: 'نگار زمانی', date: '2024-07-30',
      type: 'Customer', subject: 'علی رضایی', relatedId: 1, status: 'Pending',
      initialNote: 'این مشتری به دنبال یک تور لوکس اروپایی است. لطفا چند پکیج مناسب برایشان ارسال کن.',
      notes: [], attachments: []
    },
    {
      id: 502, fromUser: 'نگار زمانی', toUser: 'آرش قاسمی', date: '2024-07-29',
      type: 'Task', subject: 'بررسی وضعیت ویزای گروهی تایلند', status: 'In Progress',
      initialNote: 'لطفا با کارگزار تماس بگیر و وضعیت ویزاها رو پیگیری کن. خیلی فوریه.',
      notes: [
        { id: 1, author: 'آرش قاسمی', date: '2024-07-30', content: 'با کارگزار صحبت کردم. گفتن تا فردا خبر میدن.' }
      ],
      attachments: []
    },
    {
      id: 503, fromUser: 'آرش قاسمی', toUser: 'شیما محمدی', date: '2024-07-28',
      type: 'Trip', subject: 'سفر تابستانی ترکیه', relatedId: 101, status: 'Completed',
      initialNote: 'لطفا صورتحساب نهایی این تور را برای بخش مالی ارسال کن و تسویه حساب با هتل را انجام بده.',
      notes: [
         { id: 2, author: 'شیما محمدی', date: '2024-07-29', content: 'انجام شد. فایل تسویه حساب پیوست گردید.' }
      ],
      attachments: [
        { id: 1, fileName: 'Hotel_Settlement_101.pdf', url: '#', uploadedBy: 'شیما محمدی', uploadDate: '2024-07-29' }
      ]
    }
  ];

  private _customers = signal<Customer[]>(this.customers);
  getCustomers = this._customers.asReadonly();

  private readonly _trips = signal<Trip[]>(this.initialTrips);
  
  getTrips = computed(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Compare date part only

    return this._trips().map(trip => {
      const endDate = new Date(trip.endDate);
      const isPast = endDate < today;

      // Automatically mark trips as 'Completed' if their end date is in the past
      // and they are not already in a terminal state (Completed, Cancelled).
      if (isPast && (trip.status === 'Booked' || trip.status === 'In Progress')) {
        return { ...trip, status: 'Completed' as const };
      }

      return trip;
    });
  });

  getLeads = signal<Lead[]>(this.leads);
  getContactLogs = signal<ContactLog[]>(this.contactLogs);
  getFeedbackForms = signal<FeedbackForm[]>(this.feedbackForms);
  getFeedbackResponses = signal<FeedbackResponse[]>(this.feedbackResponses);
  getReferrals = signal<Referral[]>(this.referrals);
  
  private nextReferralId = 504;
  private nextNoteId = 3;
  private nextAttachmentId = 2;


  private calculateBadgesForCustomer(customer: Customer): string[] {
    const badges: string[] = [];
    const badgeSettings = this.settingsService.loyaltyBadgeSettings();
    const customerTrips = this.getTripsForCustomer(customer.id);
    const customerContacts = this.getContactLogsForCustomer(customer.id);

    for (const setting of badgeSettings) {
      let conditionMet = false;
      switch (setting.conditionType) {
        case 'minTrips':
          if (customer.travelHistory >= setting.conditionValue) {
            conditionMet = true;
          }
          break;
        case 'minAnnualPurchase':
          const oneYearAgo = new Date();
          oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
          const annualPurchase = customerTrips
            .filter(t => new Date(t.startDate) >= oneYearAgo)
            .reduce((sum, trip) => sum + trip.financials.totalPricePrimary, 0); // Simplified to primary currency
          if (annualPurchase >= setting.conditionValue) {
            conditionMet = true;
          }
          break;
        case 'minContacts':
          if (customerContacts.length >= setting.conditionValue) {
            conditionMet = true;
          }
          break;
      }
      if (conditionMet) {
        badges.push(setting.name);
      }
    }
    return badges;
  }

  getCustomersWithBadges = computed(() => {
    return this.getCustomers().map(customer => ({
      ...customer,
      loyaltyBadges: this.calculateBadgesForCustomer(customer),
    }));
  });

  getCustomerById(id: number): (Customer & { loyaltyBadges: string[] }) | undefined {
    return this.getCustomersWithBadges().find(c => c.id === id);
  }
  
  searchCustomers(nameQuery: string): Customer[] {
    if (!nameQuery.trim()) {
        return [];
    }
    const lowerCaseQuery = nameQuery.toLowerCase();
    return this.getCustomers().filter(c => c.name.toLowerCase().includes(lowerCaseQuery));
  }

  getTripsForCustomer(customerId: number): Trip[] {
    return this.getTrips().filter(t => t.customerId === customerId);
  }

  getContactLogsForCustomer(customerId: number): ContactLog[] {
    return this.getContactLogs().filter(cl => cl.customerId === customerId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  isPassportExpiring(expiryDate: string): boolean {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const sixMonthsFromNow = new Date(today.setMonth(today.getMonth() + 6));
    return expiry < sixMonthsFromNow;
  }
  
  calculateProfit(trip: Trip): { currency: string, amount: number }[] {
    const costsByCurrency: { [key: string]: number } = {};
    trip.components.forEach(c => {
        costsByCurrency[c.currency] = (costsByCurrency[c.currency] || 0) + c.cost;
    });

    const profits: { currency: string, amount: number }[] = [];
    
    // Profit for primary currency
    const primaryCost = costsByCurrency[trip.financials.currencyPrimary] || 0;
    profits.push({
        currency: trip.financials.currencyPrimary,
        amount: trip.financials.totalPricePrimary - primaryCost
    });

    // Profit for secondary currency
    const secondaryCost = costsByCurrency[trip.financials.currencySecondary] || 0;
    if (trip.financials.totalPriceSecondary > 0 || secondaryCost > 0) {
        profits.push({
            currency: trip.financials.currencySecondary,
            amount: trip.financials.totalPriceSecondary - secondaryCost
        });
    }

    return profits;
  }
  
  getTripPaymentInfo(trip: Trip): { status: 'Paid' | 'Partial' | 'Pending', paidPrimary: number, paidSecondary: number, balancePrimary: number, balanceSecondary: number } {
    const { financials } = trip;
    const paidPrimary = financials.payments
      .filter(p => p.currency === financials.currencyPrimary)
      .reduce((sum, p) => sum + p.amount, 0);

    const paidSecondary = financials.payments
      .filter(p => p.currency === financials.currencySecondary)
      .reduce((sum, p) => sum + p.amount, 0);

    const balancePrimary = financials.totalPricePrimary - paidPrimary;
    const balanceSecondary = financials.totalPriceSecondary - paidSecondary;

    let status: 'Paid' | 'Partial' | 'Pending' = 'Pending';
    if (balancePrimary <= 0 && balanceSecondary <= 0) {
      status = 'Paid';
    } else if (paidPrimary > 0 || paidSecondary > 0) {
      status = 'Partial';
    }

    return { status, paidPrimary, paidSecondary, balancePrimary, balanceSecondary };
  }


  addCustomer(customerData: Partial<Customer>, registeredBy: string): Customer {
    const newId = this.customers.length > 0 ? Math.max(...this.customers.map(c => c.id)) + 1 : 1;
    const newCustomer: Customer = {
      id: newId,
      name: customerData.name!,
      phone: customerData.phone! || 'N/A',
      email: `${customerData.name!.replace(/\s/g, '.').toLowerCase().slice(0, 15)}@email.com`, // dummy email
      preferences: [],
      travelHistory: 0,
      nationalId: customerData.nationalId || undefined,
      birthDate: customerData.birthDate || undefined,
      source: customerData.source || undefined,
      registeredDate: new Date().toISOString().split('T')[0],
      registeredBy: registeredBy,
    };
    this.customers.push(newCustomer);
    this._customers.set([...this.customers]);
    return newCustomer;
  }

  updateCustomer(updatedCustomer: Customer): void {
    const index = this.customers.findIndex(c => c.id === updatedCustomer.id);
    if (index !== -1) {
      this.customers[index] = updatedCustomer;
      this._customers.set([...this.customers]);
    }
  }

  addContactLog(logData: Partial<ContactLog>, customerId: number, employee: string) {
    const newId = this.contactLogs.length > 0 ? Math.max(...this.contactLogs.map(l => l.id)) + 1 : 1;
    const newLog: ContactLog = {
      id: newId,
      customerId: customerId,
      date: new Date().toISOString().split('T')[0],
      type: logData.type!,
      summary: logData.summary!,
      employee: employee,
    };
    this.contactLogs.push(newLog);
    this.getContactLogs.set([...this.contactLogs]);
    this._customers.set([...this.customers]); // Trigger re-computation of badges
  }
  
  addTour(tripData: Omit<Trip, 'id' | 'status' | 'documents'>): void {
      const newId = this._trips().length > 0 ? Math.max(...this._trips().map(t => t.id)) + 1 : 1;
      
      const maxComponentId = this._trips().length > 0 ? Math.max(...this._trips().flatMap(t => t.components).map(c => c.id), 0) : 0;
      let nextComponentId = maxComponentId + 1;
      const componentsWithIds = tripData.components.map(c => ({...c, id: nextComponentId++}));

      const newTrip: Trip = {
        ...tripData,
        id: newId,
        status: 'Booked',
        documents: [],
        components: componentsWithIds,
        financials: { ...tripData.financials, payments: [] } // Ensure payments is initialized
      };
      
      this._trips.update(trips => [...trips, newTrip]);

      // Update customer travel history
      const customer = this.customers.find(c => c.id === tripData.customerId);
      if (customer) {
        customer.travelHistory++;
        this._customers.set([...this.customers]); // This will also trigger badge re-computation
      }
  }

  updateTour(updatedTrip: Trip): void {
    this._trips.update(trips => trips.map(t => t.id === updatedTrip.id ? updatedTrip : t));
  }

  deleteTour(tripId: number): void {
    const tripToDelete = this._trips().find(t => t.id === tripId);
    if (tripToDelete) {
      this._trips.update(trips => trips.filter(t => t.id !== tripId));
      
      // Update customer travel history
      const customer = this.customers.find(c => c.id === tripToDelete.customerId);
      if (customer && customer.travelHistory > 0) {
        customer.travelHistory--;
        this._customers.set([...this.customers]);
      }
    }
  }

  addPaymentToTrip(tripId: number, paymentData: Omit<Payment, 'id' | 'date'>): void {
    let affectedTrip: Trip | undefined;
    const paymentDate = new Date().toISOString().split('T')[0];
    this._trips.update(currentTrips => {
      const maxPaymentId = Math.max(...currentTrips.flatMap(t => t.financials.payments).map(p => p.id), 0);
      const updatedTrips = currentTrips.map(trip => {
        if (trip.id === tripId) {
          const newPayment: Payment = {
            id: maxPaymentId + 1,
            date: paymentDate,
            ...paymentData,
          };
          // Create a new trip object to maintain immutability
          const updatedTrip = {
            ...trip,
            financials: {
              ...trip.financials,
              payments: [...trip.financials.payments, newPayment]
            }
          };
          affectedTrip = updatedTrip;
          return updatedTrip;
        }
        return trip;
      });
       return updatedTrips;
    });

    if (affectedTrip) {
        const customer = this.getCustomerById(affectedTrip.customerId);
        this.accountingService.addPaymentTransaction({ ...paymentData, date: paymentDate }, affectedTrip, customer?.name || 'N/A');
    }
  }

  addLead(leadData: Partial<Lead>, assignedTo: string) {
    const newId = this.leads.length > 0 ? Math.max(...this.leads.map(l => l.id)) + 1 : 1;
    
    let customerName = leadData.customerName!;
    if (leadData.customerId) {
        const customer = this.customers.find(c => c.id === leadData.customerId);
        if (customer) customerName = customer.name;
    }
        
    const newLead: Lead = {
        id: newId,
        customerName: customerName,
        customerId: leadData.customerId,
        source: leadData.source!,
        destinationInterest: leadData.destinationInterest!,
        score: leadData.score || 50,
        lastContacted: new Date().toISOString().split('T')[0],
        status: 'New',
        assignedTo: assignedTo
    };
    this.leads.push(newLead);
    this.getLeads.set([...this.leads]);
  }
  
  updateLeadStatus(leadId: number, newStatus: LeadStatus) {
    const lead = this.leads.find(l => l.id === leadId);
    if(lead) {
      lead.status = newStatus;
      lead.lastContacted = new Date().toISOString().split('T')[0];
      this.getLeads.set([...this.leads]);
    }
  }

  convertLeadToCustomer(lead: Lead, registeredBy: string): void {
    if (lead.customerId) { // Lead is already linked to a customer
        this.updateLeadStatus(lead.id, 'Converted');
        return;
    }

    // Check for existing customer by name to avoid duplicates
    let customer = this.customers.find(c => c.name.toLowerCase() === lead.customerName.toLowerCase());

    if (!customer) {
        // If no customer exists, create one
        const newCustomerData: Partial<Customer> = {
            name: lead.customerName,
            source: lead.source,
        };
        customer = this.addCustomer(newCustomerData, registeredBy);
    }

    // Update lead with customerId and set status to converted
    lead.customerId = customer.id;
    this.updateLeadStatus(lead.id, 'Converted');
  }
  
  addCustomerPreference(customerId: number, preference: string): void {
    const customer = this.customers.find(c => c.id === customerId);
    if (customer && preference.trim() && !customer.preferences.includes(preference.trim())) {
      customer.preferences = [...customer.preferences, preference.trim()];
      this._customers.set([...this.customers]);
    }
  }

  removeCustomerPreference(customerId: number, preference: string): void {
    const customer = this.customers.find(c => c.id === customerId);
    if (customer) {
      customer.preferences = customer.preferences.filter(p => p !== preference);
      this._customers.set([...this.customers]);
    }
  }

  // --- Feedback System Methods ---

  getFeedbackFormById(formId: number): FeedbackForm | undefined {
    return this.getFeedbackForms().find(f => f.id === formId);
  }

  getFeedbackResponsesForCustomer(customerId: number): FeedbackResponse[] {
    return this.getFeedbackResponses().filter(r => r.customerId === customerId);
  }

  getFeedbackResponseForTrip(tripId: number): FeedbackResponse | undefined {
    return this.getFeedbackResponses().find(r => r.tripId === tripId);
  }

  createPendingFeedback(tripId: number, formId: number): void {
    const trip = this.getTrips().find(t => t.id === tripId);
    if (!trip) return;

    const newId = this.feedbackResponses.length > 0 ? Math.max(...this.feedbackResponses.map(r => r.id)) + 1 : 1;
    const newResponse: FeedbackResponse = {
      id: newId,
      tripId: tripId,
      customerId: trip.customerId,
      formId: formId,
      status: 'Pending',
      answers: []
    };
    this.feedbackResponses.push(newResponse);
    this.getFeedbackResponses.set([...this.feedbackResponses]);
  }
  
  submitFeedback(responseId: number, answers: FeedbackAnswer[]): void {
    const response = this.feedbackResponses.find(r => r.id === responseId);
    if (response) {
      response.answers = answers;
      response.status = 'Completed';
      response.submittedDate = new Date().toISOString().split('T')[0];
      this.getFeedbackResponses.set([...this.feedbackResponses]);
    }
  }

  addFeedbackForm(form: Omit<FeedbackForm, 'id' | 'questions'>): FeedbackForm {
    const newId = this.feedbackForms.length > 0 ? Math.max(...this.feedbackForms.map(f => f.id)) + 1 : 1;
    const newForm: FeedbackForm = {
      ...form,
      id: newId,
      questions: []
    };
    this.feedbackForms.push(newForm);
    this.getFeedbackForms.set([...this.feedbackForms]);
    return newForm;
  }

  addQuestionToForm(formId: number, question: Omit<FeedbackQuestion, 'id'>): void {
    const form = this.feedbackForms.find(f => f.id === formId);
    if (form) {
      const maxQuestionId = Math.max(...this.feedbackForms.flatMap(f => f.questions).map(q => q.id), 0);
      const newQuestion: FeedbackQuestion = {
        ...question,
        id: maxQuestionId + 1
      };
      form.questions.push(newQuestion);
      this.getFeedbackForms.set([...this.feedbackForms]);
    }
  }

  updateQuestionInForm(formId: number, updatedQuestion: FeedbackQuestion): void {
    const form = this.feedbackForms.find(f => f.id === formId);
    if (form) {
      const questionIndex = form.questions.findIndex(q => q.id === updatedQuestion.id);
      if (questionIndex > -1) {
        form.questions[questionIndex] = updatedQuestion;
        this.getFeedbackForms.set([...this.feedbackForms]);
      }
    }
  }

  removeQuestionFromForm(formId: number, questionId: number): void {
    const form = this.feedbackForms.find(f => f.id === formId);
    if (form) {
      form.questions = form.questions.filter(q => q.id !== questionId);
      this.getFeedbackForms.set([...this.feedbackForms]);
    }
  }

  removeFeedbackForm(formId: number): void {
    this.feedbackForms = this.feedbackForms.filter(f => f.id !== formId);
    this.getFeedbackForms.set([...this.feedbackForms]);
  }

  updateContractData(tripId: number, dataToUpdate: { [key: string]: any }): void {
    this._trips.update(trips => {
      return trips.map(trip => {
        if (trip.id === tripId) {
          const updatedTrip = { ...trip };
          const updatedCustomerData: { [key: string]: any } = {};

          if (!updatedTrip.customContractData) {
            updatedTrip.customContractData = {};
          }

          for (const key in dataToUpdate) {
            if (key.startsWith('customer.')) {
              const customerField = key.split('.')[1] as keyof Customer;
              updatedCustomerData[customerField] = dataToUpdate[key];
            } else if (key.startsWith('custom.')) {
              const customField = key.split('.')[1];
              updatedTrip.customContractData![customField] = dataToUpdate[key];
            }
          }
          
          if (Object.keys(updatedCustomerData).length > 0) {
            this._customers.update(customers => {
              return customers.map(c => {
                if (c.id === updatedTrip.customerId) {
                  return { ...c, ...updatedCustomerData };
                }
                return c;
              });
            });
          }
          return updatedTrip;
        }
        return trip;
      });
    });
  }

  // --- Referral System Methods ---

  addReferral(referralData: Omit<Referral, 'id' | 'date' | 'notes' | 'attachments' | 'status' | 'toUser' | 'fromUser'>, toUser: string, fromUser: string): Referral {
    const newReferral: Referral = {
      ...referralData,
      id: this.nextReferralId++,
      toUser: toUser,
      fromUser: fromUser,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending',
      notes: [],
      attachments: [],
    };
    this.referrals.push(newReferral);
    this.getReferrals.set([...this.referrals]);
    return newReferral;
  }

  updateReferralStatus(referralId: number, status: Referral['status']): void {
    const referral = this.referrals.find(r => r.id === referralId);
    if (referral) {
      referral.status = status;
      this.getReferrals.set([...this.referrals]);
    }
  }

  addNoteToReferral(referralId: number, noteContent: string, author: string): void {
    const referral = this.referrals.find(r => r.id === referralId);
    if (referral) {
      const newNote: ReferralNote = {
        id: this.nextNoteId++,
        author: author,
        date: new Date().toLocaleString('fa-IR'),
        content: noteContent
      };
      referral.notes.push(newNote);
      this.getReferrals.set([...this.referrals]);
    }
  }

  addAttachmentToReferral(referralId: number, fileName: string, uploader: string): void {
    const referral = this.referrals.find(r => r.id === referralId);
    if (referral) {
      const newAttachment: ReferralAttachment = {
        id: this.nextAttachmentId++,
        fileName: fileName,
        url: '#', // Mock URL
        uploadedBy: uploader,
        uploadDate: new Date().toISOString().split('T')[0]
      };
      referral.attachments.push(newAttachment);
      this.getReferrals.set([...this.referrals]);
    }
  }
}