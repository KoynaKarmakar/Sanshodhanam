"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

const CredentialCard = ({
  name,
  email,
  role,
}: {
  name: string;
  email: string;
  role: string;
}) => {
  const [copied, setCopied] = useState<string | null>(null);
  const password = "password123";

  const handleCopy = (textToCopy: string, field: "email" | "password") => {
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(field);
      setTimeout(() => setCopied(null), 2000); // Reset after 2 seconds
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border dark:border-gray-700 space-y-4 flex flex-col">
      <div className="flex-grow">
        <h3 className="font-bold text-lg text-gray-900 dark:text-white">
          {name}
        </h3>
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
          {role}
        </p>
      </div>
      <div className="space-y-3 pt-4">
        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
            Email:
          </p>
          <div className="flex items-center justify-between bg-gray-100 dark:bg-gray-700 p-2 rounded-md">
            <span className="font-mono text-sm text-gray-700 dark:text-gray-300 break-all">
              {email}
            </span>
            <button
              onClick={() => handleCopy(email, "email")}
              className="ml-2 text-gray-500 hover:text-gray-800 dark:hover:text-white flex-shrink-0"
              aria-label="Copy email"
            >
              {copied === "email" ? (
                <Check size={16} className="text-green-500" />
              ) : (
                <Copy size={16} />
              )}
            </button>
          </div>
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
            Password:
          </p>
          <div className="flex items-center justify-between bg-gray-100 dark:bg-gray-700 p-2 rounded-md">
            <span className="font-mono text-sm text-gray-700 dark:text-gray-300">
              {password}
            </span>
            <button
              onClick={() => handleCopy(password, "password")}
              className="ml-2 text-gray-500 hover:text-gray-800 dark:hover:text-white flex-shrink-0"
              aria-label="Copy password"
            >
              {copied === "password" ? (
                <Check size={16} className="text-green-500" />
              ) : (
                <Copy size={16} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function TestingCredentialsPage() {
  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">
            Sanshoधनम्
          </h1>
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mt-2">
            Testing Credentials
          </h2>
        </div>

        <div className="bg-blue-100 dark:bg-blue-900/30 border-l-4 border-blue-500 text-blue-800 dark:text-blue-300 p-4 rounded-md mb-10">
          <p className="font-bold">Instructions for Testers:</p>
          <p className="text-sm">
            Please use the credentials below to log in and test the application.
            Each role has different permissions and access levels within the system.
            Happy testing! 🚀
          </p>
        </div>

        {/* NaCCER Admin Section */}
        <div className="mb-12">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4 border-b pb-2">🛠 NaCCER Admin</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 <CredentialCard
                    name="Admin User"
                    email="admin@test.com"
                    role="NaCCER Admin"
                />
            </div>
        </div>

        {/* TSC Members Section */}
        <div className="mb-12">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4 border-b pb-2">👨‍🏫 TSC Members (Reviewers)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <CredentialCard
                    name="Prof. Rajesh Kumar"
                    email="rajesh.kumar@test.com"
                    role="TSC Member (Reviewer)"
                />
                <CredentialCard
                    name="Dr. Meena Iyer"
                    email="meena.iyer@test.com"
                    role="TSC Member (Reviewer)"
                />
            </div>
        </div>

        {/* Applicants Section */}
        <div className="mb-12">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4 border-b pb-2">👩‍🔬 Applicants</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <CredentialCard
                    name="Dr. Arin Sharma"
                    email="arin.sharma@test.com"
                    role="Applicant"
                />
                <CredentialCard
                    name="Priya Singh"
                    email="priya.singh@test.com"
                    role="Applicant"
                />
            </div>
        </div>

        <div className="text-center mt-12">
          <a
            href="https://sanshodhanam.vercel.app/login"
            target="_blank"
            rel="noopener noreferrer"
            className="px-8 py-3 text-white bg-blue-600 rounded-lg hover:bg-blue-700 font-semibold shadow-lg transform hover:scale-105 transition-transform duration-300"
          >
            Go to Login Page
          </a>
        </div>
      </div>
    </div>
  );
}
