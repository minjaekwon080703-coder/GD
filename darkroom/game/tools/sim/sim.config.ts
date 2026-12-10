import { defineConfig } from 'vitest/config';
// Run the balance bot: npx vitest run --config tools/sim/sim.config.ts
export default defineConfig({ define: { __CARD_ART__: '[]' }, test: { include: ['tools/sim/**/*.sim.ts'], environment: 'node', testTimeout: 600000 } });
