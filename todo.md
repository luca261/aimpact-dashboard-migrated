# AiMPACT Dashboard TODO

## Foundation
- [ ] Dark aurora theme with gold (#FFD700), magenta (#E91E8D), cyan (#00E5FF)
- [ ] DashboardLayout with sidebar navigation
- [ ] Database schema (campaigns, content, analyses, workflows, errors, uploads)

## Pages
- [ ] Dashboard — metrics, campaign overview, content pipeline, agent health
- [ ] Campaigns — list, creation wizard, performance tracking, budget allocation
- [ ] Content — AI editor, pipeline view, Content Score Radar (5-axis), publishing
- [ ] GEO/AGEO Readiness Checker — paste/upload/URL input, AI scoring, radar, recommendations
- [ ] Ad Studio — ad copy generator, A/B testing, platform preview, creative testing
- [ ] Social Hub — calendar, platform cards, scheduling, auto-repurpose
- [ ] Analytics — traffic trends, keyword rankings, conversion funnels, ROI
- [ ] Workflows — Master Workflow Visualisation (8-step cycle), agent mapping, n8n integration
- [ ] AI Tools — Prompt Builder, keyword analysis, SERP intelligence, content transformation
- [ ] Settings — configuration page
- [ ] Agent Status — live n8n data rendering
- [ ] Error Centre — error reporting with severity filters

## Backend
- [ ] tRPC routers for all features
- [ ] GEO/AGEO Checker API with LLM-powered scoring
- [ ] n8n API integration
- [ ] Webhook endpoints (n8n-error, make-error, ingest)

## Real Connections (CRITICAL)
- [ ] n8n API integration — Agent Status pulls live workflow data
- [ ] Webhook endpoints process real data (not stubs)
- [ ] Content publish flow triggers n8n workflows
- [ ] Error Centre ingests real errors from n8n
- [ ] File uploads work with S3
- [ ] Charts render with real/realistic data
- [ ] Navigation between all pages works without errors
- [ ] GEO/AGEO Checker scores content via LLM

## Deployment
- [ ] Push to GitLab (bc-consulting1/aimpact-dashboard)
- [ ] .gitlab-ci.yml for CI/CD
- [ ] Deploy live web app
