# Academic ERP – Employee Salary History

React + TypeScript frontend, Spring Boot backend, MySQL, Google OAuth 2.0 + JWT, RBAC (Admin / Normal User).

```
academic-erp/
├── database/                      create → alter → insert SQL scripts
├── docs/                          Database Design PDF (Deliverable #2)
├── employee-salary-history-main/  Spring Boot backend (port 8080)
└── frontend/                      React app (port 5173)
```

## 1. Database
```bash
cd database
# first replace REPLACE_WITH_ADMIN_GMAIL@gmail.com in insert_academic_erp.sql
mysql -u root -p < create_academic_erp.sql
mysql -u root -p < alter_academic_erp.sql
mysql -u root -p < insert_academic_erp.sql
```

## 2. Backend
Environment variables: `DB_PASSWORD`, `JWT_SECRET` (Base64, at least 32 bytes),
`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
Google Cloud Console → OAuth client → Authorised redirect URI:
`http://localhost:8080/login/oauth2/code/google`

```bash
cd employee-salary-history-main
./mvnw spring-boot:run
```

## 3. Frontend
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

## Roles (RBAC)
| Role  | Login account (separate Gmail)       | Can do |
|-------|--------------------------------------|--------|
| USER  | `vanshit3137@gmail.com` (EMP1001)    | See own salary, history, month lookup, PDF slip |
| ADMIN | your admin Gmail (EMP1000)           | Everything above + Admin Panel: all employees, add / edit / delete salary records |

Make another user an admin: `UPDATE employees SET role='ADMIN' WHERE email='...';`

## Demo checklist
* Normal flow: log in as USER → dashboard, history, lookup, download slip.
* Admin flow: log in as ADMIN → Admin Panel → Manage salary → add December record.
* Exception flow: duplicate month (409), deductions > basic + allowances (400),
  unregistered Gmail at login, USER opening `/admin` (redirected; API returns 403),
  `GET /api/employee/salary/13/2026` (400), `/salary/1/2020` (404).
