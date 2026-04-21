const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));

  await page.goto('http://localhost:5173/login');
  
  // Fill form
  await page.type('input[type="email"]', 'admin@company.com');
  await page.type('input[type="password"]', 'Password123!');
  
  // Click Sign In button
  await page.click('button[type="submit"]');
  
  // Wait a bit
  await new Promise(r => setTimeout(r, 2000));
  
  // Print HTML
  const html = await page.content();
  console.log('HTML after click:', html.substring(0, 500) + '...');
  
  await browser.close();
})();
