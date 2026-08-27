
# SafeCheck-Mern
ATP Team 20 
# SafeCheck — Student Safety Check-in Platform

SafeCheck is a MERN stack web application designed to protect students traveling alone. It allows students to map their routes, share their live journey status with trusted contacts (such as parents, guardians, or campus marshals), and check in periodically. In the event of a delay, a server-side state machine monitors a 5-minute grace period, automatically issuing simulated emergency email alerts if the student fails to confirm safety.

---

## 🚨 IMPORTANT PROTOCOL DISCLAIMER
**SafeCheck is a college/hackathon demonstration project and prototype.**
- All emergency notifications and SOS alarms are fully **simulated**.
- This application **does NOT contact real emergency services** (such as police, ambulance, or campus security).
- Email notifications are simulated using Nodemailer (configured with a mock SMTP environment or falling back to log-only simulation).
- This application should never be used as a replacement for official, government-authorized emergency services.

---

## 1. Problem Statement
College students frequently travel alone between campus, libraries, and off-campus residences at late hours. During these journeys, unexpected delays, phone battery issues, or actual security events can occur. While GPS sharing apps exist, they require manual checking by guardians and offer no automated fail-safe if the traveler is incapacitated or unable to access their device.

## 2. The Solution
SafeCheck introduces a **passive fail-safe safety system**:
1. A student starts a journey with a declared expected travel time.
2. If they do not check in or press "I'm Safe" by the expected arrival time, the server transitions them into a **5-minute grace period**.
3. During this grace period, the student receives high-priority in-app alerts to check in.
4. If the 5 minutes expire without action, the backend **automatically triggers a simulated SOS**, sending emails containing travel details and logged history to their trusted contacts.

---

## 3. Core Features
- **Role-Based Authorization:** Separate portals for Students and Trusted Contacts.
- **Authoritative Server State Machine:** Status transitions and countdown logs are managed in MongoDB/Express, ensuring protection even if the student's phone loses connection.
- **5-Minute Grace Warning:** Reduces false alarms due to transport delays, offering a warning screen before notifications fire.
- **Manual & Automatic SOS:** Students can manually trigger SOS immediately or let the server automatically launch alerts when grace periods expire.
- **Check-In Timelines:** Students can post mock status checkpoint updates (e.g. "Travelling", "Near Destination").
- **Guardian Dashboard:** Trusted contacts track live travel cards, receive alerts, and log acknowledgments.
- **Simulation Control:** Includes developer controls to simulate timer expirations instantly.

---

## 4. Technology Stack
- **Frontend:** React, Vite, Tailwind CSS, Framer Motion, GSAP, Lenis.
- **Backend:** Node.js, Express.js.
- **Database:** MongoDB, Mongoose.
- **Email:** Nodemailer (SMTP).
- **Session:** JWT with Secure, HTTP-Only Cookie storage.

---

## 5. Folder Structure
```text
safecheck/
│
├── client/                     # Vite React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/             # Button, Card, Dialog
│   │   │   └── layout/         # Navbar
│   │   ├── pages/              # LandingPage, Login, Register, Dashboards
│   │   ├── services/           # central api.js fetch client
│   │   ├── context/            # AuthContext.jsx
│   │   ├── App.jsx             # Router and Protected Guards
│   │   └── main.jsx
│   └── package.json
│
├── server/                     # Express Backend
│   ├── src/
│   │   ├── config/             # DB connection
│   │   ├── controllers/        # Controllers handling endpoint business logic
│   │   ├── middleware/         # Cookie authentication verification
│   │   ├── models/             # Mongoose Schemas (User, Journey, Alert, etc.)
│   │   ├── routes/             # Express Route registrations
│   │   ├── services/           # journey, SOS, and email handlers
│   │   ├── jobs/               # Background journeyMonitor.js checking timers
│   │   ├── app.js              # Express app middleware setup
│   │   └── server.js           # Server runner and background job bootstrap
│   └── package.json
│
├── .env.example
├── .gitignore
└── package.json                # Root concurrently configurations
```

---

## 6. Database Models
- **User:** Holds profile details, hashed password, and role (`student`, `trusted_contact`).
- **TrustedContact:** Links student accounts to configured guardian names and emails.
- **Journey:** Stores route coordinates, timers, and state metrics (`active`, `grace_period`, `sos`, `completed`).
- **CheckIn:** Records checkpoints logged by the student.
- **Alert:** Logs email and in-app alerts dispatched to contacts.

---

