<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f172a,100:1e293b&height=220&section=header&text=EIMS%20Pro&fontSize=60&fontColor=38bdf8&animation=fadeIn&fontAlignY=38&desc=Enterprise%20Inventory%20Management%20System&descAlignY=58&descSize=18&descColor=94a3b8" width="100%"/>

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=22&duration=3000&pause=800&color=38BDF8&center=true&vCenter=true&width=800&lines=Real-time+inventory+sync+every+4+seconds;Local+ML+demand+forecasting+%E2%80%A2+Z-score+anomaly+detection;PDF+invoices+%E2%80%A2+Barcodes+%E2%80%A2+QR+codes+%E2%80%A2+Excel+exports;Role-based+access+%E2%80%A2+JWT+%2B+2FA+security" alt="Typing SVG" />

<br/>

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Render](https://img.shields.io/badge/Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)

![Repo Size](https://img.shields.io/github/repo-size/yourusername/eims-pro?style=flat-square&color=38bdf8)
![Last Commit](https://img.shields.io/github/last-commit/yourusername/eims-pro?style=flat-square&color=38bdf8)
![License](https://img.shields.io/badge/license-MIT-38bdf8?style=flat-square)
![Stars](https://img.shields.io/github/stars/yourusername/eims-pro?style=flat-square&color=facc15)

<br/>

[![Live Demo](https://img.shields.io/badge/🚀_LIVE_DEMO-Click_to_Launch-38bdf8?style=for-the-badge&logoColor=white)](https://enterprise-inventory-management-system.onrender.com/#dashboard)

</div>

<br/>

## 📖 About

**EIMS Pro** is a full-stack, single-server inventory management platform built for warehouses, procurement teams, and sales floors that need real-time visibility without the overhead of a heavyweight ERP. Everything — auth, catalog, warehousing, procurement, sales, analytics, and audit logging — runs from one Node.js/Express backend backed by a lightweight JSON document store.

> 💡 No external database required. No complex infra. Just clone, install, and run.

> 🌐 **Live now:** [enterprise-inventory-management-system.onrender.com](https://enterprise-inventory-management-system.onrender.com/#dashboard)

<br/>

## 🛠️ Tech Stack

<div align="center">

| Layer | Technology |
|---|---|
| 🎨 Frontend | Native HTML5 SPA · Tailwind CSS · Custom "brushed-steel" theme |
| ⚙️ Backend | Node.js · Express.js |
| 🗄️ Database | Document-based JSON store (`database.json`) |
| 🔐 Auth | BcryptJS · JWT · Simulated 2FA OTP |
| 📊 Visualization | Chart.js (area charts, occupancy graphs, category donuts) |
| 📄 Documents | PDFKit · SheetJS (XLSX) · JsBarcode · QRCode.js |

</div>

<br/>

## ✨ Core Features

<details open>
<summary><b>🔐 Authentication & Role-Based Access Control</b></summary>
<br/>

- JWT-based login flow with simulated 2FA OTP step
- Dynamic sidebar navigation scoped to six roles: **Administrator, Inventory Manager, Warehouse Staff, Procurement Officer, Sales Executive, Auditor**
- Unauthorized views are blocked at render time
</details>

<details>
<summary><b>📦 Catalog & Stock Adjustments</b></summary>
<br/>

- SKU creator for price, category, expiry, and batch metadata
- Warehouse location allocation populated dynamically from the database
- Manual stock adjustments with mandatory audit notes
</details>

<details>
<summary><b>🚛 Warehouse Capacity & Transfers</b></summary>
<br/>

- Density heatmaps for storage utilization vs. capacity
- Validated stock transfers between warehouses (source + destination limit checks)
</details>

<details>
<summary><b>🛒 Procurement Workflow</b></summary>
<br/>

- Interactive multi-row purchase order builder
- Status pipeline: `Pending → Approved → Received`
- Receiving a PO auto-increments warehouse inventory
- Printable vector PDF purchase orders
</details>

<details>
<summary><b>💸 Sales Orders & Returns</b></summary>
<br/>

- Stock availability validation before dispatch
- Returns processor restores inventory and logs the audit trail
- Printable PDF invoices
</details>

<details>
<summary><b>🧠 Local AI/ML Analytics Engine</b></summary>
<br/>

- **Seasonal Linear Regression** — forecasts demand via `y = mx + c` with monthly seasonal multipliers, surfacing reorder points, warning limits, and confidence indices
- **Dead Stock Model** — flags dormant SKUs by sales inactivity interval
- **Z-Score Anomaly Detector** — flags sales surges/drops beyond 2.0 standard deviations
</details>

<details>
<summary><b>📋 System Audit Ledger</b></summary>
<br/>

- Separate access logs and inventory movement logs
- Verified monospaced transaction hashes for traceability
</details>

<br/>

## 🎬 Real-Time Interface

<div align="center">

```
⏱️  4-second background sync  →  live counters, low-stock lists, logs
🌓  Dark mode toggle
💫  CSS slide-in transitions + glowing hover states
```

</div>

Dashboard data refreshes silently in the background without disturbing active search fields or open modals.
Email: admin@eimspro.com
Password: password123
2FA Security Code (OTP): 123456
<br/>

## 🏗️ Architecture

```mermaid
graph LR
    A[HTML5 SPA + Tailwind] -->|REST calls| B[Express.js API]
    B --> C[JWT + 2FA Auth Layer]
    B --> D[database.json Store]
    B --> E[ML Analytics Engine]
    B --> F[PDFKit / SheetJS / Barcode / QR]
    E --> D
    F --> D
    B -->|4s poll| A
```

<br/>

## ☁️ Deploy on Render

EIMS Pro uses a local file database, so a **Persistent Disk** is required to keep data across restarts.

```bash
# 1. Push your repo to GitHub, then on render.com:
New + → Web Service → connect your repository

# 2. Build & Start commands
Build Command: npm install
Start Command: node server.js
```

**3. Mount a Persistent Disk**

| Setting | Value |
|---|---|
| Name | `eims-db-volume` |
| Mount Path | `/var/data` |
| Size | `1 GiB` |

**4. Set the environment variable**

```
DB_PATH = /var/data/database.json
```

> On first boot, if `database.json` doesn't exist at `/var/data/`, the server seeds it from the repo template — so your data persists across every future deploy.

<br/>

## 🚀 Quick Start (Local)

```bash
git clone https://github.com/yourusername/eims-pro.git
cd eims-pro
npm install
node server.js
```

Then open `http://localhost:3000` and log in — 2FA OTP for local testing: `123456`.

<br/>

## 📂 Project Structure

```
eims-pro/
├── server.js              # Express entry point
├── database.json          # Seed data store
├── public/
│   ├── index.html          # SPA shell
│   ├── style.css           # Brushed-steel theme
│   └── js/                 # Dashboard, charts, ML engine
├── routes/                 # API route handlers
└── utils/                  # PDF, barcode, QR, XLSX helpers
```

<br/>

<div align="center">

### 🌟 Star this repo if EIMS Pro helped streamline your workflow!

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:1e293b,100:0f172a&height=120&section=footer" width="100%"/>

</div>
