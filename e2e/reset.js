// Remove the e2e database so every run starts from the sample data.
const fs = require('fs');
try {
  fs.unlinkSync('e2e/e2e.db');
} catch {
  /* already gone */
}
