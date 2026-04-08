import fs from 'fs';
import path from 'path';

const filePath = 'e:/project1/src/App.tsx';
let content = fs.readFileSync(filePath, 'utf8');

// Replacement 1: Update handleSubmit logic
const oldSubmit = `  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);`;

const newSubmit = `  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Password validation logic
    const hasCapital = /[A-Z]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    
    if (!hasCapital || !hasSpecial || !hasNumber) {
      setError("Password must contain at least one uppercase letter, one special character, and one number.");
      return;
    }

    setLoading(true);`;

if (content.includes(oldSubmit)) {
    content = content.replace(oldSubmit, newSubmit);
    console.log('Updated handleSubmit');
} else {
    console.error('Could not find handleSubmit block');
}

// Replacement 2: Update Password Input UI
const oldInput = `          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
            <input
              type="password"
              required
              className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>`;

const newInput = `          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
            <input
              type="password"
              required
              className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all font-mono"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="mt-2 flex flex-wrap gap-2 px-1">
              {[
                { label: "Capital Letter", met: /[A-Z]/.test(password) },
                { label: "Special Character", met: /[!@#$%^&*(),.?":{}|<>]/.test(password) },
                { label: "Number", met: /[0-9]/.test(password) }
              ].map((req, i) => (
                <span key={i} className={\`text-[10px] px-2 py-0.5 rounded-full font-bold transition-all border \${req.met ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-gray-50 text-gray-400 border-gray-100"}\`}>
                  {req.met ? "✓ " : "○ "}{req.label}
                </span>
              ))}
            </div>
          </div>`;

if (content.includes(oldInput)) {
    content = content.replace(oldInput, newInput);
    console.log('Updated Password Input UI');
} else {
    console.error('Could not find Password Input block');
}

fs.writeFileSync(filePath, content);
