<div align="center">

# 🌉 Kaushal Setu

**Teaching What Industry Actually Needs, Where It Needs It.**

Labour Market Intelligence & Curriculum Alignment Platform for Vadodara, Gujarat

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-Serverless-000000?logo=vercel&logoColor=white)

[Problem](#-the-problem) · [Features](#-features) · [Architecture](#-architecture) · [Demo](#-demo-walkthrough) · [Setup](#-run-it-locally) · [Roadmap](#-roadmap)

**HACK-A-THRONE 2027** · Dept. of CSE, MSU Baroda · Problem P13 · Team **brainrot coders**

</div>

---

## 📌 The Problem

Skill-development courses can lag behind what local industry needs. An ITI trainee may finish an older Diesel Mechanic syllabus while employers look for EV Technicians, Solar PV Installers and AI Data Annotators. Trainees struggle to get placed, and employers struggle to hire.

*Problem statement P13: Challenges in aligning skill development programs with industry requirements and emerging job market demands.*

## 💡 Our Solution

Kaushal Setu (*"skill bridge"*) connects **demand evidence → skill gaps → training plans → employer validation → career pathways** in one closed loop.

**What sets it apart**

- **Transparent scoring:** the gap formula is simple and shown openly, with no black box.
- **Humans decide:** no course changes automatically. Every recommendation needs review.
- **District-first:** plans consider seats, trainers and equipment, district by district.
- **Honest about evidence:** weak or small samples are marked as insufficient.

> ⚠️ This is a hackathon prototype. **All data is illustrative** and is not a labour-market estimate.

---

## ✨ Features

| Page | What you can do |
|---|---|
| **Overview** | See KPIs, demand charts, recent changes and trending roles |
| **Demand** | Explore the district map view and filter demand signals |
| **Skill Gaps** | Search the gap analysis and manage recommendations |
| **Training Plan** | Edit district plans, see capacity warnings, export CSV |
| **Employer Validation** | Confirm, question or comment (simulated workflow) |
| **Career Pathways** | Explore EV, Solar and AI roles on mobile |

### 👥 Who it is for

| User | Need |
|---|---|
| **Institute heads** | Review gaps and plan training capacity |
| **Curriculum designers / State skill bodies** | Analyse demand and approve changes |
| **District skill committees** | Monitor plans and employer validation |
| **Employers** | Validate skill requirements |
| **Trainees** | Find a path into emerging roles |

---

## 🔄 Workflow

```mermaid
flowchart LR
    A[Demand signals] --> B[Gap score]
    B --> C[Recommendation]
    C --> D{Employer review}
    D -- Question --> C
    D -- Confirm --> E[District training plan]
    E --> F[Career pathway]
```

## 🧮 Gap Score

```text
gap_score = max(0, sample_demand × evidence_weight − coverage_score)
```

| Evidence | Weight | | Course coverage | Score |
|---|---|---|---|---|
| High | 1.5 | | Full | 10 |
| Moderate | 1.0 | | Partial | 5 |
| Low | 0.5 | | Minimal | 2 |
| | | | None | 0 |

| Status | Rule |
|---|---|
| 🔴 **Potential gap** | score ≥ 8 |
| 🟡 **Needs review** | score ≥ 4 |
| 🟢 **Covered** | score < 4 |
| ⚪ **Insufficient evidence** | low-quality evidence and a small sample |

**Example:** demand 10, High evidence, Minimal coverage → `10 × 1.5 − 2 = 13` → **Potential gap**.

The score helps set priorities. It does not measure job readiness.

---

## 🏗 Architecture

```mermaid
flowchart TD
    U[Institutes, committees, employers, trainees] --> F[React + TypeScript SPA]
    F --> A[Vercel serverless functions in api/]
    A --> D[(Supabase PostgreSQL)]
```

### 🗄 Database

| Group | Tables |
|---|---|
| **Reference** | `districts`, `roles`, `skills` |
| **Demand** | `demand_signals` |
| **Curriculum** | `courses`, `course_skill_coverage`, `nsqf_mappings`, `recommendations` |
| **Planning and outcomes** | `training_plans`, `employer_feedback`, `placement_aggregates`, `career_pathways` |

---

## 🎬 Demo Walkthrough

**Story: from Diesel Mechanic to EV Technician**

1. **Overview:** check the signals analysed, roles tracked and flagged gaps.
2. **Demand:** compare *EV Technician* with *Diesel Mechanic* in Vadodara.
3. **Skill Gaps:** search *EV powertrain* and inspect its score and coverage.
4. **Recommendation:** open *Add EV powertrain module to Diesel Mechanic course* and submit it.
5. **Employer Validation:** confirm, question or comment.
6. **Training Plan:** review proposed EV Technician seats and equipment warnings.
7. **Career Pathways:** see the skills, courses and next steps.

---

## 📂 Project Structure

```text
kaushal-setu/
├── api/            # Serverless endpoints (demand, skill gaps, plans, feedback...)
├── public/         # Static icons
├── src/
│   ├── assets/
│   ├── components/ # Reusable UI
│   ├── lib/        # Shared helpers
│   ├── pages/      # App screens
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
├── vercel.json
└── vite.config.ts
```

---

## 🚀 Run It Locally

**Prerequisites:** Node.js (current LTS), Git and a Supabase project with the tables above.

```bash
git clone https://github.com/YOUR_USERNAME/kaushal-setu.git
cd kaushal-setu
npm install
```

Create a `.env` file. **Never commit it.**

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

```bash
npx vercel dev      # frontend and API together
npm run dev         # frontend dev server
npm run build       # production build
npm run preview     # preview the build
```

---

## 🧰 Tech Stack

| Layer | Tools |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4 |
| **UI and charts** | Recharts, Lucide Icons, Framer Motion |
| **Backend** | Vercel Serverless Functions (Node.js) |
| **Database** | Supabase (PostgreSQL) |
| **Deployment** | Vercel |

## ✅ What Was Tested

- TypeScript compilation (`tsc -b`)
- Vite production build
- Database table creation and seed data insertion
- Vercel deployment

## 🧩 Limitations and Trade-offs

- **Seeded data:** no scraping or live job feeds. Sample data is dated December 2026, with observations from September to November 2026.
- **No AI/NLP models yet:** scores come from the formula above.
- **No authentication or role-based access** yet.
- **Serverless backend:** easy to deploy, but not designed here for long-running jobs.
- **Small samples:** they cannot show that a course is obsolete or oversupplied.

## 🌍 Potential Impact

These are intended benefits and have not been measured.

- **Trainees:** clearer routes to relevant jobs.
- **Institutes:** evidence for curriculum and capacity decisions.
- **Employers:** a voice in what gets taught.

---

## 🗺 Roadmap

_Planned, not yet implemented:_

- [ ] Approved official or licensed job-data sources
- [ ] NLP skill extraction from job postings
- [ ] Authentication and role-based access
- [ ] Gujarati and Hindi support
- [ ] NSQF qualification registry integration
- [ ] Verified employer portal and notifications
- [ ] Demand forecasting over time

---

## 👨‍💻 Team: brainrot coders

**Pranjal Shukla** (Leader) · Tushar Pateliya · Shivam · Misba Banu · Gitika
