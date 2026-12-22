'use strict';
const { runSelfTest } = require('../lib/selftest');

(async () => {
  const base = process.argv[2] || process.env.SELFTEST_BASE_URL || 'https://pegalink.xyz';
  const result = await runSelfTest({ base });
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exit(1);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
