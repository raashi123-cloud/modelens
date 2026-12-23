# MODELENS Architecture

## Overview

MODELENS is a web application for analyzing and optimizing AI workload costs across multiple model providers.

The application is split into a React frontend and an Express backend.

## High-Level Architecture

```text
User
  |
  v
React + Vite Frontend
  |
  | HTTP API requests
  v
Express + TypeScript Backend
  |
  +--------------------+
  |                    |
  v                    v
OpenAI API          Supabase
AI workload         Report persistence
intake              and lead data
  |
  v
Deterministic Cost Engine
  |
  +-------------------------+
  |                         |
  v                         v
Model Pricing          Optimization Logic
                         |
                         +-- Routing
                         +-- Caching
                         +-- Batch
                         +-- Meterline
  |
  v
Results / Recommendations
  |
  +--> Public Report
  +--> Email via Resend
```

## Frontend

The frontend is built using:

- React
- TypeScript
- Vite
- React Router
- Recharts

Main pages include:

- Home
- Analyze
- Results
- Public Report
- How It Works
- About

The frontend handles:

- Workload input
- AI-assisted workload