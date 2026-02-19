
import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CrmService } from '../../core/services/crm.service';
import { SettingsService } from '../../core/services/settings.service';
import { FeedbackForm, FeedbackFormType, FeedbackQuestion, FeedbackChannelSettings } from '../../core/models/crm.models';

@Component({
  selector: 'app-feedback-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './feedback-settings.component.html',
  styleUrls: ['./feedback-settings.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeedbackSettingsComponent {
  crmService = inject(CrmService);
  settingsService = inject(SettingsService);
  fb = inject(FormBuilder);

  forms = this.crmService.getFeedbackForms;
  feedbackChannels = this.settingsService.feedbackChannelSettings;
  selectedFormId = signal<number | null>(null);
  editingQuestionId = signal<number | null>(null);

  selectedForm = computed(() => {
    const id = this.selectedFormId();
    if (!id) return null;
    return this.forms().find(f => f.id === id) ?? null;
  });

  newForm = this.fb.group({
    title: ['', Validators.required],
    type: ['ExternalTour' as FeedbackFormType, Validators.required],
  });

  newQuestionForm = this.fb.group({
    text: ['', Validators.required],
    type: ['Rating' as FeedbackQuestion['type'], Validators.required],
  });

  editQuestionForm = this.fb.group({
    text: ['', Validators.required],
    type: ['Rating' as FeedbackQuestion['type'], Validators.required],
  });

  selectForm(formId: number): void {
    this.selectedFormId.set(formId);
    this.editingQuestionId.set(null); // Reset editing state
  }

  addForm(): void {
    if (this.newForm.valid) {
      const { title, type } = this.newForm.value;
      if (title && type) {
        this.crmService.addFeedbackForm({ title, type });
        this.newForm.reset({ type: 'ExternalTour' });
      }
    }
  }
  
  removeForm(formId: number): void {
    if (confirm('آیا از حذف این فرم مطمئن هستید؟ این کار بازخوردهای ثبت شده را حذف نمی‌کند.')) {
        if(this.selectedFormId() === formId) {
            this.selectedFormId.set(null);
        }
        this.crmService.removeFeedbackForm(formId);
    }
  }

  addQuestion(): void {
    const formId = this.selectedFormId();
    if (this.newQuestionForm.valid && formId) {
      const { text, type } = this.newQuestionForm.value;
      if (text && type) {
        this.crmService.addQuestionToForm(formId, { text, type });
        this.newQuestionForm.reset({ type: 'Rating' });
      }
    }
  }

  startEditing(question: FeedbackQuestion): void {
    this.editingQuestionId.set(question.id);
    this.editQuestionForm.setValue({
      text: question.text,
      type: question.type,
    });
  }

  cancelEditing(): void {
    this.editingQuestionId.set(null);
  }

  saveEdit(): void {
    const formId = this.selectedFormId();
    const questionId = this.editingQuestionId();
    if (this.editQuestionForm.valid && formId && questionId) {
      const { text, type } = this.editQuestionForm.value;
      if (text && type) {
        const updatedQuestion: FeedbackQuestion = { id: questionId, text, type };
        this.crmService.updateQuestionInForm(formId, updatedQuestion);
        this.cancelEditing();
      }
    }
  }
  
  removeQuestion(questionId: number): void {
    const formId = this.selectedFormId();
    if (formId && confirm('آیا از حذف این سوال مطمئن هستید؟')) {
      this.crmService.removeQuestionFromForm(formId, questionId);
      if (this.editingQuestionId() === questionId) {
        this.cancelEditing();
      }
    }
  }

  toggleChannelSetting(channel: keyof FeedbackChannelSettings, event: Event): void {
    const isEnabled = (event.target as HTMLInputElement).checked;
    this.settingsService.updateFeedbackChannelSetting(channel, isEnabled);
  }
}
