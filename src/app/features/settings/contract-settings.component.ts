
import { Component, ChangeDetectionStrategy, inject, signal, effect, computed, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { SettingsService } from '../../core/services/settings.service';
import { ContractFieldSetting, ContractTemplate } from '../../core/models/crm.models';

declare var Quill: any;

@Component({
  selector: 'app-contract-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './contract-settings.component.html',
  styleUrls: ['./contract-settings.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContractSettingsComponent implements AfterViewInit {
  settingsService = inject(SettingsService);
  fb = inject(FormBuilder);

  @ViewChild('editorContainer') editorContainer!: ElementRef;
  private quillEditor: any;

  templateContent = signal('');
  saveStatus = signal<'idle' | 'saving' | 'saved'>('idle');
  
  templates = this.settingsService.contractTemplates;
  selectedTemplateId = signal<number | null>(null);

  newTemplateName = signal('');
  newFieldForm = this.fb.group({
    label: ['', Validators.required],
    type: ['text' as ContractFieldSetting['type'], Validators.required],
    key: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9_]+$/)]],
    required: [false]
  });

  selectedTemplate = computed(() => {
    const id = this.selectedTemplateId();
    if (!id) return null;
    return this.templates().find(t => t.id === id) || null;
  });

  standardPlaceholders = [
    { key: '{{agencyName}}', description: 'نام آژانس' },
    { key: '{{currentDate}}', description: 'تاریخ روز' },
    { key: '{{customer.name}}', description: 'نام مسافر' },
    { key: '{{customer.nationalId}}', description: 'کد ملی مسافر' },
    { key: '{{customer.phone}}', description: 'تلفن مسافر' },
    { key: '{{trip.tripName}}', description: 'نام تور' },
    { key: '{{trip.destination}}', description: 'مقصد' },
    { key: '{{trip.startDate}}', description: 'تاریخ شروع' },
    { key: '{{trip.endDate}}', description: 'تاریخ پایان' },
    { key: '{{trip.totalPricePrimary}}', description: 'مبلغ ارزی' },
    { key: '{{trip.currencyPrimary}}', description: 'واحد پول ارزی' },
    { key: '{{trip.totalPriceSecondary}}', description: 'مبلغ ریالی' },
    { key: '{{trip.currencySecondary}}', description: 'واحد پول ریالی' },
  ];
  
  customFields = this.settingsService.contractFields;

  allPlaceholders = computed(() => {
    const custom = this.customFields().map(f => ({
        key: `{{${f.placeholderKey}}}`,
        description: f.label
    }));
    return [...this.standardPlaceholders, ...custom];
  });

  constructor() {
    effect(() => {
        const templates = this.templates();
        if (templates.length > 0 && this.selectedTemplateId() === null) {
            this.selectTemplate(templates[0].id);
        }
        if (templates.length === 0 && this.selectedTemplateId() !== null) {
            this.selectedTemplateId.set(null);
        }
    }, { allowSignalWrites: true });
  }

  ngAfterViewInit(): void {
    if (this.selectedTemplateId()) {
      this.initializeQuillEditor();
    }
  }

  initializeQuillEditor(): void {
    if (this.quillEditor || !this.editorContainer?.nativeElement) return;

    const toolbarOptions = [
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'header': [1, 2, 3, false] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'align': [] }],
      ['link'],
      ['clean']
    ];

    this.quillEditor = new Quill(this.editorContainer.nativeElement, {
      modules: { toolbar: toolbarOptions },
      theme: 'snow'
    });

    this.quillEditor.root.innerHTML = this.templateContent();
    this.quillEditor.on('text-change', () => {
      this.templateContent.set(this.quillEditor.root.innerHTML);
      if (this.saveStatus() === 'saved') {
        this.saveStatus.set('idle');
      }
    });
  }

  selectTemplate(id: number): void {
    this.selectedTemplateId.set(id);
    const content = this.selectedTemplate()?.content || '';
    this.templateContent.set(content);
    
    if (this.quillEditor) {
      this.quillEditor.root.innerHTML = content;
    } else {
      // If editor isn't initialized yet, try initializing it now
      setTimeout(() => this.initializeQuillEditor(), 0);
    }
  }

  saveTemplate(): void {
    const template = this.selectedTemplate();
    if (!template || !this.quillEditor) return;

    this.saveStatus.set('saving');
    this.settingsService.updateContractTemplate({
        ...template,
        content: this.quillEditor.root.innerHTML
    });
    setTimeout(() => {
      this.saveStatus.set('saved');
      setTimeout(() => this.saveStatus.set('idle'), 2000);
    }, 500);
  }

  addTemplate(): void {
    const name = this.newTemplateName().trim();
    if (name) {
      const newTemplate = this.settingsService.addContractTemplate(name);
      this.selectTemplate(newTemplate.id);
      this.newTemplateName.set('');
    }
  }

  removeTemplate(templateId: number): void {
    if (confirm('آیا از حذف این قالب قرارداد مطمئن هستید؟')) {
        this.settingsService.removeContractTemplate(templateId);
        if (this.selectedTemplateId() === templateId) {
            this.selectedTemplateId.set(null);
            this.templateContent.set('');
            this.quillEditor = null;
        }
    }
  }

  addField(): void {
    if (this.newFieldForm.valid) {
      const { label, type, key, required } = this.newFieldForm.value;
      if (label && type && key) {
        this.settingsService.addContractField({
          label,
          type,
          placeholderKey: `custom.${key}`,
          required: required || false
        });
        this.newFieldForm.reset({ type: 'text', required: false });
      }
    }
  }

  removeField(fieldId: number): void {
    this.settingsService.removeContractField(fieldId);
  }
}
