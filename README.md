# LeetCode Clone

An independent coding-practice platform inspired by LeetCode. Create an account, browse problems, write and run code in the browser, and track your submissions.

**GitHub:** [Prajwal200404/Leetcode-Clone](https://github.com/Prajwal200404/Leetcode-Clone) — public repository  
This is an educational project and is not affiliated with LeetCode.

## Features

- Account registration, login, and logout using JWT authentication and cookies.
- Browse coding problems and filter by difficulty, topic, and solved status.
- Monaco-based editor with JavaScript, Java, and C++ starter code.
- Run example test cases and submit solutions against hidden test cases through Judge0.
- View every saved submission attempt, including its verdict, runtime, memory, test-case count, timestamp, and submitted code.
- Restore the latest submission result and browse submission history after refreshing a problem.
- Keep separate editor drafts for each problem and programming language in the current browser.
- Ask problem-related questions using the AI chat feature.
- Admin tools to create and manage problems and upload solution videos.

Submission history is stored in MongoDB for the signed-in user and problem. Editor drafts use browser local storage, so they persist only in that browser and are not shared across devices or browsers.

## Technologies

| Area | Technologies |
| --- | --- |
| Frontend | React 19, Vite, React Router, Redux Toolkit, Tailwind CSS, daisyUI |
| Forms and editor | React Hook Form, Zod, Monaco Editor |
| Backend | Node.js, Express |
| Data and authentication | MongoDB with Mongoose, Redis, JWT, bcrypt |
| Integrations | Judge0, Google Gemini, Cloudinary |

## Application architecture

```text
Browser (React / Vite)
  ├── REST requests with cookie credentials ──> Express API
  │                                               ├── MongoDB (users, problems, submissions)
  │                                               ├── Redis (revoked-token blocklist)
  │                                               ├── Judge0 (code execution)
  │                                               ├── Google Gemini (AI chat)
  │                                               └── Cloudinary (solution videos)
  └── Monaco Editor
```

The frontend is in `frontend/`; the API and integrations are in `backend/`.
## Screenshot
<img width="1912" height="1033" alt="Screenshot 2026-12-20 103758" src="https://github.com/user-attachments/assets/9bf18de4-972c-4640-9cab-4171ec2ab49a" />
<img width="1886" height="1021" alt="Screenshot 2026-12-20 093246" src="https://github.com/user-attachments/assets/766cb03a-fae1-4e6c-804d-153220233df2" />
<img width="1905" height="1031" alt="Screenshot 2026-12-20 093112" src="https://github.com/user-attachments/assets/36abec83-370e-4d1e-9445-fb1f5ab94ebf" />
<img width="1917" height="1027" alt="Screenshot 2026-12-20 103503" src="https://github.com/user-attachments/assets/ffd45c7c-4fc6-4cda-960e-808a5ffa67b2" />


## Requirements

- Node.js 20 or newer and npm.
- MongoDB connection string.
- Redis credentials for the Redis endpoint configured in `backend/src/config/redis.js`.
- API credentials for the integrations you plan to use:
  - Judge0/RapidAPI for running and submitting code.
  - Google Gemini for AI chat.
  - Cloudinary for solution-video upload features.

## Setup

1. Clone the public repository and install dependencies in both applications:

   ```bash
   git clone https://github.com/Prajwal200404/Leetcode-Clone.git
   cd Leetcode-Clone
   cd backend
   npm install
   cd ../frontend
   npm install
   ```

2. Create `backend/.env` and set your own credentials. Do not commit this file.

   ```dotenv
   PORT=3000
   DB_CONNECT_STRING=mongodb://127.0.0.1:27017/leetcode_clone
   JWT_KEY=replace_with_a_long_random_secret
   REDIS_PASS=your_redis_password
   JUDGE0_KEY=your_judge0_rapidapi_key
   GEMINI_KEY=your_google_gemini_api_key
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   ```

   Configure the Redis endpoint in `backend/src/config/redis.js` for your own Redis instance if needed; the host and port are currently defined in that file. Integration keys are only needed for their corresponding features.

3. Ensure MongoDB and the configured Redis service are reachable before starting the API.

## Run the application

Open two terminals from the repository root.

**Terminal 1 — backend**

```bash
cd backend
node src/index.js
```

The API listens on port `3000` by default when `PORT=3000` is set.

**Terminal 2 — frontend**

```bash
cd frontend
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The frontend API client currently targets `http://localhost:3000`, and the API allows the frontend origin `http://localhost:5173`. If you use different ports or hosts, update the API base URL in `frontend/src/utils/axiosClient.js` and the allowed CORS origin in `backend/src/index.js`.

## Short demo

1. Sign up and sign in.
2. Browse the dashboard, filter problems, and open a challenge.
3. Choose a language, edit the starter solution, and run it against the example cases.
4. Submit the solution to check it against hidden cases, then view the result and submission history.
5. Try the AI chat or, with an admin account and configured integrations, manage problems and solution videos.

No screenshots are included yet; the steps above provide a quick walkthrough of the main user flow.

## AI development experience — Code0

Code0 was used as a coding assistant to inspect the existing project, trace bugs across the frontend and backend, make focused changes, and run the available lint/build checks. Examples of specific development tasks:

- Traced the initial “Something went wrong” signup message to the expected unauthenticated session check and corrected the auth-state handling.
- Refined the problem dashboard with search/filter controls, solved indicators, and a circular profile avatar with the user’s name.
- Standardized user-facing API errors and changed duplicate-email feedback to a neutral message that does not reveal whether an account exists.
- Improved the run and submission result panels with clearer verdicts, test-case details, and runtime/memory summaries.
- Used Code0 to organize implementation plans and check the frontend build and lint output during iteration.

## Available frontend checks

From `frontend/`:

```bash
npm run lint
npm run build
```
