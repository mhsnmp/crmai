
export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string;
  preferences: string[];
  travelHistory: number; // number of past trips
  nationalId?: string;
  birthDate?: string; // YYYY-MM-DD
  source?: 'Website' | 'Instagram' | 'WhatsApp' | 'Walk-in' | 'Friend' | 'Other';
  registeredDate: string; // YYYY-MM-DD
  registeredBy: string; // Employee name
}

export interface Document {
  id: number;
  type: 'Passport' | 'Visa' | 'Ticket' | 'Contract';
  fileName: string;
  issueDate: string; // YYYY-MM-DD
  expiryDate?: string; // YYYY-MM-DD for passport/visa
  url: string; // link to the document
}

export interface Payment {
  id: number;
  date: string; // YYYY-MM-DD
  amount: number;
  currency: 'IRR' | 'USD' | 'EUR';
  method: 'Cash' | 'Card' | 'Transfer' | 'Check';
  description?: string; // e.g., "Check number 12345"
}

export interface Financials {
  // Total price of the tour
  totalPricePrimary: number;
  currencyPrimary: 'USD' | 'EUR';
  totalPriceSecondary: number;
  currencySecondary: 'IRR';
  payments: Payment[];
}

export interface TourComponent {
  id: number;
  type: 'Flight' | 'Hotel' | 'Service';
  name: string; // e.g., "Turkish Airlines TK879", "Hilton Bosphorus", "VIP Airport Transfer"
  description: string; // e.g., "Economy Class, IST-DXB", "Double Room, Sea View", "Mercedes Vito for up to 6 people"
  supplier: string; // e.g., "Turkish Airlines", "Hilton", "Local Transfer Co."
  cost: number;
  currency: 'IRR' | 'USD' | 'EUR';
}

export interface Trip {
  id: number;
  customerId: number;
  tripName: string;
  destination: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status: 'Lead' | 'Booked' | 'In Progress' | 'Completed' | 'Cancelled';
  documents: Document[];
  financials: Financials;
  components: TourComponent[]; // For building packages
  createdBy: string; // Employee who created the trip
  customContractData?: { [key: string]: string | number | Date };
}

export type LeadStatus = string;

export interface Lead {
  id: number;
  customerName: string;
  customerId?: number;
  source: 'Website' | 'Instagram' | 'WhatsApp' | 'Walk-in';
  destinationInterest: string;
  score: number; // 0-100
  lastContacted: string; // YYYY-MM-DD
  status: LeadStatus;
  assignedTo: string; // Employee name
}

export interface ContactLog {
  id: number;
  customerId: number;
  date: string; // YYYY-MM-DD
  type: 'Call' | 'Email' | 'Meeting' | 'Note';
  summary: string;
  employee: string;
}

// Feedback System Models
export interface FeedbackQuestion {
  id: number;
  text: string;
  type: 'Rating' | 'Text'; // Rating (1-5), Open-ended text
}

export type FeedbackFormType = 'ExternalTour' | 'InternalTour' | 'Visa';

export interface FeedbackForm {
  id: number;
  title: string;
  type: FeedbackFormType;
  questions: FeedbackQuestion[];
}

export interface FeedbackAnswer {
  questionId: number;
  value: number | string; // number for Rating, string for Text
}

export interface FeedbackResponse {
  id: number;
  tripId: number;
  customerId: number;
  formId: number;
  status: 'Pending' | 'Completed';
  submittedDate?: string; // YYYY-MM-DD
  answers: FeedbackAnswer[];
}


// Settings Models
export interface KanbanStatus {
  id: number;
  name: string;
  color: string;
  isTerminal: boolean; // e.g., Lost, Converted
}

export interface ScoringRule {
  id: number;
  description: string;
  points: number;
  condition: {
    type: 'source' | 'previousPurchase';
    value?: string;
  };
}

export type LoyaltyConditionType = 'minTrips' | 'minAnnualPurchase' | 'minContacts';

export interface LoyaltyBadgeSetting {
    id: number;
    name: string;
    color: string;
    conditionType: LoyaltyConditionType;
    conditionValue: number;
}


export interface FormFieldSetting {
    fieldId: 'nationalId' | 'birthDate' | 'source';
    label: string;
    isRequired: boolean;
}

export interface ProfileTabSetting {
    tabId: 'travel' | 'contact' | 'identity' | 'financial' | 'analysis' | 'feedback';
    label: string;
    isVisible: boolean;
    order: number;
}

export interface CrmSettings {
  agencyName: string;
  agencyLogo: string; // URL to logo
  sidebarColor: string;
  backgroundColor: string;
  primaryColor: string;
}

export interface FeedbackChannelSettings {
  whatsapp: boolean;
  sms: boolean;
  phone: boolean;
}

export interface ContractFieldSetting {
  id: number;
  label: string;
  type: 'text' | 'number' | 'date';
  placeholderKey: string; // e.g., {{custom.pax}}
  required: boolean;
}

export interface ContractTemplate {
  id: number;
  name: string;
  content: string;
}

// Referral System Models
export interface ReferralNote {
  id: number;
  author: string;
  date: string;
  content: string;
}

export interface ReferralAttachment {
  id: number;
  fileName: string;
  url: string;
  uploadedBy: string;
  uploadDate: string;
}

export interface Referral {
  id: number;
  fromUser: string;
  toUser: string;
  date: string;
  type: 'Customer' | 'Trip' | 'Task';
  subject: string;
  relatedId?: number;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Rejected';
  notes: ReferralNote[];
  attachments: ReferralAttachment[];
  initialNote: string;
}

// Personnel and Payroll Models
export interface Employee {
  id: number;
  name: string;
  title: string;
  department: 'Sales' | 'Operations' | 'Finance' | 'Management';
  hireDate: string; // YYYY-MM-DD
  status: 'Active' | 'On Leave' | 'Terminated';
  salaryType: 'Monthly' | 'Hourly';
  salaryAmount: number; // Base Salary
  currency: 'IRR' | 'USD';
  childrenCount: number;
  bankName: string;
  bankAccountNumber: string;
}

export interface PayrollRecord {
  employeeId: number;
  employeeName: string;
  baseSalary: number;
  housingAllowance: number;
  foodAllowance: number;
  childAllowance: number;
  grossSalary: number;
  socialSecurity: number;
  incomeTax: number;
  netSalary: number;
}

export interface PayrollRun {
  id: number;
  runDate: string; // YYYY-MM-DD
  period: string; // e.g., "July 2024"
  totalAmount: number;
  records: PayrollRecord[];
}

export interface PayrollSettings {
    housingAllowance: number;
    foodAllowance: number;
    childAllowance: number;
    socialSecurityRate: number; // Employee share, e.g., 0.07 for 7%
    socialSecurityCap: number;
}


// Accounting Models
export type TransactionType = 'Deposit' | 'Withdrawal';
export type IncomeCategory = 'فروش تور' | 'کارمزد ویزا' | 'سایر درآمدها';
export type ExpenseCategory = 'پرداخت به تامین‌کننده' | 'حقوق و دستمزد' | 'اجاره' | 'تبلیغات' | 'هزینه‌های جاری' | 'سایر هزینه‌ها';
export type TransactionCategory = IncomeCategory | ExpenseCategory;

export interface Transaction {
  id: number;
  date: string; // YYYY-MM-DD
  type: TransactionType;
  amount: number; // Always in IRR for consistency
  description: string;
  category: TransactionCategory;
  relatedTripId?: number;
  relatedCustomerId?: number;
}