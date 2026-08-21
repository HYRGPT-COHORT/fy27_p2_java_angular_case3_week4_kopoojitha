#  Issue Tracker

Angular 22 frontend prototype for configuring projects and tracking issues through To-Do, Development, Testing, and Completed stages.

## Features

- Template-driven login with email, strong-password, role, and credential validation
- Reactive signup with required profile image URL and duplicate-email handling
- Role-protected Project Owner and Assignee routes
- Project dashboard with project selection, safe regex search, assignee/priority filters, status columns, counts, and profile images
- Reactive project creation with name and date-range validation
- Reactive issue creation with live project/user dropdowns and prime-number story-point validation
- Route-addressable issue details and repository-backed editing
- Assignee dashboard with backend-persisted issue-status updates
- Typed API adapters for user, project, and issue microservices
- Responsive authentication and dashboard layouts

## Run Locally

Start Eureka, the three microservices, and the API Gateway before Angular:

```text
Eureka Server:   http://localhost:8761
API Gateway:     http://localhost:8080
user-service:    http://localhost:8081
project-service: http://localhost:8082
issue-service:   http://localhost:8083
```

The Angular workspace is the nested `issue-tracking` directory:

```powershell
cd C:\angular-space\issue-tracking\issue-tracking
npm.cmd install
npm.cmd start
```

Open `http://localhost:4200/`.

## Verification

```powershell
npm.cmd test -- --watch=false
npm.cmd run build
```

## Structure

```text
src/app/
  core/
    app-data.service.ts   # Gateway HTTP client, cache, and DTO adapters
    auth.guard.ts         # Role-aware route guards
    models.ts             # Shared domain types
  login/                  # Template-driven authentication form
  signup/                 # Reactive account form
  project-owner-dashboard/
  create-project/
  create-issue/
  issue-detail/
  edit-issue/
  assignee-dashboard/
  assignee-issue-detail/
```

## API Integration

Angular calls the Spring Cloud API Gateway at `http://localhost:8080/api`. It never calls Eureka or individual microservice ports directly.

```text
POST /api/users/login
POST /api/users
GET  /api/users

GET  /api/projects
POST /api/projects

GET  /api/issues
POST /api/issues
PUT  /api/issues/{issueId}
```

The frontend maps backend `projectName` to its `name` model and normalizes legacy issue statuses such as `OPEN` and `IN_PROGRESS` for the four dashboard columns.

The current issue-service contract does not persist `type`, `tags`, `storyPoint`, or `sprint`. The UI supplies display defaults for these fields. Add them to the issue-service entity and DTOs for full durable support.

The user-service hashes passwords but does not return an access token. Add JWT authentication and gateway/service authorization before production deployment.
