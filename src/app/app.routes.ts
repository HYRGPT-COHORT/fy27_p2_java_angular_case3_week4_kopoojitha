import { Routes } from '@angular/router';

import { Login } from './login/login';
import { Signup } from './signup/signup';

import {
  ProjectOwnerDashboard
} from './project-owner-dashboard/project-owner-dashboard';

import {
  CreateProject
} from './create-project/create-project';

import {
  CreateIssue
} from './create-issue/create-issue';

import {
  IssueDetail
} from './issue-detail/issue-detail';

import {
  EditIssue
} from './edit-issue/edit-issue';

import {
  AssigneeDashboard
} from './assignee-dashboard/assignee-dashboard';

import {
  AssigneeIssueDetail
} from './assignee-issue-detail/assignee-issue-detail';
import {
  assigneeGuard,
  projectOwnerGuard
} from './core/auth.guard';


export const routes: Routes = [

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: 'login',
    component: Login
  },

  {
    path: 'signup',
    component: Signup
  },

  {
    path: 'project-owner-dashboard',
    component: ProjectOwnerDashboard,
    canActivate: [projectOwnerGuard]
  },

  {
    path: 'create-project',
    component: CreateProject,
    canActivate: [projectOwnerGuard]
  },

  {
    path: 'create-issue',
    component: CreateIssue,
    canActivate: [projectOwnerGuard]
  },

  {
    path: 'issue-detail/:id',
    component: IssueDetail,
    canActivate: [projectOwnerGuard]
  },

  {
    path: 'edit-issue/:id',
    component: EditIssue,
    canActivate: [projectOwnerGuard]
  },

  {
    path: 'assignee-dashboard',
    component: AssigneeDashboard,
    canActivate: [assigneeGuard]
  },

  {
    path: 'assignee-issue-detail/:id',
    component: AssigneeIssueDetail,
    canActivate: [assigneeGuard]
  },

  {
    path: '**',
    redirectTo: 'login'
  }

];