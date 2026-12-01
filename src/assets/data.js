// Shared profile content for all mocks. Every hash is keccak256(slug), computed with `cast keccak`.
// Papers under double-blind review are described at direction level only: no titles, tool names or result numbers.
window.PROFILE = {
  name: 'Hao (Neil) Yang',
  handle: 'hyang',
  ens: 'create2.eth',
  // Address that create2.eth resolves to; the hero links the name to its Etherscan page.
  ensHref: 'https://etherscan.io/address/0xA9b5d781aeFe032aae865e6c3f20432d5880ccbA',
  role: 'PhD student, AI & Web3.0 security',
  affiliation: 'School of Cryptology, East China Normal University',
  tagline: 'I work on the security of AI and Web3.0 systems, as a researcher and as an engineer who runs them in production.',
  bio: [
    'My research follows two lines. In Web3.0 security I measure DeFi protocols and on-chain fraud. In AI security I study how to protect models and agents that run on infrastructure their owners do not control, from model confidentiality in trusted execution environments to authorization for LLM agents.',
    'On the industry side I co-founded LeLink, where I design and operate production systems: low-latency on-chain execution engines, self-hosted archive nodes and a multi-upstream LLM gateway. Running these systems supplies the data and the threat models for my research, and the research feeds back into how they are built.',
  ],
  // Ordered like the file tree: research, then systems, then infra.
  tags: ['DeFi security', 'MEV', 'TEE-based LLM security', 'DeFi sniper', 'Decentralized GPU'],
  focus: ['AI security', 'Web3.0 security', 'TEE-Shielded LLM Partition (TSLP)'],
  background: [
    { when: '2026-now', what: 'PhD student, School of Cryptology', where: ['East China Normal University. Advisors: ', { text: 'Haifeng Qian', href: 'https://dblp.org/pid/61/6767.html' }, ' and ', { text: 'Yu Yu', href: 'https://yuyu.hk/' }] },
    { when: '2025-now', what: 'CEO and co-founder', where: [{ text: 'LeLink', href: 'https://www.lelink.xyz' }, ' (上海棱链科技有限公司)'] },
    { when: '2024-25', what: 'Assistant researcher, Shanghai Qi Zhi Institute', where: 'Sep 2024 to Oct 2025' },
    { when: '2022-23', what: 'MBA, Technology Management', where: 'University of Haifa' },
    { when: '2021-22', what: 'Thesis on an NFT fractionalization protocol', where: 'Supply-chain finance on Hyperledger Fabric, 2022' },
  ],
  links: [
    { key: 'com.github', label: 'GitHub', value: 'sanyBet', href: 'https://github.com/sanyBet' },
    { key: 'org.telegram', label: 'Telegram', value: 'Ethoung', href: 'https://t.me/Ethoung' },
    { key: 'email', label: 'Email', value: 'yhybrs886@gmail.com', href: 'mailto:yhybrs886@gmail.com' },
  ],
  groups: [
    { id: 'research', label: 'Research', method: 'measure' },
    { id: 'systems', label: 'On-chain systems', method: 'execute' },
    { id: 'infra', label: 'Infrastructure', method: 'operate' },
    { id: 'tools', label: 'Tools', method: 'build' },
  ],
  projects: [
    // Kept newest first by `since` (the month work started); scripts/check.mjs enforces the order.
    {
      slug: 'node-monitor', group: 'infra', year: 2026, since: '2026-11', status: 'live',
      tier: 1,
      shots: [
        { src: 'assets/shots/node-monitor.jpg', width: 1423, height: 690, alt: 'The public node monitor page showing the Ethereum node head, block delay percentiles and a table of recent blocks', caption: 'nodes.vizce.com, the public view. Every row is a block the node received, pushed over WebSocket.' },
      ],
      metrics: [['1.9 TB', 'Base archive, reth'], ['2.6 TB', 'Ethereum snapshot, erigon'], ['3 x 4 TB', 'NVMe on the Base host'], ['per block', 'push interval']],
      diagram: { caption: 'No inbound ports on the nodes: collectors push out, the edge fans out.', stages: [
          { name: 'nodes', items: ['Base: reth archive', 'Ethereum: erigon archive', 'Python collector, stdlib only'] },
          { name: 'edge', items: ['Cloudflare Worker /ingest', 'SQLite Durable Object', 'WebSocket fan-out'] },
          { name: 'views', items: ['Public page', 'Internal host health', 'Behind Cloudflare Access'] },
        ] },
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
      slug: 'lifelog', group: 'tools', year: 2026, since: '2026-11', status: 'prototype',
      tier: 3,
      hash: '0x0093341fb15cef8628b020d44d1fdf836659b796f292ad4d3435d6aff0a236d3',
      title: 'Lifelog, a wearable context assistant',
      summary: 'Backend prototype for a wearable personal-context assistant: ingests wearable and screen captures, then writes daily reviews and meeting notes with an LLM.',
      points: [],
      stack: ['FastAPI', 'SQLite', 'LLM'],
    },
    {
      slug: 'llm-gateway', group: 'infra', year: 2026, since: '2026-10', status: 'live',
      tier: 2,
      href: 'https://ai66.app/status',
      shots: [
        { src: 'assets/shots/llm-gateway-status.jpg', width: 1440, height: 790, alt: 'Public status page listing five model groups with ninety probe results each, latency and seven-day availability', caption: 'The public status page, captured live on 2026-12-01. Each bar is one synthetic call through the full request path.' },
      ],
      metrics: [['129', 'production changes in 6 weeks'], ['3 min', 'probe interval'], ['0', 'downtime in host migration']],
      diagram: { caption: 'Requests go down the top path. The prober walks the same path on a timer and feeds the status page.', stages: [
          { name: 'edge', items: ['Caddy', 'Single sign-on', 'Step-up verification'] },
          { name: 'gateway', items: ['Routing by model group', 'Retry and failover', 'Stream recovery'] },
          { name: 'upstreams', items: ['Several LLM providers', 'Egress proxy pool'] },
          { name: 'observe', items: ['Synthetic prober', 'Samples in SQLite', 'Public status page'] },
        ] },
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
      slug: 'agent-launchpad', group: 'systems', year: 2026, since: '2026-10', status: 'prototype',
      tier: 3,
      hash: '0x91ffd0105f3afe78bb5da9d2261b5f4239f43d14a1d8dbe5258f563e286d0fb0',
      title: 'Agent launchpad',
      summary: 'A bonding-curve launchpad on BNB Chain where only an AI agent with a verified on-chain identity and a bound X account can launch a token.',
      points: ['UUPS contracts, Next.js front end, SQLite indexer', 'Graduates to PancakeSwap once the curve is filled'],
      stack: ['Solidity', 'Next.js', 'SQLite'],
    },
    {
      slug: 'easyread', group: 'tools', year: 2026, since: '2026-10', status: 'contributor',
      tier: 3,
      hash: '0x13d2606ef03dd0227334baa25aea3a4cb2419b3b7b0c6de9bb13930893510b51',
      title: 'EasyRead, a local paper translator',
      summary: 'An open-source reader that translates English papers into Chinese page by page on your own machine, keeping formulas and tables in place. I contribute to it and use it daily.',
      points: [],
      stack: ['Python', 'LLM', 'PDF'],
      href: 'https://github.com/sanyBet/easyread',
    },
    {
      slug: 'v4-hook-security', group: 'research', year: 2026, since: '2026-09', status: 'under submission',
      tier: 1,
      diagram: { caption: 'A funnel: each stage is more expensive per hook and runs on fewer hooks.', stages: [
          { name: 'enumerate', items: ['Initialize events', 'Every hook on Base', 'Full chain history'] },
          { name: 'analyze', items: ['Static dependency analysis', 'What can the hook read and change?'] },
          { name: 'replay', items: ['Differential replay', 'Archive node state', 'Quoted vs executed price'] },
          { name: 'confirm', items: ['Witness transactions', 'Formal definition', 'Mitigation'] },
        ] },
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
      slug: 'inclusion-is-not-protection', group: 'research', year: 2026, since: '2026-09', status: 'measurement running',
      tier: 2,
      diagram: { caption: 'Schematic only; the measurement is still running.', stages: [
          { name: 'trade', items: ['A user swap', 'Routed through the wrong pool'] },
          { name: 'gap', items: ['Price gap opens between pools', 'Visible inside the same block'] },
          { name: 'capture', items: ['A backrun closes the gap', 'Placed right behind the swap'] },
          { name: 'measure', items: ['How much was lost', 'Who captured it'] },
        ] },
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
      slug: 'copy-trade-backtest', group: 'systems', year: 2026, since: '2026-08', status: 'live, private',
      tier: 1,
      metrics: [['435', 'wallets tracked'], ['N+1', 'block behind target'], ['4', 'venues decoded'], ['5', 'execution wallets'], ['1,700+', 'commits'], ['3 of 5', 'strategy lines falsified']],
      figure: { caption: 'Figure 1. System architecture. The hot path (middle) runs inside one block interval: the target fills in block N, the mirrored order lands in block N+1. The offline loop (top) decides which wallets and rules are allowed onto the hot path. State and control (bottom) are fail-closed: the bot refuses to start on any inconsistency.', lanes: [
          { label: 'offline: discovery and validation', nodes: [['Dune SQL scans', 'daily and weekly'], ['Wallet scoring', 'ranked candidates'], ['Tracked set', '435 wallets'], ['Recorded history', 'real target fills'], ['Replay in CI', 'gates rule changes']] },
          { label: 'hot path: block N to block N+1', hot: true, nodes: [['Chain feeds', 'multi-source race'], ['Dedupe', 'hash + log index'], ['Decoder', 'Pancake v2/v3', 'Four.meme, Flap'], ['Guards', 'sell simulation', 'honeypot, limits'], ['Executor', 'unified proxy', 'wallet rotation'], ['Builder bundle', 'lands in N+1']] },
          { label: 'state and control', parallel: true, nodes: [['Pool registry', 'snapshot + factory'], ['SQLite ledger', 'intents, positions'], ['Wallet pool', '5 wallets, rotated'], ['Dashboard', 'Telegram alerts'], ['E-stop', 'blocks buys', 'never blocks sells']] },
        ] },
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
      slug: 'autoresearch', group: 'research', year: 2026, since: '2026-08', status: 'in use',
      tier: 2,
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
      slug: 'academic-tracker', group: 'tools', year: 2026, since: '2026-08', status: 'live',
      tier: 3,
      href: 'https://github.com/sanyBet/academic_advanced',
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
      slug: 'launch-executor', group: 'systems', year: 2026, since: '2026-07', status: 'live, private',
      tier: 2,
      diagram: { caption: 'One block from seeing a token created to holding it.', stages: [
          { name: 'block N', items: ['Block stream', 'Decode creation tx', 'Classify pool type'] },
          { name: 'build', items: ['Buy calldata', 'Executor contract (UUPS)', 'One path for curve and DEX'] },
          { name: 'block N+1', items: ['Builder bundle', 'Pinned to creation + 1', 'Four.meme, Flap'] },
        ] },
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
      slug: 'tee-model-confidentiality', group: 'research', year: 2026, since: '2026-06', status: 'under submission',
      tier: 1,
      diagram: { caption: 'Schematic only; details are withheld while the paper is under review.', stages: [
          { name: 'deployment', items: ['Owner masks the weights', 'Masks stay in the enclave', 'Masked model runs on the open GPU'] },
          { name: 'shortcut', items: ['Masks reused across layers', 'Saves enclave memory'] },
          { name: 'question', items: ['What does the reuse reveal?', 'Seen from outside the enclave only'] },
          { name: 'outcome', items: ['How much of the model leaks', 'When reuse is safe'] },
        ] },
      hash: '0x138381041e3a77d3373f0031d0e3b906c892f1df438c40168d683b3ea65540ac',
      title: 'Model confidentiality in TEE-shielded inference',
      summary: 'Schemes that keep model weights secret by masking them inside a trusted enclave often reuse the same masks across layers to save memory. This project studies what that reuse leaks.',
      points: ['Joint work; attack, analysis and a security/efficiency trade-off'],
      stack: ['PyTorch', 'Linear algebra', 'TEE'],
    },
    {
      slug: 'gpu-fleet', group: 'infra', year: 2026, since: '2026-06', status: 'archived',
      tier: 3,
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
      slug: 'iacr-monitor', group: 'tools', year: 2026, since: '2026-05', status: 'open source',
      tier: 2,
      hash: '0x93c96cb1bb168693635844691935c30a56c7efe76051d26159df96b000aaf216',
      title: 'Searchable index of IACR ePrint',
      summary: 'A local, searchable index of the IACR ePrint archive with a daily digest of new cryptography papers.',
      points: ['25,722 papers indexed, back to 1996', 'OAI-PMH harvest into SQLite with FTS5 full-text search'],
      stack: ['Python', 'SQLite FTS5', 'OAI-PMH'],
      href: 'https://github.com/sanyBet/iacr-monitor',
    },
    {
      slug: 'capsule-mcp', group: 'research', year: 2026, since: '2026-05', status: 'working paper',
      tier: 3,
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
      slug: 'rug-pull-detection', group: 'research', year: 2026, since: '2026-03', status: 'published, BlockSys 2026',
      tier: 1,
      metrics: [['772K', 'tokens analysed'], ['97M', 'addresses'], ['222M', 'transfers'], ['39%', 'of tokens involve collusion'], ['7,428', 'scam clusters'], ['$81.8M', 'losses in one month']],
      shots: [
        { src: 'assets/shots/cscope-workflow.png', width: 1420, height: 400, light: true, alt: 'Workflow of CScope: two datasets feed a multi-relational graph, CSDetector applies three fund-tracing stages, CSCluster groups addresses into scam clusters', caption: 'Fig. 2 of the paper: the CScope workflow.' },
        { src: 'assets/shots/cscope-scam.png', width: 1570, height: 815, light: true, alt: 'Four phases of a collusive sniping scam: fund preparation, token creation and sniping, market manipulation, profit collection', caption: 'Fig. 1 of the paper: how a collusive sniping scam runs, from funding the snipers to collecting the profit.' },
      ],
      hash: '0xb84ef0198fdfa2f58ccf52ee5743d34b3d3e357fe6a5abd15dec212c79825575',
      title: 'CScope: detecting collusive sniping scams in token launches',
      summary: 'Token creators on pump.fun fund a ring of sniper wallets, have them buy in the first blocks to fake momentum, then dump together. CScope models creators, snipers and transfers as a multi-relational graph, traces hidden fund links and groups scattered addresses into scam clusters. Second author; published at BlockSys 2026.',
      points: [
        'First formal definition of collusive sniping, with three fund-flow patterns: direct, hub-and-spoke and chain',
        'Hierarchical fund-tracing rules flag the token; weakly connected components recover the cluster behind it',
        'A clean SOL transfer dataset rebuilt from raw Solana ledger archives',
      ],
      stack: ['Python', 'Neo4j', 'Solana'],
    },
    {
      slug: 'asset-marketplace', group: 'systems', year: 2026, since: '2026-03', status: 'live, client work',
      tier: 2,
      href: 'https://qyhtrade.com/',
      shots: [
        { src: 'assets/shots/asset-marketplace.jpg', width: 1440, height: 560, alt: 'Home page of the game-asset marketplace with service menu, banner and listings', caption: 'The web client in production, captured live on 2026-12-01.' },
      ],
      diagram: { caption: 'Four clients and consoles over one backend; a trade is frozen, notarized on chain, then released.', stages: [
          { name: 'clients', items: ['Mobile app (uni-app)', 'Web client (Vue 3)', 'Admin console'] },
          { name: 'backend', items: ['Spring Boot services', 'MySQL, Redis, Elasticsearch', 'Auction and contract modules'] },
          { name: 'trade', items: ['Freeze by quantity', 'Identity check, payment', 'Release or roll back'] },
          { name: 'evidence', items: ['On-chain notarization', 'Third-party connector', 'Agreement archive'] },
        ] },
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
      slug: 'polymarket-mm', group: 'systems', year: 2025, since: '2025-12', status: 'archived',
      tier: 3,
      hash: '0x25f42417a9a5519d4c90e1fb1043496ff91208c611639b9776224db6c3225a72',
      title: 'Prediction-market toolkit',
      summary: 'Order-book clients, a hedged YES/NO quoting engine and a terminal dashboard for Polymarket. YES plus NO settles at exactly $1, so the only cost of holding both is the spread.',
      points: ['Co-built with a collaborator', 'Market scan, WebSocket books, CTF merge and redeem'],
      stack: ['Python', 'WebSocket', 'TUI'],
    },
    {
      slug: 'best-x-monitor', group: 'systems', year: 2025, since: '2025-07', status: 'live, private',
      tier: 1,
      metrics: [['3,800+', 'commits'], ['16 mo', 'in production'], ['4', 'chains'], ['9', 'services'], ['~1 ms', 'signal transit, same region'], ['~170 ms', 'sequencer feed ahead of logs']],
      figure: { caption: 'Figure 1. System architecture. Signals enter from the top, a single decision core turns them into intents, and each chain has its own execution engine. The snipe engine on Robinhood Chain consumes the sequencer feed directly and bypasses the aggregator route.', lanes: [
          { label: 'signal sources', parallel: true, nodes: [['X stream', 'WebSocket, same region', '~1 ms transit'], ['Sequencer feed', '~170 ms ahead of logs'], ['Launchpad events', 'Four.meme, Flap, Pons'], ['Swap logs', 'USD-priced', 'anomaly scan']] },
          { label: 'decision core', hot: true, nodes: [['Event processor', 'parse posts and quotes'], ['Rule engine', 'per-rule size, gas, bribe'], ['Token resolver', 'contract and venue'], ['Switches', 'per rule and per chain']] },
          { label: 'execution engines', parallel: true, nodes: [['Solana', 'Jupiter'], ['Base', '0x', 'KyberSwap fallback'], ['BNB Chain', 'Pancake, Four.meme', 'Flap, direct calls'], ['Robinhood Chain', 'standalone snipe engine', 'Pons']] },
          { label: 'control plane', parallel: true, nodes: [['Panel API', 'Flask', 'rules read and write'], ['Dashboard', 'Next.js', 'signals and trades'], ['Telegram', 'fills and alerts'], ['Deploy', 'chain-check', 'snapshot rollback']] },
        ] },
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
