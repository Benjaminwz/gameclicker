// tests/run.js
// 執行所有測試：在專案資料夾打  node tests/run.js
// （不需要 npm install，也不需要網路。）

import { runAll } from './harness.js';
import './scoring.test.js';
import './format.test.js';
import './sim.test.js';
import './content.test.js';
import './answers.test.js';
import './storage.test.js';
import './phys.test.js';
import './labroom.test.js';
import './labsim.test.js';

const failed = await runAll();
process.exitCode = failed ? 1 : 0;
