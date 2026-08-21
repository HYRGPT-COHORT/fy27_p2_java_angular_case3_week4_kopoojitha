import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppDataService } from './app-data.service';

const API_URL = 'http://localhost:8080/api';

describe('AppDataService HTTP integration', () => {
  let service: AppDataService;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(AppDataService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('maps backend projectName and issue status values during initialization', async () => {
    const initialized = service.initialize();

    http.expectOne(`${API_URL}/users`).flush([]);
    http.expectOne(`${API_URL}/projects`).flush([
      { id: 2, projectName: 'E-Commerce Website', ownerId: 2, startDate: '2026-08-01', endDate: '2026-12-31', createdAt: '2026-08-13T15:43:19' }
    ]);
    http.expectOne(`${API_URL}/issues`).flush([
      { id: 3, summary: 'Login fails', projectId: 2, ownerId: 2, description: 'Users cannot log in', priority: 'HIGH', assigneeId: 4, status: 'IN_PROGRESS', comments: 'login', createdAt: '2026-08-12T17:41:06', updatedAt: '2026-08-12T17:46:21' }
    ]);

    await initialized;
    expect(service.getProjects()[0].name).toBe('E-Commerce Website');
    expect(service.getIssues()[0].status).toBe('DEVELOPMENT');
  });

  it('posts login credentials without role and stores the returned user', () => {
    service.login('poojitha@gmail.com', 'Password@1', 'PROJECT_OWNER').subscribe(user => {
      expect(user.name).toBe('Poojitha');
      expect(service.getCurrentUser()?.id).toBe(4);
    });

    const request = http.expectOne(`${API_URL}/users/login`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      email: 'poojitha@gmail.com',
      password: 'Password@1'
    });
    request.flush({
      message: 'Login successful',
      user: { id: 4, name: 'Poojitha', email: 'poojitha@gmail.com', profileImage: null, role: 'PROJECT_OWNER', createdAt: '2026-08-12T00:00:00' }
    });
  });

  it('keeps a project when the create endpoint returns a text acknowledgement', () => {
    service.createProject({
      name: 'Customer Portal',
      ownerId: 1,
      startDate: '2026-08-18',
      endDate: '2026-09-18'
    }).subscribe();

    const request = http.expectOne(`${API_URL}/projects`);
    expect(request.request.method).toBe('POST');
    request.flush('Project created successfully.');

    expect(service.getProjects()).toContainEqual(expect.objectContaining({
      name: 'Customer Portal',
      ownerId: 1,
      startDate: '2026-08-18',
      endDate: '2026-09-18'
    }));
  });
});
