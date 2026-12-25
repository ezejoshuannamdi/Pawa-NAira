# PawaBet

Mobile-first sportsbook frontend foundation. This initial release is a **demo-only preview**:
- Sample fixtures and illustrative odds
- Interactive demo betslip and potential-return calculator
- No real-money wagers, deposits, withdrawals, or payment processing
- Real-money features remain disabled pending independent verification of licence scope, state permissions, regulator requirements, age/KYC/AML controls, responsible-gambling safeguards, payment-provider approval, and security review.

## Run locally
Requires Node.js 22+.
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## Fly.io deployment
1. Set a unique app name in `fly.toml`.
2. Run `fly auth login`, then `fly launch --no-deploy` and `fly deploy`.
3. Configure secrets with `fly secrets set KEY=value`; never commit secrets.
4. Neon PostgreSQL integration is a subsequent milestone. Do not store durable data on Fly's ephemeral filesystem.

## Project status
This repository currently contains the first frontend milestone. Authentication, persistent storage, licensed live sports data, and payments are not implemented yet.
