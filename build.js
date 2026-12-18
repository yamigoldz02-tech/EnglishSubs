const fs = require('fs');
const path = require('path');

const srcDir = __dirname;
const wwwDir = path.join(__dirname, 'www');

// Clean and recreate www directory
if (fs.existsSync(wwwDir)) {
  fs.rmSync(wwwDir, { recursive: true, force: true });
}
fs.mkdirSync(wwwDir, { recursive: true });

function copyRecursiveSync(src, dest) {
  const exists = fs.existsSync(src);
  const stats = exists && fs.statSync(src);
  const isDirectory = exists && stats.isDirectory();

  if (isDirectory) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    fs.readdirSync(src).forEach((childItemName) => {
      // Skip non-runtime dev files, build artifacts, raw datasets, and VCS/tooling directories
      if (['node_modules', 'android', 'ios', '.git', '.github', '.vscode', '.cursor', '.cursorrules', '.windsurfrules', '.editorconfig', '.gitattributes', '.gitignore', 'www', '.agents', '.gemini', 'docs', 'playwright-report', 'test-results', 'textures', 'verify.js', 'start_server.bat', 'package.json', 'package-lock.json', 'build.js', 'README.md', 'Баня.csv'].includes(childItemName)) {
        return;
      }
      copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName));
    });
  } else {
    fs.copyFileSync(src, dest);
  }
}

console.log('Copying web assets to www/...');
copyRecursiveSync(srcDir, wwwDir);
console.log('Build completed successfully!');
