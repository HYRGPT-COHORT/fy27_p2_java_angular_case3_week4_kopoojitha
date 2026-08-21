import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';

import { CreateProject } from './create-project';
import { AppDataService } from '../core/app-data.service';

describe('CreateProject', () => {
  let component: CreateProject;
  let fixture: ComponentFixture<CreateProject>;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [CreateProject],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateProject);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('persists a valid project before navigating to the dashboard', fakeAsync(() => {
    component.projectForm.setValue({
      projectName: 'Customer Portal',
      projectOwner: '1',
      startDate: '2026-08-18',
      endDate: '2026-09-18',
    });

    component.createProject();
    tick(1000);

    expect(TestBed.inject(AppDataService).getProjects()).toContainEqual(
      expect.objectContaining({
        name: 'Customer Portal',
        ownerId: 1,
        startDate: '2026-08-18',
        endDate: '2026-09-18',
      }),
    );

    tick(800);
  }));
});
