# JOB SAFE - Scam Detector 🔍

> A lightweight, frontend-only scam job detection tool for the 8-hour national hackathon.  
> **Theme:** Black · Red · White | **Zero backend** | **Pure HTML/CSS/JS**

![Demo Preview](https://via.placeholder.com/800x400/0a0c0f/ef4444?text=SCAN.AI+RISK+METER)

## 🚀 Problem Statement

Fake job portals and scam offers are increasing, especially targeting fresh graduates and students. Our portal analyzes job listings and flags suspicious patterns using rule-based logic and weighted scoring — all in the browser.

## ✨ Key Features

- **Real-time scam analysis** using 4 detection rules
- **Animated risk meter** (gauge fill with gradient)
- **Dashboard statistics** (total checks, high/medium/low counts)
- **LocalStorage history** (last 5 scans persisted)
- **Detailed scam reasons** with explanations
- **Fully responsive** (mobile, tablet, desktop)
- **Smooth animations** & modern glass-morphism UI
- **Black · Red · White** theme

## 🧠 Scam Detection Logic (Weighted)

| Rule | Weight | Example |
|------|--------|---------|
| Unrealistic salary | +30 | "2 lakhs/month, no experience" |
| Personal email domain | +35 | "@gmail.com", "@yahoo.com" |
| Upfront payment request | +40 | "registration fee", "send money" |
| Suspicious keywords | +15 each | "lottery", "work from home", "fast cash" |

**Risk Levels:**  
- 🔴 High (≥60%)  
- 🟡 Medium (30–59%)  
- 🟢 Low (<30%)

## 📁 Project Structure
