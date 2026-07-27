# Technical Requirements Document (TRD)

# Architecture

Frontend
- React / Next.js
- Tailwind CSS

Backend
- FastAPI
- Python

LLM
- OpenAI GPT

Data Source
- monday.com GraphQL API

Deployment
- Vercel (Frontend)
- Render (Backend)

## Modules

### Authentication
- Store monday API Token securely

### Data Connector
- Read Deals board
- Read Work Orders board

### Data Cleaning
- Missing value handling
- Date normalization
- Duplicate detection
- Text normalization

### AI Agent
- Intent detection
- Entity extraction
- SQL/Pandas style analytics
- Insight generation

### Analytics Engine
- Revenue
- Pipeline
- Sector Analysis
- Delayed Projects
- Team Performance

### Leadership Report
- Executive Summary
- KPIs
- Risks
- Recommendations

## APIs
GET /boards
POST /chat
GET /dashboard
GET /report

## Error Handling
- API failures
- Invalid tokens
- Empty boards
- Partial data
