# Kaushal Setu — Teaching What Industry Actually Needs, Where It Needs It

**Team:** brainrot coders | **Problem:** P13 — Aligning skill-development programs with industry needs and emerging job demands

## Overview

Kaushal Setu is a civic-tech labour-market intelligence and curriculum-alignment platform focused on Vadodara, Gujarat. It connects demand evidence to skills, courses, capacity, employer validation, and trainee pathways.

## Target Users

- **Institute heads** — Review skill gaps, manage recommendations, plan training capacity
- **Curriculum designers / State skill bodies** — Analyze demand signals, approve curriculum changes
- **District skill committees** — Monitor district-level training plans and employer validation
- **Employers** — Validate skill requirements and provide feedback on recommendations
- **Trainees** — Explore career pathways for emerging roles

## Architecture

```
┌─────────────────────────────────────────────┐
│  Frontend: React + TypeScript + Tailwind     │
│  (Vite build, responsive SPA)               │
├─────────────────────────────────────────────┤
│  API Routes: Vercel Serverless Functions     │
│  (api/*.js — REST endpoints)                │
├─────────────────────────────────────────────┤
│  Database: Supabase (PostgreSQL)             │
│  (11 tables with foreign key relationships) │
└─────────────────────────────────────────────┘
```

### Navigation

| Page | Purpose |
|------|---------|
| Overview | KPIs, demand charts, recent changes, trending roles |
| Demand | District map view, demand signals table with filters |
| Skill Gaps | Searchable gap analysis table, recommendations workflow |
| Training Plan | Editable district plans, capacity warnings, CSV export |
| Employer Validation | Simulated employer review workflow |
| Career Pathways | Mobile-friendly role explorer (EV, Solar, AI) |

### Database Schema

| Table | Purpose |
|-------|---------|
| districts | Gujarat districts (10 seeded) |
| roles | Job roles with sector (8 seeded) |
| skills | Skills with category (18 seeded) |
| demand_signals | Sample demand evidence (20 records) |
| courses | Training courses with NSQF levels (8 seeded) |
| course_skill_coverage | Course-to-skill mapping (16 records) |
| nsqf_mappings | Skill-to-qualification mapping (9 records) |
| recommendations | Curriculum change recommendations (6 seeded) |
| employer_feedback | Employer validation responses (3 seeded) |
| training_plans | District-level seat/capacity plans (8 seeded) |
| placement_aggregates | Anonymized placement data (4 seeded) |
| career_pathways | Role pathway information (3 seeded) |

## Demo Walkthrough: Diesel Mechanic → EV Technician

1. **Open Overview** — See 20 job-posting signals analyzed, 8 roles tracked, skills with potential gaps flagged
2. **Go to Demand** — Filter by "EV Technician" role to see 15+ sample signals in Vadodara vs 6 for Diesel Mechanic
3. **Go to Skill Gaps** — Search "EV powertrain" — see gap score of 12.0 (Potential gap) with only Partial course coverage
4. **Check Recommendations** — Find "Add EV powertrain module to Diesel Mechanic course" recommendation
5. **Submit for Validation** — Click "Submit" to move to "Awaiting employer validation" status
6. **Go to Employer Validation** — Review the recommendation, add employer feedback (Confirm/Question/Comment)
7. **Go to Training Plan** — See proposed 45 seats for EV Technician in Vadodara with "Needs upgrade" equipment warning
8. **Explore Career Pathways** — Select EV Technician to see skills, courses, and next steps

## Demo Limitations

- **All data is illustrative** — Sample counts are NOT regional market estimates
- **No real scraping or API calls** — All data is seeded for demonstration
- **No NLP/AI models running** — Gap scores use transparent seeded formula
- **No personal data collected** — Career pathways are informational only
- **No automatic course changes** — All recommendations require human review
- **Small sample sizes** — Cannot declare courses obsolete or oversupplied from limited data

### Gap Score Formula

```
gap_score = (sample_demand × evidence_weight) − coverage_score

evidence_weight: High = 1.5, Moderate = 1.0, Low = 0.5
coverage_score: Full = 10, Partial = 5, Minimal = 2, None = 0

Status thresholds:
- Potential gap: score ≥ 8
- Needs review: score ≥ 4
- Covered: low score with full coverage
- Insufficient evidence: low quality + small sample
```

This is a **prioritization aid**, not a definitive measure of job readiness.

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=<supabase-project-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<supabase-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

All env vars are pre-configured. No additional API keys or paid services required.

## Running Locally

```bash
npm install
npm run dev
```

## Building for Production

```bash
npm run build
npm run preview
```

## Technology Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Recharts, Lucide Icons, Framer Motion
- **Backend:** Vercel Serverless Functions (Node.js)
- **Database:** Supabase (PostgreSQL)
- **Deployment:** Vercel

## Seed Data Freshness

All seed data was created on 2026-12-01 with observation dates ranging from September to November 2026. Data is explicitly labeled "Illustrative sample" throughout.

## What Was Tested

- ✅ TypeScript compilation (tsc -b) — passed
- ✅ Vite production build — passed (2384 modules transformed)
- ✅ All 11 database tables created with proper foreign keys
- ✅ All seed data inserted successfully
- ✅ Vercel deployment completed

## Incomplete / Future Items

- Real data source adapters (would require approved official/licensed data sources)
- Authentication and role-based access control
- Real-time notifications for recommendation status changes
- Advanced analytics with time-series forecasting
- Multi-language support (Gujarati/Hindi)
- Integration with NSQF qualification registry
- Actual employer portal with verified identities
