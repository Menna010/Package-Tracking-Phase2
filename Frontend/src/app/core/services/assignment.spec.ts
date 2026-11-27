
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { AssignmentService } from './assignment';

describe('AssignmentService', () => {
  let service: AssignmentService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });

    service = TestBed.inject(AssignmentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
