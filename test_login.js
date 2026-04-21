import { supabaseMock } from './src/infrastructure/supabaseMock.js';

async function run() {
  try {
    const res = await supabaseMock.signIn('admin@company.com', 'Password123!');
    console.log("Result:", res);
  } catch (e) {
    console.log("Error:", e);
  }
}
run();
