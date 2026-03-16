# LegalAssist: AI-Powered Legal Document Summarization

LegalAssist is a web application built with Next.js that leverages generative AI to automatically summarize legal documents. Users can create an account, upload case files, and receive structured summaries covering facts, legal issues, applicable law, analysis, and conclusions.

This project is a demonstration of how to integrate Firebase for authentication and data storage with Genkit for powerful AI capabilities in a modern React framework.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **AI**: [Genkit](https://firebase.google.com/docs/genkit) with Google's Gemini models
- **Authentication**: [Firebase Authentication](https://firebase.google.com/docs/auth)
- **Database**: [Cloud Firestore](https://firebase.google.com/docs/firestore)
- **UI**: [React](https://react.dev/), [ShadCN/UI](https://ui.shadcn.com/), [Tailwind CSS](https://tailwindcss.com/)
- **Deployment**: [Firebase App Hosting](https://firebase.google.com/docs/app-hosting)

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

- [Node.js](https://nodejs.org/en) (v18 or later)
- `npm` or `yarn`

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone <your-repository-url>
    cd <repository-name>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a file named `.env` in the root of your project and add your Google AI API key. You can get a key from [Google AI Studio](https://aistudio.google.com/app/apikey).

    ```env
    GEMINI_API_KEY=<YOUR_GEMINI_API_KEY>
    ```
    **Important**: Never commit your `.env` file to version control. The included `.gitignore` file already prevents this.


4.  **Run the development server:**
    ```bash
    npm run dev
    ```

    Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

## How to Push to Your Own GitHub

After downloading the code from this workspace:

1.  **Initialize Git** in your project folder:
    ```bash
    git init
    ```

2.  **Create a new repository** on your GitHub account.

3.  **Add and commit the files:**
    ```bash
    git add .
    git commit -m "Initial commit"
    ```

4.  **Link and push to your GitHub repository:**
    ```bash
    git remote add origin https://github.com/your-username/your-repo-name.git
    git branch -M main
    git push -u origin main
    ```
