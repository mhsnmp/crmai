
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MainLayoutComponent } from './components/layout/main-layout.component';

@Component({
  selector: 'app-root',
  template: `
    <app-main-layout />
  `,
  imports: [MainLayoutComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