## 7. Journey State Machine
```text
  [ PLANNED ]
       │
       ▼
   [ ACTIVE ] ──── (Manual SOS Click) ────┐
       │                                  │
  (Timer Exceeded)                        │
       │                                  │
       ▼                                  ▼
 [ GRACE_PERIOD ] ── (Expired) ──────► [ SOS ] (Emails Dispatched)
       │                                  ▲
  (Click I'm Safe)                        │
       │                            (Click SOS)
       ▼                                  │
 [ COMPLETED ] ───────────────────────────┘
```

---

## 8. Installation & Environment Setups

### Environment Variables (`.env`)
Create a `.env` file at the root of the project:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/safecheck
JWT_SECRET=yoursupersecuresecretkey
CLIENT_URL=http://localhost:5173

# Nodemailer SMTP Configuration
EMAIL_HOST=
EMAIL_PORT=
EMAIL_USER=
EMAIL_PASSWORD=
EMAIL_FROM=noreply@safecheck.example.com
```
*Note: If `EMAIL_HOST` or `EMAIL_USER` are left empty, the server automatically enters simulated email log mode, printing full email texts directly to the server terminal console instead of failing.*

---

## 9. Running Locally

### Step 1: Install Dependencies
Run the install command from the root folder:
```bash
npm run install-all
```

### Step 2: Start MongoDB
Ensure your local MongoDB instance is running (e.g. `brew services start mongodb-community`).

### Step 3: Run the Platform
Run the development runner:
```bash
npm run dev
```
This runs the client (Vite on port 5173) and the server (Express on port 5000) concurrently.

---

## 10. Demonstration Walkthrough Scenarios

### Scenario 1: Safe Journey Flow
1. Register a **Student** account and log in.
2. Go to **Trusted Contacts** and register a mock contact name and email.
3. Tap **Start Journey**, type in your route details (e.g. "Library ➔ Dorm"), choose "30 Minutes", select your contact, and launch.
4. You will see the live countdown timer on your Active Journey screen.
5. Tap **Check In** and post status updates (e.g., "Near Destination").
6. Tap **I Arrived Safely**. The journey completes immediately, and the email status will log.

### Scenario 2: Safety Check Grace Warning
1. Go to **Start Journey**. Set duration to **1 Minute (Demo Mode)**.
2. Watch the timer count down to `00:00`.
3. As soon as the expected arrival time is reached, the server updates state. The page automatically shifts to a high-priority yellow warning card.
4. A **5-minute grace check** starts counting down.
5. Tap **I'm Safe**. The session completes safely, preventing any SOS emails.

### Scenario 3: Automated Alarm Expiration
1. Start another **1 Minute** journey.
2. Let the timer run down. The Grace Warning screen will trigger.
3. Allow the 5-minute warning timer to run out (or click **Simulate Timer Expiry** at the top right to fast-forward).
4. The server shifts status to **SOS**.
5. Check the backend console: a fully formatted SOS email warning will be logged containing the student name, route details, and warning reason.
6. Log in to a separate browser tab with your **Trusted Contact** email, view your Guardian Safety Center, and tap **Acknowledge Alert**.

---

## 11. Security Architecture & Auditing

SafeCheck has been designed with production-ready security practices integrated into both the backend API and frontend communications:

- **Express Security Headers (Helmet):** Configured at the global app layer to secure HTTP response headers against common vulnerabilities (e.g., XSS, clickjacking).
- **Session Security (HTTP-Only Cookies):** JWTs are stored in cookies with `httpOnly: true` (blocking client-side JS read access), and conditional production flags:
  - `secure: true` (only served over HTTPS in production).
  - `sameSite: 'none'` (cross-site request compliance in production) and `sameSite: 'lax'` (development environment isolation).
- **IDOR Protection (Insecure Direct Object Reference):**
  - **Student Access Control:** All modification endpoints (`confirmSafety`, `cancelJourney`, `triggerManualSOS`, `addCheckIn`) verify that the active user's ID matches the owner ID of the journey.
  - **Trusted Contact Access Control:** Dashboard resources and alert acknowledgement endpoints verify that the requesting contact's email matches the registered email on the shared contact collection before exposing/modifying details.
- **Password Safety:** Automated pre-save hooks on user creation/updates hash passwords using `bcryptjs` with 10 salt rounds. Database queries exclude the password hash field by default.
- **Request Payload Rate Limiting:** Global rate limiters cap requests per IP to `100 per 15 minutes` to protect endpoints from brute-force and Denial-of-Service (DoS) abuse.
- **Payload Constraints:** Strict JSON body parser limits of `10kb` prevent memory bloating from malicious large payloads.
