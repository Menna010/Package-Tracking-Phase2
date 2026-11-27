
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  provideHttpClient
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { provideRouter } from '@angular/router';
import { AssignedOrders } from './assigned-orders';

describe('AssignedOrders', () => {
  let component: AssignedOrders;
  let fixture: ComponentFixture<AssignedOrders>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssignedOrders],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);

    fixture = TestBed.createComponent(AssignedOrders);
    component = fixture.componentInstance;

    // Start the component and its initial assignments request.
    fixture.detectChanges();

    const request = httpMock.expectOne('/api/assignments/courier');

    expect(request.request.method).toBe('GET');

    request.flush({
      success: true,
      message: 'Assignments retrieved successfully',
      count: 0,
      assignments: []
    });

    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
