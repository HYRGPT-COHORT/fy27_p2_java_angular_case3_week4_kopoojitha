import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectOwnerDashboard } from './project-owner-dashboard';
import { AppDataService } from '../core/app-data.service';

describe('ProjectOwnerDashboard', () => {
  let component: ProjectOwnerDashboard;
  let fixture: ComponentFixture<ProjectOwnerDashboard>;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [ProjectOwnerDashboard],
    }).compileComponents();

    TestBed.inject(AppDataService).createProject({
      name: 'Customer Portal',
      ownerId: 1,
      startDate: '2026-08-18',
      endDate: '2026-09-18',
    });

    fixture = TestBed.createComponent(ProjectOwnerDashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads projects created from the create-project screen', () => {
    expect(component.projects).toContainEqual(
      expect.objectContaining({
        name: 'Customer Portal',
      }),
    );
  });
});
