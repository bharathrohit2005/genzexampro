# Gen-z Exam Pro

A professional academic resource platform for students to access previous year papers and generate AI-powered mock tests.

## Features

- **Academic Hierarchy**: Support for 10th, 1st PU, and 2nd PU with specific streams (Science, Commerce, Arts) and combinations (PCMB, PCMC, etc.).
- **Previous Year Papers**: Filterable library of question papers with preview and download options.
- **AI Mock Tests**: Generate custom tests based on subject, chapter, and difficulty using Google Gemini AI.
- **Voice Search**: Navigate and search for papers using voice commands.
- **Admin Panel**: Side-by-side windows for uploading new papers and managing existing ones.
- **Student Dashboard**: Personalized recommendations based on the student's academic profile.

## Local Setup (VS Code)

Follow these steps to run the project on your local machine:

### 1. Prerequisites

- **Node.js**: Ensure you have Node.js installed (v18 or higher recommended).
- **VS Code**: Recommended editor.

### 2. Installation

1. Clone or download the project files.
2. Open the project folder in VS Code.
3. Open the terminal in VS Code (`Ctrl+` ` or `Cmd+` `).
4. Install the dependencies:
   ```bash
   npm install
   ```

### 3. Environment Variables

Create a `.env` file in the root directory and add your Gemini API key:
```env
GEMINI_API_KEY=your_api_key_here
```
*(Note: You can get a free API key from [Google AI Studio](https://aistudio.google.com/)).*

### 4. Running the Development Server

Start the local development server:
```bash
npm run dev
```
The application will be available at `http://localhost:3000`.

## Technologies Used

- **React 19**: Frontend framework.
- **Vite**: Build tool and dev server.
- **Tailwind CSS 4**: Styling with utility classes.
- **Lucide React**: Icon library.
- **Motion**: Animation library.
- **Google Gemini API**: AI integration for mock tests.
- **React Router**: Client-side routing.

## Project Structure

- `src/App.tsx`: Main application logic and routing.
- `src/index.css`: Global styles and Tailwind theme.
- `src/lib/api.ts`: Mock API for data persistence (using LocalStorage).
- `src/lib/gemini.ts`: Integration with Google Gemini AI.
- `src/types.ts`: TypeScript definitions.

---
Developed with ❤️ for students.
