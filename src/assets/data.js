// Shared profile content for all mocks. Every hash is keccak256(slug), computed with `cast keccak`.
// Papers under double-blind review are described at direction level only: no titles, tool names or result numbers.
window.PROFILE = {
  name: 'Hao Yang',
  nameZh: '杨豪',
  handle: 'hyang',
  ens: 'create2.eth', // chosen by the owner on 2026-12-01; registration pending
  role: 'PhD student, cryptography and blockchain',
  affiliation: 'School of Cryptology, East China Normal University',
  tagline: 'I measure how DeFi protocols fail, and build the low-latency systems that trade on them.',
  bio: [
    'My research is empirical: replay real swaps against archive state, count what users actually lost, then explain why.',
    'Outside the papers I run my own Base and Ethereum archive nodes, write execution contracts in Solidity, and build agent tooling that keeps long research projects honest.',
  ],
  focus: ['DeFi security measurement', 'MEV', 'Model confidentiality in TEEs', 'Agent tooling'],
  background: [
    { when: 'now', what: 'PhD student, School of Cryptology', where: 'East China Normal University. Advisors: Haifeng Qian and Yu Yu' },
    { when: 'now', what: 'CEO and co-founder', where: '上海棱链科技有限公司' },
    { when: '2024-25', what: 'Assistant researcher, Shanghai Qi Zhi Institute', where: 'Sep 2024 to Oct 2025' },
    { when: 'earlier', what: 'Thesis on an NFT fractionalization protocol', where: 'Supply-chain finance on Hyperledger Fabric, 2022' },
  ],
  links: [
    { key: 'com.github', label: 'GitHub', value: 'sanyBet', href: 'https://github.com/sanyBet' },
    { key: 'com.twitter', label: 'X', value: 'Hyang1999Neil', href: 'https://x.com/Hyang1999Neil' },
    { key: 'org.telegram', label: 'Telegram', value: 'Ethoung', href: 'https://t.me/Ethoung' },
    { key: 'url', label: 'Nodes', value: 'nodes.vizce.com', href: 'https://nodes.vizce.com/' },
  ],
  groups: [
    { id: 'research', label: 'Research', method: 'measure' },
    { id: 'systems', label: 'On-chain systems', method: 'execute' },
    { id: 'infra', label: 'Infrastructure', method: 'operate' },
    { id: 'tools', label: 'Tools', method: 'build' },
  ],
  projects: [
    {
      slug: 'v4-hook-security', group: 'research', year: 2026, status: 'under submission',
      hash: '0xa228ceb66b67f6150169e2c64b773327b0bf947d453048114aaab1f8c13d8f18',
      title: 'Quote consistency in programmable AMMs',
      summary: 'Uniswap v4 lets a hook run arbitrary code around every swap. This project asks whether the price a user is quoted is the price they actually get, across every hook deployed on Base.',
      points: [
        'Entity set built from Initialize events over the full Base history',
        'Static dependency analysis, then differential replay on an archive node',
        'A formal definition of consistency, with detection and mitigation',
      ],
      stack: ['Solidity', 'Foundry', 'Dune SQL', 'Symbolic execution', 'Python'],
    },
    {
      slug: 'inclusion-is-not-protection', group: 'research', year: 2026, status: 'measurement running',
      hash: '0x1904ea4bd7f1f491ace7404fa6704983d6b3e17bf4072005276b01c28a9664f8',
      title: 'Inclusion is not protection',
      summary: 'When an AMM trade is routed through the wrong pool, the loss does not vanish. This project measures the routing loss on BNB Chain and traces who captures it in the same block.',
      points: [
        'Separates routing loss from what searchers actually extract',
        'Strict pre-trade state recovery for every sampled transaction',
        'Cross-checked against Ethereum for the same period',
      ],
      stack: ['MEV', 'Dune SQL', 'BNB Chain', 'Ethereum'],
    },
    {
      slug: 'tee-model-confidentiality', group: 'research', year: 2026, status: 'under submission',
      hash: '0x138381041e3a77d3373f0031d0e3b906c892f1df438c40168d683b3ea65540ac',
      title: 'Model confidentiality in TEE-shielded inference',
      summary: 'Schemes that keep model weights secret by masking them inside a trusted enclave often reuse the same masks across layers to save memory. This project studies what that reuse leaks.',
      points: ['Joint work; attack, analysis and a security/efficiency trade-off'],
      stack: ['PyTorch', 'Linear algebra', 'TEE'],
    },
    {
      slug: 'rug-pull-detection', group: 'research', year: 2026, status: 'published, BlockSys 2026',
      hash: '0xb84ef0198fdfa2f58ccf52ee5743d34b3d3e357fe6a5abd15dec212c79825575',
      title: 'Fraud detection for pump.fun tokens on Solana',
      summary: 'Graph-based detection of fraudulent token launches on pump.fun: follow the money between token creators and the wallets that feed them, then score each token. Second author; published at BlockSys 2026.',
      points: [
        'Chain-style tracing of creator and mule wallets, up to 60 days back',
        'Transaction graph in Neo4j over terabyte-scale epoch data, loaded in three tiers',
      ],
      stack: ['Python', 'Neo4j', 'Solana'],
    },
    {
      slug: 'capsule-mcp', group: 'research', year: 2026, status: 'working paper',
      hash: '0xe5e59b39042c82292852779d60dfd27511780de8838c3e97022764c964867402',
      title: 'Per-call authorization for LLM agents',
      summary: 'Capability-style authorization for prompt-injectable agents: every tool call is bound to its arguments and session, can be revoked, and is anchored in a tamper-evident log.',
      points: [
        'Assumes the tool server is untrusted and the model can be prompt-injected',
        'A deterministic prototype replays nine pre-registered attack traces',
        'Evaluated on a subset of AgentDojo',
      ],
      stack: ['Python', 'MCP', 'AgentDojo'],
    },
    {
      slug: 'autoresearch', group: 'research', year: 2026, status: 'in use',
      hash: '0xdbfae9502e51bf505440ea0019b89d70b817a0f8fbbc804b97d1c591575c714d',
      title: 'Agent harness for long-horizon research',
      summary: 'An agent harness for long-horizon cryptography research. A state machine and a gate registry drive seven agent roles; the human keeps the right to admit or kill a direction.',
      points: [
        'Local files are the single source of truth, so every run can be audited',
        'Built-in adversary and auditor roles attack each result before it is kept',
      ],
      stack: ['LLM agents', 'Python', 'Cryptography'],
    },
    {
      slug: 'best-x-monitor', group: 'systems', year: 2025, status: 'live, private',
      hash: '0xd8f13760f43bfecd3de3a638e4811907bc223d62d52713ac551b874c2654cedd',
      title: 'Signal-to-fill engine across four chains',
      summary: 'A real-time pipeline from social signal to on-chain fill: streaming ingestion, a rule engine, token resolution and order routing over Solana, Base, BNB Chain and Robinhood Chain. In production since July 2025, 3,800+ commits, nine services.',
      points: [
        'Routes through Jupiter on Solana, 0x and KyberSwap on Base, and direct pool calls on BNB Chain',
        'A signal layer underneath decodes live Swap logs with USD pricing and tracks deployer history across chains',
        'Operator dashboard and Telegram alerts',
      ],
      stack: ['Python', 'WebSocket', 'Flask', 'Next.js'],
    },
    {
      slug: 'launch-executor', group: 'systems', year: 2026, status: 'live, private',
      hash: '0xaab401fd3c9c43cdb8feb9f89835860049d1df8116eed59a335b5331c1cfe244',
      title: 'Launch executor',
      summary: 'A low-latency execution stack for token launches on BNB Chain: decode the creation transaction from the block stream, then land a buy in the very next block.',
      points: [
        'Builder bundles pin the order to creation block + 1',
        'Upgradeable executor contract, one code path for bonding-curve and DEX pools',
        'Supports the Four.meme and Flap launchpads',
      ],
      stack: ['TypeScript', 'viem', 'Solidity', 'Foundry'],
    },
    {
      slug: 'copy-trade-backtest', group: 'systems', year: 2026, status: 'live, private',
      hash: '0x33b07544d5fa2be772225b7788ad3c858f4bf085e8486d4bed39b738ebc786ad',
      title: 'Block N+1 copy-trading engine',
      summary: 'Mirrors 400+ tracked wallets on BNB Chain one block behind the target through private builder bundles, and replays every strategy change against recorded history before it goes near real funds. 1,700+ commits.',
      points: [
        'Sell simulation before every buy; tokens that cannot be sold are blocked',
        'Smart-money discovery pipeline feeds the tracked set; wallet rotation on the execution side',
        'Replays of real transactions run in CI on every change',
        'Backtest lines extend to Solana and other chains; three of five were falsified and dropped',
      ],
      stack: ['TypeScript', 'SQLite', 'Dune SQL', 'GitHub Actions'],
    },
    {
      slug: 'agent-launchpad', group: 'systems', year: 2026, status: 'prototype',
      hash: '0x91ffd0105f3afe78bb5da9d2261b5f4239f43d14a1d8dbe5258f563e286d0fb0',
      title: 'Agent launchpad',
      summary: 'A bonding-curve launchpad on BNB Chain where only an AI agent with a verified on-chain identity and a bound X account can launch a token.',
      points: ['UUPS contracts, Next.js front end, SQLite indexer', 'Graduates to PancakeSwap once the curve is filled'],
      stack: ['Solidity', 'Next.js', 'SQLite'],
    },
    {
      slug: 'asset-marketplace', group: 'systems', year: 2026, status: 'live, client work',
      hash: '0x1957984934cfc96ebf447a8c9fea3f876de1def4039eca1f33f8512a7ae14e34',
      title: 'Game-asset marketplace delivery',
      summary: 'Delivered the auction, contract and blockchain-notarization modules of a live marketplace for game accounts and items, across the mobile app, the web client, the Java backend and the admin console.',
      points: [
        'Auction zone, agreement management and on-chain notarization fees',
        'Quantity-based freeze and release for item trades through a third-party connector',
        'Acceptance testing and load seeding for the client technical review',
      ],
      stack: ['Java', 'Spring Boot', 'Vue', 'uni-app'],
    },
    {
      slug: 'polymarket-mm', group: 'systems', year: 2025, status: 'archived',
      hash: '0x25f42417a9a5519d4c90e1fb1043496ff91208c611639b9776224db6c3225a72',
      title: 'Prediction-market toolkit',
      summary: 'Order-book clients, a hedged YES/NO quoting engine and a terminal dashboard for Polymarket. YES plus NO settles at exactly $1, so the only cost of holding both is the spread.',
      points: ['Co-built with a collaborator', 'Market scan, WebSocket books, CTF merge and redeem'],
      stack: ['Python', 'WebSocket', 'TUI'],
    },
    {
      slug: 'node-monitor', group: 'infra', year: 2026, status: 'live',
      hash: '0x0fc6672c8c7e0e8cb2c373ddd84ae5082139e27307c9ecf5def9ac4367dd50d9',
      title: 'Archive nodes and node monitor',
      summary: 'I run my own Base (reth) and Ethereum (erigon) archive nodes for research and trading. A public page shows their state in real time.',
      points: [
        'Base node: 12-core i7, 62 GB RAM, 3 x 4 TB NVMe',
        'Dependency-free Python collector on each node',
        'Cloudflare Worker with a SQLite Durable Object fans out over WebSocket',
      ],
      stack: ['reth', 'erigon', 'Cloudflare Workers', 'Linux'],
      href: 'https://nodes.vizce.com/',
    },
    {
      slug: 'llm-gateway', group: 'infra', year: 2026, status: 'live',
      hash: '0x75628f63cb267b5e13ef7a1e5091b3377e14d68e3d4e2d8a0cbfbe92de419ef9',
      title: 'Multi-upstream LLM gateway',
      summary: 'A production gateway in front of several LLM providers: synthetic probing every three minutes, automatic retry and failover, a public status page and a zero-downtime host migration. 129 production changes in six weeks.',
      points: [
        'Status page fed by probe samples stored in SQLite',
        'Egress proxy pool and stream recovery when an upstream overloads',
        'Single sign-on with step-up verification for sensitive actions',
      ],
      stack: ['Go', 'Next.js', 'Caddy', 'SQLite'],
    },
    {
      slug: 'gpu-fleet', group: 'infra', year: 2026, status: 'archived',
      hash: '0xbb3f5a12743d1ebfb067d264bea648cf8fab238481ab77f6edff947b873e58c0',
      title: 'GPU fleet operations',
      summary: 'Deployed and ran GPU workers for two compute networks across a fleet of rented machines, with one-command rollout and automated hourly health reports.',
      points: [
        'Batch deploy, status and stop across hosts',
        'Slot-utilization investigation on a 4 x RTX PRO 6000 host',
        'Hourly status automation driven by an agent',
      ],
      stack: ['Python', 'Bash', 'Linux'],
    },
    {
      slug: 'iacr-monitor', group: 'tools', year: 2026, status: 'open source',
      hash: '0x93c96cb1bb168693635844691935c30a56c7efe76051d26159df96b000aaf216',
      title: 'Searchable index of IACR ePrint',
      summary: 'A local, searchable index of the IACR ePrint archive with a daily digest of new cryptography papers.',
      points: ['25,722 papers indexed, back to 1996', 'OAI-PMH harvest into SQLite with FTS5 full-text search'],
      stack: ['Python', 'SQLite FTS5', 'OAI-PMH'],
      href: 'https://github.com/sanyBet/iacr-monitor',
    },
    {
      slug: 'academic-tracker', group: 'tools', year: 2026, status: 'live',
      hash: '0xe6de8c7e6e7fbcf3c75466621bf8c2711dd24a292c00382fc77eff832bba8f58',
      title: 'Daily tracker for new papers',
      summary: 'A self-hosted workbench that pulls arXiv, IACR ePrint and Hugging Face daily papers every day and sorts them by research track, with LLM enrichment and Chinese translation.',
      points: [
        'Accepted-at-venue signals parsed from arXiv comments',
        'Collectors, API and frontend on my own server behind an allowlist',
      ],
      stack: ['Python', 'SQLite', 'LLM'],
    },
    {
      slug: 'easyread', group: 'tools', year: 2026, status: 'contributor',
      hash: '0x13d2606ef03dd0227334baa25aea3a4cb2419b3b7b0c6de9bb13930893510b51',
      title: 'EasyRead, a local paper translator',
      summary: 'An open-source reader that translates English papers into Chinese page by page on your own machine, keeping formulas and tables in place. I contribute to it and use it daily.',
      points: [],
      stack: ['Python', 'LLM', 'PDF'],
      href: 'https://github.com/sanyBet/easyread',
    },
    {
      slug: 'lifelog', group: 'tools', year: 2026, status: 'prototype',
      hash: '0x0093341fb15cef8628b020d44d1fdf836659b796f292ad4d3435d6aff0a236d3',
      title: 'Lifelog, a wearable context assistant',
      summary: 'Backend prototype for a wearable personal-context assistant: ingests wearable and screen captures, then writes daily reviews and meeting notes with an LLM.',
      points: [],
      stack: ['FastAPI', 'SQLite', 'LLM'],
    },
  ],
  toolkit: [
    { area: 'Languages', items: ['Solidity', 'TypeScript', 'Python', 'Go'] },
    { area: 'EVM', items: ['Foundry', 'viem', 'Uniswap v4', 'reth', 'erigon'] },
    { area: 'Data', items: ['Dune SQL', 'SQLite', 'PostgreSQL', 'Pandas'] },
    { area: 'Agents', items: ['Claude Code', 'Codex', 'MCP'] },
    { area: 'Ops', items: ['Linux', 'Docker', 'Cloudflare Workers', 'Caddy'] },
  ],
};

