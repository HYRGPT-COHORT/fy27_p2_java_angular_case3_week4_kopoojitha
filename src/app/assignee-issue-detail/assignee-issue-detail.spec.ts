import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssigneeIssueDetail } from './assignee-issue-detail';

describe('AssigneeIssueDetail', () => {
  let component: AssigneeIssueDetail;
  let fixture: ComponentFixture<AssigneeIssueDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssigneeIssueDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(AssigneeIssueDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
