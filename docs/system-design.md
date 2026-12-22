# Orders and stock: system design

## 1. The problem

Kris Krafts takes orders by Instagram DM and at markets. Nothing links an order to the stock it uses, so there is no single place to see what is owed, what has to be made next, or what sold. Hand-painted totes are one of a kind, so promising the same one twice is a real risk.

## 2. Requirements

| ID  | Requirement                                                                          | Checked by                   |
| --- | ------------------------------------------------------------------------------------ | ---------------------------- |
| R1  | A customer can send an order request without an account or payment                   | TC-01, TC-05, E2E-01, E2E-02 |
| R2  | Prices come from the server, and past orders keep the price they were placed at      | TC-01, TC-04                 |
| R3  | A sold-out one-of-a-kind piece can't be ordered or handed over twice                 | TC-03, TC-07                 |
| R4  | A customer can follow an order with its reference, without exposing personal details | TC-12, E2E-01                |
| R5  | Staff can only move an order through allowed steps                                   | TC-09, E2E-01                |
| R6  | Stock changes with the order, never goes below zero, and every change is recorded    | TC-06 to TC-08, TC-10, TC-11 |
| R7  | Only signed-in staff see orders. Only the owner sees sales or changes stock          | TC-14 to TC-16, E2E-03       |
| R8  | The owner can report on sales for any dates and export them                          | TC-17 to TC-19, E2E-05       |
| R9  | Staff can record DM and market orders in the same system                             | Not automated yet            |

**Out of scope for now:** online payment, automatic messages, delivery fees and custom keychain quotes.

## 3. Order steps

```mermaid
stateDiagram-v2
    [*] --> new: request sent
    new --> confirmed: details agreed
    confirmed --> ready: pieces set aside (stock goes down)
    ready --> completed: handed over (counts as a sale)
    new --> cancelled
    confirmed --> cancelled
    ready --> cancelled: stock goes back up
    completed --> [*]
    cancelled --> [*]
```

Stock goes down at **ready**, not at **confirmed**, because most keychains are printed after the order is confirmed.

## 4. Data model

```mermaid
erDiagram
    orders ||--|{ order_items : contains
    products ||--o{ order_items : "is sold in"
    orders ||--o{ order_events : "has history"
    products ||--o{ stock_movements : "changes through"
    orders |o--o{ stock_movements : causes
    staff |o--o{ order_events : makes
    staff |o--o{ stock_movements : makes
    staff ||--o{ sessions : "signs in with"

    orders { int id PK
             text reference UK
             text status
             timestamptz completed_at }
    order_items { int order_id PK
                  int product_id PK
                  int quantity
                  int unit_price }
    products { int id PK
               text sku UK
               int price
               int stock
               bool made_to_order }
    stock_movements { int id PK
                      int change
                      text reason }
    order_events { int id PK
                   text from_status
                   text to_status }
    staff { int id PK
            text username UK
            text role }
    sessions { text token_hash PK
               timestamptz expires_at }
```

Decisions worth explaining:

- **`order_items.unit_price` is a copy.** A price change must not rewrite old sales.
- **`products.stock` is stored as well as `stock_movements`.** Reading it is instant, and a `CHECK` stops it going below zero. TC-10 checks that both agree.
- **Rules live in the database too.** Status values, roles, quantities and links between tables are constraints, so a bug in the app can't save impossible data.
- **Order totals are a view,** so a total can't drift from its items.

## 5. How it fits together

```mermaid
flowchart LR
    C[Customer: /order, /track] --> A[REST API /api/v1]
    S[Staff: /studio] --> A
    A --> V[Validation, sign-in and role checks]
    V --> B[Services in src/backend]
    B --> D[(PostgreSQL)]
    F[src/content/shop.ts] -- bun run db:setup --> D
```

Changing an order's status and its stock happens in one transaction, with the rows locked. If two people mark the last tote ready at the same moment, one succeeds and the other is told there isn't enough stock.

## 6. API

Errors always look like `{ "error": { "code", "message" } }`.

| Method and path                               | Who                       | What it does                                  |
| --------------------------------------------- | ------------------------- | --------------------------------------------- |
| `GET /api/v1/products`                        | Anyone                    | Pieces that can be ordered                    |
| `POST /api/v1/orders`                         | Anyone                    | Sends an order request, returns its reference |
| `GET /api/v1/orders/:reference`               | Anyone with the reference | Status and pieces only                        |
| `GET`, `POST`, `DELETE /api/v1/session`       | Anyone                    | Who is signed in, sign in, sign out           |
| `GET /api/v1/admin/orders?status&search&page` | Staff                     | Orders, 20 per page                           |
| `POST /api/v1/admin/orders`                   | Staff                     | Records a DM or market order                  |
| `PATCH /api/v1/admin/orders/:id`              | Staff                     | Moves an order to its next step               |
| `GET /api/v1/admin/products`                  | Staff                     | Pieces with stock counts                      |
| `POST /api/v1/admin/products/:id/stock`       | Owner                     | Adds or removes stock, with a reason          |
| `GET /api/v1/admin/reports?from&to&format`    | Owner                     | Sales report as JSON or CSV                   |

## 7. Security

| Risk                       | What's in place                                                         |
| -------------------------- | ----------------------------------------------------------------------- |
| Stolen passwords           | Salted scrypt hashes. The setup script hides the password as it's typed |
| Guessing passwords         | 8 tries per 15 minutes for each username and address                    |
| Stolen sessions            | 12-hour cookie that scripts can't read. Only a hash is stored           |
| Requests from other sites  | `SameSite=Strict` cookie, and the request's origin is checked           |
| SQL injection              | Every value is a query parameter (TC-13)                                |
| Spam orders                | 10 requests an hour for each address                                    |
| Formulas hidden in exports | CSV cells are escaped (TC-19)                                           |

Customer names and contacts are personal data. They're only shown to signed-in staff. How long to keep them after an order is finished still has to be decided.

## 8. Tests

- **19 business-rule tests** (`src/test/backend.test.ts`) run against an in-memory Postgres engine, so the real SQL and constraints are tested.
- **5 browser tests** (`e2e/orders.spec.ts`) run at desktop and phone sizes.
- GitHub Actions runs both on every pull request.
