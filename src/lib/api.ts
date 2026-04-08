import { User, Paper, AuthResponse } from "../types";

// --- Configuration ---
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true"; // Default to false now
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// --- Mock Data ---
const INITIAL_PAPERS: Paper[] = [
  {
    id: "1",
    class: "10th",
    stream: "General",
    subject: "Science",
    chapter: "Chemical Reactions",
    year: "2023",
    title: "Science Annual Exam 2023",
    url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
  },
  {
    id: "2",
    class: "1st PU",
    stream: "Science",
    combination: "PCMB",
    subject: "Physics",
    chapter: "Electrostatics",
    year: "2022",
    title: "Physics Mid-Term 2022 (PCMB)",
    url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
  },
  {
    id: "3",
    class: "2nd PU",
    stream: "Commerce",
    combination: "CEBA",
    subject: "Accountancy",
    chapter: "Partnership",
    year: "2023",
    title: "Accountancy Final 2023 (CEBA)",
    url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
  },
  {
    id: "4",
    class: "1st PU",
    stream: "Science",
    combination: "PCMC",
    subject: "Computer Science",
    chapter: "C++ Basics",
    year: "2023",
    title: "Computer Science 2023 (PCMC)",
    url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
  }
];

// --- Helpers ---
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const getStorage = <T>(key: string, initial: T): T => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(data);
};

const setStorage = <T>(key: string, data: T) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// --- API Implementation ---
export const api = {
  auth: {
    login: async (credentials: { email: string; password?: string }): Promise<AuthResponse> => {
      if (USE_MOCK) {
        await delay(800);
        const users = getStorage<User[]>("users", []);
        const user = users.find(u => u.email === credentials.email);
        if (!user) throw new Error("User not found. Please register first.");
        return { user, token: "mock-jwt-token" };
      }

      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: res.statusText }));
        throw new Error(err.message || "Login failed");
      }
      return res.json();
    },
    register: async (userData: Omit<User, "id" | "role"> & { password?: string }): Promise<AuthResponse> => {
      if (USE_MOCK) {
        await delay(1000);
        const users = getStorage<User[]>("users", []);
        if (users.find(u => u.email === userData.email)) throw new Error("Email already registered.");

        const newUser: User = {
          ...userData,
          id: Math.random().toString(36).substr(2, 9),
          role: userData.email.includes("admin") ? "admin" : "user"
        };

        users.push(newUser);
        setStorage("users", users);
        return { user: newUser, token: "mock-jwt-token" };
      }

      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: res.statusText }));
        throw new Error(err.message || "Registration failed");
      }
      return res.json();
    },
    updateProfile: async (data: FormData | { bio?: string; institution?: string; photo?: string }): Promise<AuthResponse> => {
      if (USE_MOCK) {
        await delay(800);
        const users = getStorage<User[]>("users", []);
        const currentUserStr = localStorage.getItem("user");
        if (!currentUserStr) throw new Error("Not logged in");
        const currentUser = JSON.parse(currentUserStr);
        const index = users.findIndex((u: User) => u.id === currentUser.id);
        if (index === -1) throw new Error("User not found");
        const plainData = data instanceof FormData ? Object.fromEntries((data as any).entries()) : data;
        users[index] = { ...users[index], ...plainData };
        setStorage("users", users);
        return { user: users[index], token: "mock-jwt-token" };
      }

      const isFormData = data instanceof FormData;
      const headers: any = getAuthHeader();
      if (!isFormData) headers["Content-Type"] = "application/json";

      const res = await fetch(`${API_BASE_URL}/users/profile`, {
        method: "PUT",
        headers,
        body: isFormData ? (data as unknown as BodyInit) : JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: res.statusText }));
        throw new Error(err.message || "Failed to update profile.");
      }
      return res.json();
    },
  },
  payment: {
    verifyUpi: async (data: { tier: string, utr: string }): Promise<AuthResponse> => {
      const res = await fetch(`${API_BASE_URL}/payment/verify-upi`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeader() },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Payment verification failed");
      return res.json();
    }
  },
  papers: {
    list: async (): Promise<Paper[]> => {
      if (USE_MOCK) {
        await delay(500);
        return getStorage<Paper[]>("papers", INITIAL_PAPERS);
      }

      const res = await fetch(`${API_BASE_URL}/papers`, { headers: getAuthHeader() });
      if (!res.ok) throw new Error("Failed to fetch papers.");
      return res.json();
    },
    create: async (paper: FormData | Omit<Paper, "id">): Promise<Paper> => {
      if (USE_MOCK) {
        await delay(1200);
        const papers = getStorage<Paper[]>("papers", INITIAL_PAPERS);
        const plainData = paper instanceof FormData ? Object.fromEntries((paper as any).entries()) : paper;
        const newPaper: Paper = { ...(plainData as unknown as Omit<Paper, "id">), id: Math.random().toString(36).substr(2, 9) };
        papers.push(newPaper);
        setStorage("papers", papers);
        return newPaper;
      }

      const isFormData = paper instanceof FormData;
      const headers: any = getAuthHeader();
      if (!isFormData) headers["Content-Type"] = "application/json";

      const res = await fetch(`${API_BASE_URL}/papers`, {
        method: "POST",
        headers,
        body: isFormData ? (paper as unknown as BodyInit) : JSON.stringify(paper),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: res.statusText }));
        throw new Error(err.message || "Failed to upload paper.");
      }
      return res.json();
    },
    delete: async (id: string): Promise<{ success: boolean }> => {
      if (USE_MOCK) {
        await delay(600);
        const papers = getStorage<Paper[]>("papers", INITIAL_PAPERS);
        const filtered = papers.filter(p => p.id !== id);
        setStorage("papers", filtered);
        return { success: true };
      }

      const res = await fetch(`${API_BASE_URL}/papers/${id}`, {
        method: "DELETE",
        headers: getAuthHeader(),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: res.statusText }));
        throw new Error(err.message || "Failed to delete paper.");
      }
      return { success: true };
    },
    download: async (id: string): Promise<{ allowed: boolean; url?: string; user?: User; token?: string; message?: string }> => {
      if (USE_MOCK) return { allowed: true, url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" };

      const res = await fetch(`${API_BASE_URL}/papers/${id}/download`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeader() },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: res.statusText }));
        throw new Error(err.message || "Failed to request download.");
      }
      return res.json();
    },
  },
  mockTest: {
    schedule: async (data: { subject: string; chapter: string; time: string }): Promise<any> => {
      const res = await fetch(`${API_BASE_URL}/mock-test/schedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...getAuthHeader() },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: res.statusText }));
        throw new Error(err.message || "Failed to schedule mock test");
      }
      return res.json();
    }
  },
  contact: {
    send: async (message: { name: string; email: string; message: string }): Promise<{ message: string }> => {
      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(message),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: res.statusText }));
        throw new Error(err.message || "Failed to send message.");
      }
      return res.json();
    },
  },
};
