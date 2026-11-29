# CERTIFICATE CENTRAL DYOUTH 2027

ระบบค้นหา ดูตัวอย่าง และดาวน์โหลดเกียรติบัตรกิจกรรมยุวชนประชาธิปไตย ภาคกลาง ประจำปี 2570

## โครงสร้างโปรเจกต์

- `public/config.json` — แหล่งตั้งค่ากลางของหน้าเว็บ (`SITE_NAME`, `LOGO_URL`, `BANNER_URL`, `APPS_SCRIPT_URL`, `FACEBOOK_URL`)
- `apps-script/Code.gs` — ซอร์สโค้ด Google Apps Script Web App สำหรับเชื่อมต่อ Google Sheets กลาง
- `src/` — หน้าเว็บ React + TypeScript + Vite
- `.github/workflows/deploy.yml` — Workflow สำหรับ build และเผยแพร่บน GitHub Pages

## ขั้นตอนการติดตั้งและเผยแพร่สำหรับผู้ดูแลระบบ

### 1) อัปเดตโค้ด Google Apps Script

1. เปิดไฟล์ Google Sheets `CER-CDY2027` (Spreadsheet ID: `1Q5VCltNoepbBQqHDsQ1llD1x5jU7tHLRRXJqJkaUC8k` แผ่นชีต `คลังเกียรติบัตร`)
2. ไปที่เมนู **ส่วนขยาย (Extensions) → Apps Script**
3. คัดลอกโค้ดทั้งหมดจากไฟล์ `apps-script/Code.gs` ไปวางทับโค้ดใน `Code.gs` ของโปรเจกต์เดิม แล้วกดบันทึก (Save)

### 2) อัปเดต Deployment เดิมใน Apps Script

1. กด **Deploy → Manage deployments**
2. กดปุ่ม **Edit** (ไอคอนรูปดินสอ) ของ Web App deployment เดิม เพื่อให้ URL `/exec` เดิมเรียกโค้ดล่าสุด
3. ในช่อง Version เลือก **New version**
4. ตรวจสอบการตั้งค่า:
   - **Execute as**: เลือกบัญชีที่สามารถอ่าน Google Sheet นี้ได้ (`Me`)
   - **Who has access**: เลือก **Anyone** (ให้ผู้เข้าร่วมที่ไม่ได้ลงชื่อเข้าใช้เรียกใช้งานได้ หากนโยบายบัญชีองค์กรอนุญาต)
5. กด **Deploy**

### 3) ทดสอบ API จริงก่อนเปิดใช้งาน

1. เปิดหน้าต่างเบราว์เซอร์แบบไม่ระบุตัวตน (Incognito / Private Window) แล้วทดสอบเรียก URL ต่อไปนี้:
   - `https://script.google.com/macros/s/AKfycbwFWSO96dO6xK-LxuVe-strdOy5N8eTqvS1ucmFBOsHy-EoIlVmen8F3JpybbL1gfRv/exec?action=health`
   - `https://script.google.com/macros/s/AKfycbwFWSO96dO6xK-LxuVe-strdOy5N8eTqvS1ucmFBOsHy-EoIlVmen8F3JpybbL1gfRv/exec?action=projects`
2. ตรวจสอบว่าได้ผลตอบกลับเป็น JSON ที่มี `"ok": true` พร้อมรายชื่อโครงการจริง ไม่ใช่หน้าล็อกอินหรือข้อความผิดพลาด
3. ด้านสิทธิ์การเข้าถึง:
   - **Google Sheets ต้นทาง**: คงสิทธิ์การแก้ไข/เข้าถึงไว้เฉพาะผู้ดูแลระบบ
   - **ไฟล์เกียรติบัตร PDF / Google Drive**: ตั้งสิทธิ์การแชร์ให้ผู้รับสามารถเปิดดูและดาวน์โหลดได้ตามการใช้งาน (เช่น ทุกคนที่มีลิงก์สามารถดูได้)

### 4) เผยแพร่หน้าเว็บผ่าน GitHub Pages

1. นำโค้ดทั้งหมดขึ้น GitHub repository (branch `main` หรือ `master`)
2. ไปที่ **Settings → Pages** ของ repository
3. ในหัวข้อ **Build and deployment → Source** เลือก **GitHub Actions**
4. เมื่อ push โค้ดเข้า branch หลัก Workflow `.github/workflows/deploy.yml` จะติดตั้ง dependencies (`npm ci`), build โปรเจกต์พร้อมกำหนด base path ของ repository อัตโนมัติ และ deploy ขึ้น GitHub Pages
5. หลังเผยแพร่ ตรวจสอบหน้าเว็บจริงผ่าน URL ที่มีชื่อ repository (เช่น `https://<username>.github.io/<repo-name>/`) ว่า `config.json`, CSS และ JavaScript โหลดสำเร็จครบถ้วน

### 5) การดูแลและอัปเดตข้อมูลภายหลัง

- **เมื่อแก้ไข เพิ่ม หรือลบแถวใน Google Sheet**: การค้นหาและรายชื่อโครงการในครั้งถัดไปจะอ่านข้อมูลล่าสุดจากชีตทันที โดย **ไม่ต้อง deploy เว็บไซต์หรือ Apps Script ซ้ำ**
- **เมื่อแก้ไขไฟล์ `apps-script/Code.gs`**: ต้องอัปเดต Apps Script deployment (**Deploy → Manage deployments → Edit → New version → Deploy**)
- **เมื่อแก้ไขโค้ดหน้าเว็บ หรือไฟล์ `public/config.json`** (เช่น เพิ่ม `FACEBOOK_URL`): ต้อง commit และ push เพื่อเผยแพร่หน้าเว็บเวอร์ชันใหม่

## การรันทดสอบในเครื่อง

```bash
npm install
npm run dev
npm run build
```
