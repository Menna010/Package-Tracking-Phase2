
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import {
  provideHttpClient
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { OrderDetails } from './order-details';

describe('OrderDetails', () => {
  let component: OrderDetails;
  let fixture: ComponentFixture<OrderDetails>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderDetails],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({
                id: 'test-order-id'
              })
            }
          }
        }
      ]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);

    fixture = TestBed.createComponent(OrderDetails);
    component = fixture.componentInstance;

    // Start the component and its initial order request.
    fixture.detectChanges();

    const request = httpMock.expectOne('/api/orders/test-order-id');

    expect(request.request.method).toBe('GET');

    request.flush({
      success: true,
      message: 'Order retrieved successfully',
      data: {
        order_id: 'test-order-id',
        customer_id: 'test-customer-id',
        order_status: 'PENDING',
        created_at: '2026-11-06T08:00:00.000Z',
        pickup_location: 'Cairo University',
        dropoff_location: 'Giza Square',
        receiver_name: 'Test Receiver',
        receiver_phone: '01012345678',
        package_description: 'Test package',
        package_type: 'BOX',
        special_handling: false,
        delivery_date: '2026-11-07',
        delivery_time: '10:00',
        pickup_time: null,
        courier: null,
        assignment: null
      }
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
