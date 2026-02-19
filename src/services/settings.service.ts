
import { Injectable, signal } from '@angular/core';
import { KanbanStatus, ScoringRule, LoyaltyBadgeSetting, FormFieldSetting, ProfileTabSetting, CrmSettings, FeedbackChannelSettings, ContractFieldSetting, ContractTemplate } from '../models/crm.models';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  
  kanbanStatuses = signal<KanbanStatus[]>([
    { id: 1, name: 'New', color: 'blue', isTerminal: false },
    { id: 2, name: 'Contacted', color: 'yellow', isTerminal: false },
    { id: 3, name: 'Qualified', color: 'purple', isTerminal: false },
    { id: 4, name: 'Converted', color: 'green', isTerminal: true },
    { id: 5, name: 'Lost', color: 'red', isTerminal: true },
  ]);

  statusActionMap: { [key: string]: string } = {
    'New': 'تماس گرفتم',
    'Contacted': 'مشتری احتمالی'
  };

  scoringRules = signal<ScoringRule[]>([
    { id: 1, description: 'تماس تلفنی ورودی', points: 50, condition: { type: 'source', value: 'Phone' } },
    { id: 2, description: 'سابقه خرید قبلی', points: 5, condition: { type: 'previousPurchase' } },
    { id: 3, description: 'ورودی از اینستاگرام', points: 15, condition: { type: 'source', value: 'Instagram' } },
  ]);

  loyaltyBadgeSettings = signal<LoyaltyBadgeSetting[]>([
    { id: 1, name: 'مسافر برنزی', color: 'orange', conditionType: 'minTrips', conditionValue: 1 },
    { id: 2, name: 'مسافر نقره‌ای', color: 'gray', conditionType: 'minTrips', conditionValue: 3 },
    { id: 3, name: 'مسافر طلایی', color: 'yellow', conditionType: 'minTrips', conditionValue: 5 },
    { id: 4, name: 'مشتری پر خرج', color: 'green', conditionType: 'minAnnualPurchase', conditionValue: 5000 },
    { id: 5, name: 'همراه همیشگی', color: 'blue', conditionType: 'minContacts', conditionValue: 5 },
  ]);

  customerFormFieldSettings = signal<FormFieldSetting[]>([
      { fieldId: 'nationalId', label: 'کد ملی', isRequired: false },
      { fieldId: 'birthDate', label: 'تاریخ تولد', isRequired: false },
      { fieldId: 'source', label: 'نحوه آشنایی', isRequired: true },
  ]);
  
  customerProfileTabs = signal<ProfileTabSetting[]>([
      { tabId: 'travel', label: 'سوابق سفر', isVisible: true, order: 1 },
      { tabId: 'contact', label: 'سوابق تماس', isVisible: true, order: 2 },
      { tabId: 'identity', label: 'اطلاعات هویتی', isVisible: true, order: 3 },
      { tabId: 'financial', label: 'مالی', isVisible: false, order: 4 },
      { tabId: 'analysis', label: 'آنالیز', isVisible: true, order: 5 },
      { tabId: 'feedback', label: 'بازخوردها', isVisible: true, order: 6 },
  ]);
  
  crmSettings = signal<CrmSettings>({
      agencyName: 'آژانس هوشمند',
      agencyLogo: 'https://tailwindui.com/img/logos/mark.svg?color=indigo&shade=500', // A default logo
      sidebarColor: '#111827', // dark:bg-gray-900
      backgroundColor: '#f3f4f6', // bg-gray-100
      primaryColor: '#4f46e5', // bg-indigo-600
  });
  
  feedbackChannelSettings = signal<FeedbackChannelSettings>({
    whatsapp: true,
    sms: true,
    phone: true,
  });
  
  contractTemplates = signal<ContractTemplate[]>([
    {
      id: 1,
      name: 'قرارداد استاندارد تور',
      content: `<p><strong>قرارداد خدمات مسافرتی</strong></p><p><br></p><p>این قرارداد در تاریخ {{currentDate}} بین آژانس مسافرتی <strong>{{agencyName}}</strong> و مسافر محترم، آقای/خانم <strong>{{customer.name}}</strong> به کد ملی {{customer.nationalId}} منعقد می‌گردد.</p><p><br></p><p><strong>موضوع قرارداد:</strong></p><p>ارائه خدمات مسافرتی برای سفر "{{trip.tripName}}" به مقصد {{trip.destination}} از تاریخ {{trip.startDate}} تا {{trip.endDate}}.</p><p>تعداد مسافرین: {{custom.pax}} نفر</p><p><br></p><p><strong>مبلغ کل قرارداد:</strong></p><p>مبلغ کل قرارداد برابر است با {{trip.totalPricePrimary}} {{trip.currencyPrimary}} و {{trip.totalPriceSecondary}} {{trip.currencySecondary}}.</p><p><br></p><p><strong>تعهدات طرفین:</strong></p><ul><li>آژانس متعهد به ارائه کلیه خدمات ذکر شده در پکیج تور می‌باشد.</li><li>مسافر متعهد به پرداخت به موقع هزینه‌ها و ارائه مدارک مورد نیاز می‌باشد.</li></ul><p><br></p><p><strong>امضا طرفین:</strong></p><p><br></p><p>_________________________</p><p>{{agencyName}}</p><p><br></p><p>_________________________</p><p>{{customer.name}}</p>`
    },
    {
      id: 2,
      name: 'قرارداد خدمات ویزا',
      content: `<h2><strong>قرارداد ارائه خدمات اخذ ویزا</strong></h2><p><strong>تاریخ:</strong> {{currentDate}}</p><p><strong>آژانس:</strong> {{agencyName}}</p><p><strong>متقاضی:</strong> {{customer.name}}</p><p><br></p><p><strong>موضوع قرارداد:</strong></p><p>انجام خدمات اداری و مشاوره جهت اخذ ویزا برای کشور {{trip.destination}}.</p><p><br></p><p><strong>هزینه خدمات:</strong></p><p>مبلغ {{trip.totalPricePrimary}} {{trip.currencyPrimary}} بابت هزینه خدمات ویزا دریافت می‌گردد.</p><p><br></p><p><strong>تعهدات:</strong></p><ul><li>آژانس متعهد به ارائه مشاوره صحیح و انجام امور اداری در زمان مقرر است.</li><li>متقاضی متعهد به ارائه مدارک صحیح و کامل می‌باشد.</li><li>این قرارداد تضمینی برای صدور قطعی ویزا از طرف سفارتخانه نمی‌باشد.</li></ul><p><br></p><p><strong>امضای متقاضی:</strong></p><p>_________________________</p><p>{{customer.name}}</p>`
    }
  ]);

  contractFields = signal<ContractFieldSetting[]>([
    { id: 1, label: 'تعداد مسافر', type: 'number', placeholderKey: 'custom.pax', required: true },
    { id: 2, label: 'تلفن اضطراری', type: 'text', placeholderKey: 'custom.emergencyContact', required: false },
  ]);


  private nextStatusId = this.kanbanStatuses().length + 1;
  private nextRuleId = this.scoringRules().length + 1;
  private nextBadgeId = this.loyaltyBadgeSettings().length + 1;
  private nextContractFieldId = 3;
  private nextContractTemplateId = 3;

  addKanbanStatus(name: string): void {
    const colors = ['blue', 'yellow', 'purple', 'green', 'red', 'indigo', 'pink', 'gray'];
    const newStatus: KanbanStatus = {
      id: this.nextStatusId++,
      name: name.trim(),
      color: colors[this.kanbanStatuses().length % colors.length], // Cycle through colors
      isTerminal: false,
    };
    
    // Insert before "Converted"
    const convertedIndex = this.kanbanStatuses().findIndex(s => s.name === 'Converted');
    if (convertedIndex !== -1) {
        const statuses = [...this.kanbanStatuses()];
        statuses.splice(convertedIndex, 0, newStatus);
        this.kanbanStatuses.set(statuses);
    } else {
        this.kanbanStatuses.update(statuses => [...statuses, newStatus]);
    }
  }

  removeKanbanStatus(statusId: number): void {
    this.kanbanStatuses.update(statuses => statuses.filter(s => s.id !== statusId));
  }
  
  addScoringRule(rule: Omit<ScoringRule, 'id'>): void {
      const newRule: ScoringRule = {
        ...rule,
        id: this.nextRuleId++,
      };
      this.scoringRules.update(rules => [...rules, newRule]);
  }

  removeScoringRule(ruleId: number): void {
    this.scoringRules.update(rules => rules.filter(r => r.id !== ruleId));
  }

  addLoyaltyBadge(badge: Omit<LoyaltyBadgeSetting, 'id'>): void {
      const newBadge: LoyaltyBadgeSetting = {
          ...badge,
          id: this.nextBadgeId++,
      };
      this.loyaltyBadgeSettings.update(badges => [...badges, newBadge]);
  }

  removeLoyaltyBadge(badgeId: number): void {
      this.loyaltyBadgeSettings.update(badges => badges.filter(l => l.id !== badgeId));
  }
  
  updateFormFieldRequired(fieldId: FormFieldSetting['fieldId'], isRequired: boolean): void {
      this.customerFormFieldSettings.update(settings =>
          settings.map(s => s.fieldId === fieldId ? { ...s, isRequired } : s)
      );
  }

  updateProfileTabs(updatedTabs: ProfileTabSetting[]): void {
      this.customerProfileTabs.set(updatedTabs);
  }

  updateCrmSettings(newSettings: Partial<CrmSettings>): void {
    this.crmSettings.update(current => ({ ...current, ...newSettings }));
  }

  updateFeedbackChannelSetting(channel: keyof FeedbackChannelSettings, isEnabled: boolean): void {
    this.feedbackChannelSettings.update(settings => ({
      ...settings,
      [channel]: isEnabled,
    }));
  }

  updateContractTemplate(updatedTemplate: ContractTemplate): void {
    this.contractTemplates.update(templates => 
      templates.map(t => t.id === updatedTemplate.id ? updatedTemplate : t)
    );
  }
  
  addContractTemplate(name: string): ContractTemplate {
    const newTemplate: ContractTemplate = {
      id: this.nextContractTemplateId++,
      name: name,
      content: `<h2>قرارداد جدید برای ${name}</h2><p>لطفا محتوای این قالب را ویرایش کنید.</p>`
    };
    this.contractTemplates.update(templates => [...templates, newTemplate]);
    return newTemplate;
  }

  removeContractTemplate(templateId: number): void {
    this.contractTemplates.update(templates => templates.filter(t => t.id !== templateId));
  }

  addContractField(field: Omit<ContractFieldSetting, 'id'>): void {
    const newField: ContractFieldSetting = {
      ...field,
      id: this.nextContractFieldId++,
    };
    this.contractFields.update(fields => [...fields, newField]);
  }

  removeContractField(fieldId: number): void {
    this.contractFields.update(fields => fields.filter(f => f.id !== fieldId));
  }
}
