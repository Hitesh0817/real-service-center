# Real Service Center — TOTO Spare Parts Catalog & AI Assistant

A full-stack web application built for **Real Service Center** to browse and search genuine TOTO spare parts, manage customer enquiries and reviews, and provide instant part-identification support through an integrated AI assistant.

---

## ✨ Features

* **Genuine TOTO Parts Catalog:** Browse and search **513 genuine TOTO spare parts** with high-resolution product images, technical illustrations, and detailed specification modals.
* **AI Spare Parts Assistant:** Powered by the Google Gemini API (`@google/genai`) to help users identify parts, answer technical questions, and troubleshoot common issues.
* **Enquiry & Order Tracking:** Submit part enquiries directly from the catalog and track enquiry status in real time.
* **Customer Reviews:** Read and post customer reviews persisted in MongoDB Atlas.
* **Admin Dashboard:** Secure, session-based admin authentication to manage enquiries, reviews, and catalog operations.
* **Modern Interactive UI:** Responsive design featuring 3D tilt cards, an auto-scrolling spare parts ribbon, featured carousel, and troubleshooting modals.

---

## 🛠️ Tech Stack

* **Frontend:** React, TypeScript, Vite, Tailwind CSS
* **Backend:** Node.js, Express, TypeScript
* **Database:** MongoDB Atlas (Mongoose)
* **AI Integration:** Google Gemini API (`@google/genai`)

---

## 📁 Project Structure

```text
real-service-center/
├── public/
│   ├── logo.svg
│   └── products/          # Genuine TOTO spare part images
├── server/
│   ├── auth/              # Admin authentication & session logic
│   ├── db/                # MongoDB Atlas connection setup
│   ├── models/            # AdminAccount, AdminSession, Counter, Enquiry, Review
│   └── scripts/           # Database verification scripts
├── src/
│   ├── components/        # UI views, modals, 3D components, navbar & footer
│   ├── data/              # Product catalog data & image mappings
│   ├── utils/             # Navigation utilities
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
├── .env.example           # Example environment variables
├── index.html
├── package.json
├── server.ts              # Express server entry point
├── tsconfig.json
└── vite.config.ts
```
🚀 Getting Started
Prerequisites
    Node.js (v18+ recommended)
    MongoDB Atlas database URI
    Gemini API Key

## 🌐 Live Website

**Visit Real Service Center:** [https://www.realservicecenter.com/](https://www.realservicecenter.com/)

Explore the live website to browse genuine TOTO spare parts, submit enquiries, read customer reviews, and interact with the AI Spare Parts Assistant.

1. Clone the repository
   git clone [https://github.com/Hitesh0817/real-service-center.git](https://github.com/Hitesh0817/real-service-center.git)
cd real-service-center
2. Install dependencies
   npm install
3. Configure environment variables
Create a .env file in the root directory (based on .env.example) and add your credentials:
    GEMINI_API_KEY=your_gemini_api_key_here
   MONGODB_URI=your_mongodb_atlas_connection_string
   ADMIN_USERNAME=your_admin_username
   ADMIN_PASSWORD=your_admin_password
4. Run locally
   npm run dev
Open http://localhost:3000 in your browser.
🌐 Deployment

This project can be deployed on Vercel or similar Node.js hosting platforms. Remember to add GEMINI_API_KEY, MONGODB_URI, ADMIN_USERNAME, and ADMIN_PASSWORD in your hosting provider's Environment Variables settings before deploying.

👤 Author
Hitesh Kumar Jena — GitHub (@Hitesh0817)


---

### How to Push This to GitHub (and Replace the Old README in History)

After pasting and saving `README.md` (`Ctrl + S`) in VS Code, run:

```powershell
git add README.md
git commit --amend -m "Initial commit"
git push --force origin main
```
