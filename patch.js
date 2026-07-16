import fs from 'fs';
let code = fs.readFileSync('src/components/Sidebar.tsx', 'utf8');
code = code.replace(/<div className="p-4 bg-\[#08162B\]\/50[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/, '');
fs.writeFileSync('src/components/Sidebar.tsx', code);
