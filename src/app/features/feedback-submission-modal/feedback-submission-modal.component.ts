
import { Component, ChangeDetectionStrategy, input, output, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { FeedbackForm, FeedbackResponse, FeedbackAnswer } from '../../core/models/crm.models';

@Component({
  selector: 'app-feedback-submission-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './feedback-submission-modal.component.html',
  styleUrls: ['./feedback-submission-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeedbackSubmissionModalComponent implements OnInit {
  fb = inject(FormBuilder);

  response = input.required<FeedbackResponse>();
  form = input.required<FeedbackForm>();
  
  close = output<void>();
  feedbackSubmitted = output<{ responseId: number, answers: FeedbackAnswer[] }>();

  feedbackForm!: FormGroup;

  ngOnInit(): void {
    const group: { [key: string]: FormControl } = {};
    this.form().questions.forEach(q => {
      group[q.id.toString()] = new FormControl(null, [Validators.required]);
    });
    this.feedbackForm = this.fb.group(group);
  }
  
  setRating(questionId: number, value: number): void {
    this.feedbackForm.get(questionId.toString())?.setValue(value);
  }

  submitForm(): void {
    if (this.feedbackForm.valid) {
      const answers: FeedbackAnswer[] = Object.keys(this.feedbackForm.value).map(questionIdStr => {
        const questionId = Number(questionIdStr);
        const value = this.feedbackForm.value[questionIdStr];
        return { questionId, value };
      });

      this.feedbackSubmitted.emit({
        responseId: this.response().id,
        answers: answers
      });
    }
  }

  closeModal(): void {
    this.close.emit();
  }
}
