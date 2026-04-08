import fs from 'fs';

const filePath = 'e:/project1/src/App.tsx';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Revert Login changes (remove the requirement mapping)
const loginInputRegex = /className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500\/10 focus:border-indigo-600 transition-all font-mono"\s+placeholder="••••••••"\s+value=\{password\}\s+onChange=\{\(e\) => setPassword\(e.target.value\)\}\s+\/>\s+<div className="mt-2 flex flex-wrap gap-2 px-1">[\s\S]*?<\/div>/;

const originalLoginContent = `className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-600 transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />`;

content = content.replace(loginInputRegex, originalLoginContent);


// 2. Find the Register component block
const registerStart = content.indexOf('const Register =');
const registerEnd = content.indexOf('const Profile =');
let registerBlock = content.substring(registerStart, registerEnd);

// 3. Update Register handleSubmit
const oldSubmit = `  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {`;

const newSubmit = `  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Password validation logic
    const hasCapital = /[A-Z]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    
    if (!hasCapital || !hasSpecial || !hasNumber) {
      setError("Password must contain at least one uppercase letter, one special character (@, #, etc.), and one number.");
      return;
    }

    setLoading(true);
    setError("");
    try {`;

registerBlock = registerBlock.replace(oldSubmit, newSubmit);

// 4. Update Register Password Input UI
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

registerBlock = registerBlock.replace(oldInput, newInput);

// 5. Put it all back together
content = content.substring(0, registerStart) + registerBlock + content.substring(registerEnd);

fs.writeFileSync(filePath, content);
console.log('Successfully updated Register component and restored Login component');
