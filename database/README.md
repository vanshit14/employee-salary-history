# Database scripts

Run in this order (MySQL 8.0.16+ is needed for CHECK constraints):

```bash
mysql -u root -p < create_academic_erp.sql   # database + tables (PKs only)
mysql -u root -p < alter_academic_erp.sql    # UNIQUE, FOREIGN KEY, CHECK, index
mysql -u root -p < insert_academic_erp.sql   # sample departments, employees, salaries
```

Before running `insert_academic_erp.sql`, replace `REPLACE_WITH_ADMIN_GMAIL@gmail.com`
with the Google account that should log in as **Admin**. It must be a different
account from the **Normal User** (`vanshit3137@gmail.com`).

`create_academic_erp.sql` drops and recreates the tables, so running all three
again resets the data.
