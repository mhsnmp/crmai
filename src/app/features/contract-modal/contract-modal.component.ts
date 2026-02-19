
import { Component, ChangeDetectionStrategy, input, output, computed, inject, signal, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Trip, Customer, ContractFieldSetting } from '../../core/models/crm.models';
import { CrmService } from '../../core/services/crm.service';
import { SettingsService } from '../../core/services/settings.service';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

declare var html2pdf: any;

interface MissingField extends ContractFieldSetting {
    key: string; // The full key path e.g. customer.nationalId
}

@Component({
  selector: 'app-contract-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './contract-modal.component.html',
  styleUrls: ['./contract-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContractModalComponent implements OnInit {
  crmService = inject(CrmService);
  settingsService = inject(SettingsService);
  fb = inject(FormBuilder);

  trip = input.required<Trip>();
  close = output<void>();
  
  missingFieldsForm!: FormGroup;
  missingFields = signal<MissingField[]>([]);

  templates = this.settingsService.contractTemplates;
  selectedTemplateId = signal<number | null>(null);

  customer = computed<Customer | undefined>(() => {
    return this.crmService.getCustomers().find(c => c.id === this.trip().customerId);
  });
  
  constructor() {
     effect(() => {
        this.checkForMissingFields();
     });
  }

  ngOnInit(): void {
    this.missingFieldsForm = this.fb.group({});
    if (this.templates().length > 0) {
        this.selectedTemplateId.set(this.templates()[0].id);
    }
  }

  private getValueFromPath(obj: any, path: string): any {
    if (!path) return null;
    return path.split('.').reduce((o, k) => (o && o[k] !== undefined) ? o[k] : null, obj);
  }

  private checkForMissingFields(): void {
    const template = this.templates().find(t => t.id === this.selectedTemplateId())?.content;
    if (!template) {
        this.missingFields.set([]);
        this.missingFieldsForm = this.fb.group({});
        return;
    }

    const placeholders = [...template.matchAll(/{{(.*?)}}/g)].map(m => m[1]);
    const uniquePlaceholders = [...new Set(placeholders)];
    
    const missing: MissingField[] = [];
    const formControls: { [key: string]: any } = {};
    const dataContext = {
      customer: this.customer(),
      trip: this.trip(),
      custom: this.trip().customContractData,
    };
    
    const allFields: { key: string, label: string, type: ContractFieldSetting['type'], required: boolean }[] = [
      ...this.settingsService.contractFields().map(f => ({ key: f.placeholderKey, label: f.label, type: f.type, required: f.required })),
      { key: 'customer.nationalId', label: 'کد ملی مسافر', type: 'text', required: true },
      { key: 'customer.phone', label: 'تلفن مسافر', type: 'text', required: true },
    ];

    uniquePlaceholders.forEach(key => {
      const value = this.getValueFromPath(dataContext, key);
      if (value === null || value === undefined || value === '') {
        const fieldDef = allFields.find(f => f.key === key);
        if (fieldDef) {
           const fieldToAdd = {
               ...fieldDef,
               id: missing.length + 1, // temporary id
               placeholderKey: fieldDef.key.replace('custom.', '')
           } as MissingField;

           missing.push(fieldToAdd);
           formControls[key] = [null, fieldDef.required ? Validators.required : null];
        }
      }
    });

    this.missingFields.set(missing);
    this.missingFieldsForm = this.fb.group(formControls);
  }

  generatedContract = computed(() => {
    const selectedTemplate = this.templates().find(t => t.id === this.selectedTemplateId());
    if (!selectedTemplate) return 'لطفا یک قالب قرارداد انتخاب کنید.';
    
    let template = selectedTemplate.content;
    const tripData = this.trip();
    const customerData = this.customer();
    const agencyName = this.settingsService.crmSettings().agencyName;
    const filledData = this.missingFieldsForm.value;
    
    if (!customerData) {
      return 'خطا: اطلاعات مشتری یافت نشد.';
    }

    const today = new Date().toLocaleDateString('fa-IR-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' });

    const replacements = {
      '{{agencyName}}': agencyName,
      '{{customer.name}}': customerData.name,
      '{{customer.nationalId}}': customerData.nationalId || filledData['customer.nationalId'] || '',
      '{{customer.phone}}': customerData.phone || filledData['customer.phone'] || '',
      '{{trip.tripName}}': tripData.tripName,
      '{{trip.destination}}': tripData.destination,
      '{{trip.startDate}}': tripData.startDate,
      '{{trip.endDate}}': tripData.endDate,
      '{{trip.totalPricePrimary}}': tripData.financials.totalPricePrimary.toLocaleString(),
      '{{trip.currencyPrimary}}': tripData.financials.currencyPrimary,
      '{{trip.totalPriceSecondary}}': tripData.financials.totalPriceSecondary > 0 ? tripData.financials.totalPriceSecondary.toLocaleString() : '0',
      '{{trip.currencySecondary}}': tripData.financials.currencySecondary,
      '{{currentDate}}': today,
    };
    
    // Replace standard placeholders
    for (const [key, value] of Object.entries(replacements)) {
      template = template.replace(new RegExp(key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'g'), value);
    }
    
    // Replace custom placeholders from trip data or form
    this.settingsService.contractFields().forEach(field => {
      const key = `{{${field.placeholderKey}}}`;
      const value = this.getValueFromPath(tripData.customContractData, field.placeholderKey.replace('custom.', '')) 
                    || filledData[field.placeholderKey] 
                    || '';
      template = template.replace(new RegExp(key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'g'), value);
    });

    return template;
  });

  downloadPdf(): void {
    if (this.missingFieldsForm.invalid) {
        this.missingFieldsForm.markAllAsTouched();
        return;
    }
    // Persist the newly entered data before generating PDF
    this.crmService.updateContractData(this.trip().id, this.missingFieldsForm.value);

    // Allow a moment for the computed signal to update with new data
    setTimeout(() => {
      const printableContent = this.generatedContract();
      
      // Create a temporary, hidden element for PDF generation to ensure clean styling
      const printElement = document.createElement('div');
      printElement.style.position = 'absolute';
      printElement.style.left = '-9999px';
      printElement.style.width = '210mm'; // A4 width
      printElement.innerHTML = `<div class="p-8"><div class="prose prose-sm max-w-none font-[Vazirmatn]">${printableContent}</div></div>`;
      document.body.appendChild(printElement);

      const customerName = this.customer()?.name.replace(/\s/g, '_') || 'customer';
      const tripName = this.trip().tripName.replace(/\s/g, '_');
      
      const options = {
        margin:       0.5,
        filename:     `Contract-${customerName}-${tripName}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' },
        pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] }
      };

      html2pdf().from(printElement).set(options).save().then(() => {
        // Clean up the temporary element
        document.body.removeChild(printElement);
      });
    }, 100);
  }

  closeModal(): void {
    this.close.emit();
  }
}
