---
trigger: always_on
description: OJT internship company research, verification, ranking, and tracker sync rules for Patrick Kurt Villamer.
---

# OJT Company Research & Verification Rules

## 1. Candidate Context & Deduplication
- Before researching or recommending companies, read `c:\OJT\Patrick_Kurt_Villamer_Resume.pdf` to align with the candidate's exact tech stack, projects, and skills.
- Check `c:\OJT\data\internships.json` first so you never add duplicate companies.

## 2. Target Roles (In Priority Order)
- **Tier 1 (Priority):** Backend Developer, Frontend Developer, Full-Stack Developer, QA Engineer / Software Tester, DevOps Engineer.
- **Tier 2 (Secondary):** IT Support, Network / Systems Administration.
- Reject companies with no plausible software or IT department/function.

## 3. Target Locations
- **Primary:** Naga City, Legazpi City, Iriga City (Camarines Sur & Albay).
- **Secondary (when expanding toward 100 applications):** Remote-first Philippine tech companies or established Bicol institutions with internal IT/software teams (banks, hospitals, universities, telcos, utilities, BPOs, gov/DICT).

## 4. Company Legitimacy & Activity Gate (Mandatory)
Only include a company if **all** of the following are verified via live web search/browsing:
- **Active:** Verifiable activity within the last **6–12 months** (recent Facebook/LinkedIn posts, active job listings, recent news, or recent Google Maps reviews). Reject companies inactive for 2+ years or defunct startups.
- **Established:** Real, verifiable presence (official website, active business pages, identifiable clients/products, or physical office). Exclude empty landing pages and unverified one-person pages.
- **Aligned:** Read the company's *About*, *Services*, or *Projects* page and record **1 specific reason** it aligns with the candidate's skills.

## 5. Contact Verification (Zero Guessing)
- **NEVER** fabricate, guess, or pattern-match an email (e.g., do not invent `hr@company.com`).
- Only record an email, careers URL, or LinkedIn profile that was **directly observed** on an official website, job post, or verified social page.
- Prefer: (1) Official HR / Hiring / Engineering Lead email -> (2) Official Careers/Contact URL -> (3) Verified LinkedIn / Company Facebook page.
- If no direct email is published, leave the email blank or state `"No public email — use link"` and provide the verified URL.

## 6. Ranking Rubric (Score 1–100)
Rank every verified company using:
- **Role Match (40 pts):** Tier 1 Software/QA/DevOps = 40, Tier 2 IT/Network = 25.
- **Skill/Stack Alignment (30 pts):** Direct stack/project match from resume = 25–30, general tech/IT fit = 10–20.
- **Company Stability (15 pts):** Well-established/multi-year = 15, growing/mid-size = 10.
- **Contact Directness (15 pts):** Direct verified HR/lead email = 15, general company email = 10, web form/LinkedIn only = 5.

## 7. Output & Tracker Sync
- Add verified companies directly to `c:\OJT\data\internships.json` (using the `Internship` schema in `c:\OJT\lib\types.ts`) with `status: "To Apply"`, `dateSent: ""`, and `followUpDate: ""` (or set `dateSent` + `+7 days` `followUpDate` when the user confirms they sent an application).
- Include the **Rank/Score (e.g., `88/100`), Location, 1-line Alignment Hook, and Verification Source** in the `notes` field.
