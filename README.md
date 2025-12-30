# SME Exposure Tool (ExposureLite)

SME Exposure Tool (ExposureLite) is a web-based security exposure assessment platform designed to help organizations monitor their digital assets, run vulnerability scans, and analyze security findings through an intuitive dashboard.

The project simulates a lightweight security intelligence system suitable for small and medium enterprises (SMEs).

---

## Features

### 🔐 Authentication

* Secure login interface
* User-based access to the dashboard

### 📊 Security Intelligence Dashboard

* Overview of active assets
* Total findings count
* Average risk score
* Last scan date
* Visual charts for trends and risk distribution

### 🗂 Asset Management

* Add and manage assets:

  * IP Addresses
  * Domains
  * Websites
* View asset status and last scan time

### 🔍 Vulnerability Scanning

* Run scans on registered assets
* Track scan history
* View scan status and highest detected risk

### 📄 Findings Management

* View detected vulnerabilities
* Categorized by severity:

  * Low
  * Medium
  * High
  * Critical
* Includes recommendations for mitigation

---

## Technologies Used

### Backend

* **Python**
* **FastAPI**
* **SQLAlchemy**
* **SQLite**
* **Pydantic**

### Frontend

* **JavaScript**
* **React / Next.js**
* **Modern UI components**

### Tools

* **Uvicorn** (ASGI server)
* **Git & GitHub** (version control)

---

## Database Structure

The project uses a relational SQLite database with the following main tables:

* `users`
* `tenants`
* `assets`
* `scans`
* `findings`

Each tenant can have multiple assets, each asset can be scanned multiple times, and each scan produces multiple findings.

---

## How to Run the Project

### Backend

```bash
uvicorn app.main:app --reload
```

### Frontend

```bash
npm install
npm run dev
```

---

## Project Purpose

This project was developed as a training and learning exercise to demonstrate:

* Secure application structure
* Backend & frontend integration
* Asset and vulnerability management concepts
* Practical use of REST APIs and databases

---

## Disclaimer

All vulnerabilities and scan results shown in this project are **simulated for educational purposes only** and do not represent real-world security assessments.

---

© 2025 ExposureLite
