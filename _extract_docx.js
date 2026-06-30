const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const docxPath = 'C:/Users/Ray/Documents/xwechat_files/wxid_55eec9fqyn5a22_ac8e/temp/RWTemp/2026-06/555dcd7c64f5b396764561b96b83a8ff/hr端使用场景及需求等(3).docx';
const zipPath = path.join(process.env.TEMP, 'docx_temp3.zip');
const extractDir = path.join(process.env.TEMP, 'docx_extract3');

if (fs.existsSync(extractDir)) fs.rmSync(extractDir, { recursive: true });
if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);

fs.copyFileSync(docxPath, zipPath);

execSync(`powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force"`, { encoding: 'utf8' });

const xmlContent = fs.readFileSync(path.join(extractDir, 'word/document.xml'), 'utf8');

// Extract text content from <w:t> tags
const textMatches = xmlContent.match(/<w:t[^>]*>([^<]*)<\/w:t>/g);
if (textMatches) {
  const texts = textMatches.map(t => {
    const m = t.match(/<w:t[^>]*>([^<]*)<\/w:t>/);
    return m ? m[1] : '';
  });
  console.log(texts.join(''));
}