// Live chain head from a public RPC: one request per poll, exponential backoff on failure, paused while the tab is hidden.
window.watchChainHead = function watchChainHead(onUpdate, onOffline) {
  const RPC_URL = 'https://ethereum-rpc.publicnode.com';
  const POLL_MS = 12000;
  const MAX_POLL_MS = 96000;
  const TIMEOUT_MS = 5000;
  const FAILURES_BEFORE_OFFLINE = 2;
  const WEI_PER_GWEI = 1e9;
  let failures = 0;
  let hasSucceeded = false;
  const HASH_PATTERN = /^0x[0-9a-f]{64}$/;
  const QUANTITY_PATTERN = /^0x[0-9a-f]+$/;
  // The RPC is a public third party: every field is checked before it reaches the page.
  const quantity = (block, field) => {
    if (typeof block[field] !== 'string' || !QUANTITY_PATTERN.test(block[field])) throw new Error(`RPC block has an invalid ${field}`);
    return parseInt(block[field], 16);
  };
  function parseHead(payload) {
    const block = payload && payload.result;
    if (!block || typeof block !== 'object') throw new Error('RPC response has no block');
    if (typeof block.hash !== 'string' || !HASH_PATTERN.test(block.hash)) throw new Error('RPC block has an invalid hash');
    if (!Array.isArray(block.transactions)) throw new Error('RPC block has no transaction list');
    const gasLimit = quantity(block, 'gasLimit');
    if (gasLimit === 0) throw new Error('RPC block has a zero gasLimit');
    return {
      block: quantity(block, 'number'),
      gasGwei: quantity(block, 'baseFeePerGas') / WEI_PER_GWEI,
      hash: block.hash,
      timestamp: quantity(block, 'timestamp'),
      gasUsed: quantity(block, 'gasUsed'),
      gasLimit,
      txCount: block.transactions.length,
    };
  }
  // Starts inside a promise so that a synchronous throw while building the request also reaches the retry path.
  const fetchHead = () => Promise.resolve().then(() => fetch(RPC_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_getBlockByNumber', params: ['latest', false] }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })).then((response) => {
    if (!response.ok) throw new Error(`RPC answered HTTP ${response.status}`);
    return response.json();
  }).then(parseHead);
  function poll() {
    if (document.hidden) return setTimeout(poll, POLL_MS);
    return fetchHead().then((head) => {
      failures = 0;
      hasSucceeded = true;
      onUpdate(head);
      setTimeout(poll, POLL_MS);
    }).catch((error) => {
      failures += 1;
      console.warn(`chain head poll failed (${failures} in a row) against ${RPC_URL}`, error);
      if ((failures >= FAILURES_BEFORE_OFFLINE || !hasSucceeded) && onOffline) onOffline();
      setTimeout(poll, Math.min(POLL_MS * 2 ** failures, MAX_POLL_MS));
    });
  }
  poll();
};
