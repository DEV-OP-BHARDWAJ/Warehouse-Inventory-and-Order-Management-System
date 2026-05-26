import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

import { SupplierfeedbackComponent } from './supplier-feedback.component';

describe('SupplierfeedbackComponent', () => {
  let component: SupplierfeedbackComponent;
  let fixture: ComponentFixture<SupplierfeedbackComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupplierfeedbackComponent, HttpClientTestingModule],
      providers: [
        provideRouter([]),
        // Stub ActivatedRoute so ngOnInit doesn't blow up on missing params
        {
          provide: ActivatedRoute,
          useValue: { params: of({ supplierid: 'test-supplier' }) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplierfeedbackComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
