import { useState, useEffect, useMemo, useCallback, useRef, Component } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, CartesianGrid, AreaChart, Area
} from "recharts";

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const PRIORITY_LEVELS = ["High", "Medium", "Low"];
const AIRDROP_TYPES   = ["L1", "L2", "DeFi", "DAO", "NFT"];
const PROJECT_TYPES   = ["L1", "L2", "DeFi", "GameFi", "NFT", "Infra", "DAO"];
const CHECK_FREQS     = ["Daily", "Weekly", "Monthly", "One-time"];
const NET_PHASES      = ["Testnet", "Mainnet"];
const MAINNET_CATS    = ["Bridging", "Liquidity Provision", "Staking", "Governance", "Volume Trading"];
const TESTNET_CATS    = ["Node Running", "Faucet/Test Tx", "Incentivized Beta", "Galxe/Zealy Quests"];
const FULL_MONTHS     = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const SHORT_MONTHS    = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const PIE_COLORS      = ["#8b5cf6","#06b6d4","#f59e0b","#10b981","#f43f5e","#ec4899","#64748b"];
const SIDEBAR_W       = 210;

// ─── THEMES ──────────────────────────────────────────────────────────────────
const THEMES = {
  dark: {
    name:"Cyber Dark", icon:"⬡",
    bg:"#0a0a0f", surface:"rgba(255,255,255,0.04)", surfaceHover:"rgba(255,255,255,0.07)",
    border:"rgba(139,92,246,0.2)", borderHover:"rgba(139,92,246,0.5)",
    text:"#e2e8f0", textMuted:"#94a3b8", textDim:"#475569",
    accent:"#8b5cf6", accentGlow:"rgba(139,92,246,0.3)", accent2:"#06b6d4",
    headerBg:"rgba(10,10,15,0.88)", sidebarBg:"rgba(10,10,15,0.97)",
    modalBg:"#0f0f1a", cardGlow:"0 0 30px rgba(139,92,246,0.1)",
    inputBg:"rgba(255,255,255,0.05)",
    kpiGrad1:"linear-gradient(135deg,#1a0a2e,#16213e)",
    kpiGrad2:"linear-gradient(135deg,#0a1628,#1a2744)",
    kpiGrad3:"linear-gradient(135deg,#0a1a0a,#0d2818)",
    kpiGrad4:"linear-gradient(135deg,#1a0f00,#2a1800)",
    chartGrid:"rgba(255,255,255,0.05)", positive:"#10b981", negative:"#f43f5e",
  },
  light: {
    name:"Clean Light", icon:"◈",
    bg:"#f8fafc", surface:"rgba(255,255,255,0.92)", surfaceHover:"#ffffff",
    border:"rgba(148,163,184,0.3)", borderHover:"rgba(99,102,241,0.4)",
    text:"#0f172a", textMuted:"#475569", textDim:"#94a3b8",
    accent:"#6366f1", accentGlow:"rgba(99,102,241,0.2)", accent2:"#0891b2",
    headerBg:"rgba(248,250,252,0.92)", sidebarBg:"rgba(241,245,249,0.98)",
    modalBg:"#ffffff", cardGlow:"0 4px 24px rgba(99,102,241,0.1)",
    inputBg:"rgba(0,0,0,0.04)",
    kpiGrad1:"linear-gradient(135deg,#eef2ff,#e0e7ff)",
    kpiGrad2:"linear-gradient(135deg,#eff6ff,#dbeafe)",
    kpiGrad3:"linear-gradient(135deg,#f0fdf4,#dcfce7)",
    kpiGrad4:"linear-gradient(135deg,#fffbeb,#fef3c7)",
    chartGrid:"rgba(0,0,0,0.06)", positive:"#059669", negative:"#dc2626",
  },
  oled: {
    name:"Midnight OLED", icon:"◉",
    bg:"#000000", surface:"rgba(255,255,255,0.03)", surfaceHover:"rgba(255,255,255,0.06)",
    border:"rgba(56,189,248,0.15)", borderHover:"rgba(56,189,248,0.4)",
    text:"#f1f5f9", textMuted:"#64748b", textDim:"#334155",
    accent:"#38bdf8", accentGlow:"rgba(56,189,248,0.25)", accent2:"#818cf8",
    headerBg:"rgba(0,0,0,0.97)", sidebarBg:"#000000",
    modalBg:"#050505", cardGlow:"0 0 40px rgba(56,189,248,0.08)",
    inputBg:"rgba(255,255,255,0.03)",
    kpiGrad1:"linear-gradient(135deg,#000510,#001020)",
    kpiGrad2:"linear-gradient(135deg,#050010,#10001a)",
    kpiGrad3:"linear-gradient(135deg,#001005,#001510)",
    kpiGrad4:"linear-gradient(135deg,#100a00,#1a1000)",
    chartGrid:"rgba(255,255,255,0.04)", positive:"#10b981", negative:"#f43f5e",
  },
};

const PRIORITY_CFG = {
  High:   { color:"#f43f5e", bg:"rgba(244,63,94,0.15)"  },
  Medium: { color:"#f59e0b", bg:"rgba(245,158,11,0.15)" },
  Low:    { color:"#10b981", bg:"rgba(16,185,129,0.15)" },
};

const TYPE_CFG = {
  L1:     { color:"#8b5cf6", bg:"rgba(139,92,246,0.15)"  },
  L2:     { color:"#06b6d4", bg:"rgba(6,182,212,0.15)"   },
  DeFi:   { color:"#f59e0b", bg:"rgba(245,158,11,0.15)"  },
  DAO:    { color:"#ec4899", bg:"rgba(236,72,153,0.15)"  },
  NFT:    { color:"#10b981", bg:"rgba(16,185,129,0.15)"  },
  GameFi: { color:"#f97316", bg:"rgba(249,115,22,0.15)"  },
  Infra:  { color:"#64748b", bg:"rgba(100,116,139,0.15)" },
};

// ─── HISTORICAL DATABASE ──────────────────────────────────────────────────────
const HISTORICAL = [
  { id:"h001", title:"OmiseGO (OMG) Airdrop",       date:"2017-09-14", description:"First major ETH airdrop to holders ≥0.1 ETH. ~$30M distributed.",              externalLink:"https://coinmarketcap.com/currencies/omg-network/", eventType:"HistoricalLaunch", tag:"L2"   },
  { id:"h002", title:"Ontology (ONT) Airdrop",       date:"2018-03-01", description:"Airdropped to NEO holders. One of the largest early Asian airdrops.",            externalLink:"https://coinmarketcap.com/currencies/ontology/",    eventType:"HistoricalLaunch", tag:"L1"   },
  { id:"h003", title:"Stellar (XLM) $125M Drop",     date:"2018-06-27", description:"Stellar distributed $125M in XLM via Keybase partnership.",                      externalLink:"https://coinmarketcap.com/currencies/stellar/",     eventType:"HistoricalLaunch", tag:"L1"   },
  { id:"h004", title:"Uniswap V1 Launch",             date:"2018-11-02", description:"The protocol that defined DeFi airdrops launched on mainnet.",                   externalLink:"https://uniswap.org",                               eventType:"HistoricalLaunch", tag:"DeFi" },
  { id:"h005", title:"Algorand (ALGO) Airdrop",       date:"2019-06-21", description:"Dutch auction + airdrop. ~25M ALGO to early participants.",                      externalLink:"https://coinmarketcap.com/currencies/algorand/",    eventType:"HistoricalLaunch", tag:"L1"   },
  { id:"h006", title:"Compound (COMP) Launch",        date:"2020-06-15", description:"COMP liquidity mining triggered DeFi Summer. $100M+ in governance tokens.",      externalLink:"https://compound.finance",                          eventType:"HistoricalLaunch", tag:"DeFi" },
  { id:"h007", title:"Balancer (BAL) Airdrop",        date:"2020-06-23", description:"BAL retroactive to LPs. ~145,000 BAL total distributed.",                        externalLink:"https://balancer.fi",                               eventType:"HistoricalLaunch", tag:"DeFi" },
  { id:"h008", title:"YFI (Yearn) Launch",            date:"2020-07-17", description:"Zero pre-mine. Farming only. Went $0 → $40k+.",                                  externalLink:"https://yearn.finance",                             eventType:"HistoricalLaunch", tag:"DeFi" },
  { id:"h009", title:"SushiSwap (SUSHI) Launch",      date:"2020-08-28", description:"Vampire attack on Uniswap. SUSHI distributed to all Uni LPs.",                   externalLink:"https://sushi.com",                                 eventType:"HistoricalLaunch", tag:"DeFi" },
  { id:"h010", title:"Uniswap (UNI) Airdrop",         date:"2020-09-17", description:"Historic 400 UNI drop ($1.2k launch → $12k peak). 150M UNI total.",              externalLink:"https://uniswap.org",                               eventType:"HistoricalLaunch", tag:"DeFi" },
  { id:"h011", title:"1inch (1INCH) Airdrop",          date:"2020-12-25", description:"Christmas drop. Up to 10,000 1INCH per wallet.",                                 externalLink:"https://1inch.io",                                  eventType:"HistoricalLaunch", tag:"DeFi" },
  { id:"h012", title:"dYdX (DYDX) Airdrop",           date:"2021-09-08", description:"Retroactive to traders. Min 310 DYDX. Some wallets 9,529 DYDX (~$65k).",         externalLink:"https://dydx.exchange",                             eventType:"HistoricalLaunch", tag:"DeFi" },
  { id:"h013", title:"ENS Airdrop",                   date:"2021-11-08", description:"Avg user ~800 ENS (~$50k at peak). Based on .eth registration.",                  externalLink:"https://ens.domains",                               eventType:"HistoricalLaunch", tag:"Infra"},
  { id:"h014", title:"Arbitrum Mainnet Opens",         date:"2021-08-31", description:"Arbitrum One public launch. All early users qualified for ARB airdrop.",          externalLink:"https://arbitrum.io",                               eventType:"HistoricalLaunch", tag:"L2"   },
  { id:"h015", title:"Optimism Mainnet Launch",        date:"2021-12-16", description:"Optimism public launch — precursor to massive OP token airdrop.",                 externalLink:"https://optimism.io",                               eventType:"HistoricalLaunch", tag:"L2"   },
  { id:"h016", title:"ApeCoin (APE) Airdrop",          date:"2022-03-17", description:"BAYC/MAYC/BAKC holders received APE. BAYC peak value ~$140k.",                   externalLink:"https://apecoin.com",                               eventType:"HistoricalLaunch", tag:"NFT"  },
  { id:"h017", title:"Optimism (OP) Airdrop #1",       date:"2022-05-31", description:"248,699 addresses. Avg ~1,082 OP. Bridge users and Gitcoin donors included.",     externalLink:"https://optimism.io",                               eventType:"HistoricalLaunch", tag:"L2"   },
  { id:"h018", title:"Ethereum Merge (PoS)",           date:"2022-09-15", description:"ETH moves to Proof of Stake. ETHPoW fork airdropped to all ETH holders.",         externalLink:"https://ethereum.org",                              eventType:"HistoricalLaunch", tag:"L1"   },
  { id:"h019", title:"Blur NFT Marketplace Launch",    date:"2022-10-19", description:"Launched with airdrop seeds. S1+S2 later distributed hundreds of millions.",      externalLink:"https://blur.io",                                   eventType:"HistoricalLaunch", tag:"NFT"  },
  { id:"h020", title:"Blur (BLUR) Season 1 Airdrop",   date:"2023-02-14", description:"Valentine's Day drop. $300M+ to NFT listers on the platform.",                   externalLink:"https://blur.io",                                   eventType:"HistoricalLaunch", tag:"NFT"  },
  { id:"h021", title:"Arbitrum (ARB) Airdrop",         date:"2023-03-23", description:"625K wallets. Avg ~1,750 ARB. Largest L2 airdrop of its time.",                   externalLink:"https://arbitrum.io",                               eventType:"HistoricalLaunch", tag:"L2"   },
  { id:"h022", title:"zkSync Era Mainnet Alpha",        date:"2023-03-24", description:"zkSync Era public launch. All activity from this date counted toward airdrop.",   externalLink:"https://zksync.io",                                 eventType:"HistoricalLaunch", tag:"L2"   },
  { id:"h023", title:"Aptos (APT) Airdrop",            date:"2023-01-11", description:"Retroactive to testnet participants. 150M APT total supply.",                      externalLink:"https://aptoslabs.com",                             eventType:"HistoricalLaunch", tag:"L1"   },
  { id:"h024", title:"Sui (SUI) Mainnet Launch",        date:"2023-05-03", description:"Sui mainnet + token. Testnet participants received allocation.",                   externalLink:"https://sui.io",                                    eventType:"HistoricalLaunch", tag:"L1"   },
  { id:"h025", title:"Celestia (TIA) Airdrop",         date:"2023-10-31", description:"Modular DA layer. Distributed to ETH stakers, validators, GitHub devs.",          externalLink:"https://celestia.org",                              eventType:"HistoricalLaunch", tag:"Infra"},
  { id:"h026", title:"Pyth Network (PYTH) Airdrop",    date:"2023-11-20", description:"255M PYTH to 90,000 wallets. Retroactive for DeFi protocol users.",                externalLink:"https://pyth.network",                              eventType:"HistoricalLaunch", tag:"Infra"},
  { id:"h027", title:"Starknet (STRK) Airdrop",        date:"2024-02-20", description:"700M STRK to ETH stakers, GitHub devs, rollup users.",                            externalLink:"https://starknet.io",                               eventType:"HistoricalLaunch", tag:"L2"   },
  { id:"h028", title:"Jito (JTO) Airdrop",             date:"2024-01-22", description:"Solana liquid staking + MEV. Distributed to stakers and vault depositors.",        externalLink:"https://jito.network",                              eventType:"HistoricalLaunch", tag:"DeFi" },
  { id:"h029", title:"Jupiter (JUP) Airdrop",          date:"2024-01-31", description:"1B JUP to past users. Avg ~1,000 JUP (~$800 at launch).",                         externalLink:"https://jup.ag",                                    eventType:"HistoricalLaunch", tag:"DeFi" },
  { id:"h030", title:"Wormhole (W) Airdrop",           date:"2024-04-03", description:"617M W to past bridge users and xGovern holders.",                                 externalLink:"https://wormhole.com",                              eventType:"HistoricalLaunch", tag:"Infra"},
  { id:"h031", title:"Ethena (ENA) Airdrop",           date:"2024-04-02", description:"750M ENA to shards campaign participants.",                                         externalLink:"https://ethena.fi",                                 eventType:"HistoricalLaunch", tag:"DeFi" },
  { id:"h032", title:"Taiko Mainnet Launch",            date:"2024-05-27", description:"Type-1 ZK-EVM. TAIKO distributed to testnet contributors.",                        externalLink:"https://taiko.xyz",                                 eventType:"HistoricalLaunch", tag:"L2"   },
  { id:"h033", title:"LayerZero (ZRO) Airdrop",        date:"2024-06-20", description:"Proof-of-donation model. ~320M ZRO distributed across chains.",                    externalLink:"https://layerzero.network",                         eventType:"HistoricalLaunch", tag:"Infra"},
  { id:"h034", title:"zkSync (ZK) Airdrop",            date:"2024-06-17", description:"17.5% of supply airdropped. 695K wallets eligible.",                               externalLink:"https://zksync.io",                                 eventType:"HistoricalLaunch", tag:"L2"   },
  { id:"h035", title:"Scroll (SCR) Airdrop",           date:"2024-10-22", description:"ZK-EVM rollup. SCR to early adopters and bridge users.",                           externalLink:"https://scroll.io",                                 eventType:"HistoricalLaunch", tag:"L2"   },
  { id:"h036", title:"EigenLayer (EIGEN) Airdrop",     date:"2024-10-01", description:"Restaking protocol. EIGEN to restakers and delegators.",                           externalLink:"https://eigenlayer.xyz",                            eventType:"HistoricalLaunch", tag:"Infra"},
  { id:"h037", title:"Hyperliquid (HYPE) Airdrop",     date:"2024-11-29", description:"Largest airdrop of 2024: 310M HYPE. Some wallets received $1M+.",                 externalLink:"https://hyperliquid.xyz",                           eventType:"HistoricalLaunch", tag:"DeFi" },
  { id:"h038", title:"Movement (MOVE) Airdrop",        date:"2024-12-09", description:"Move-EVM chain. Testnet + early users received MOVE.",                             externalLink:"https://movementlabs.xyz",                          eventType:"HistoricalLaunch", tag:"L1"   },
  { id:"h039", title:"Berachain (BERA) Mainnet",       date:"2025-02-06", description:"Proof of Liquidity chain. BERA to testnet participants and NFT holders.",           externalLink:"https://berachain.com",                             eventType:"HistoricalLaunch", tag:"L1"   },
  { id:"h040", title:"Kaito (KAITO) Airdrop",          date:"2025-02-19", description:"Crypto intelligence platform. KAITO to Yapper NFT holders.",                       externalLink:"https://kaito.ai",                                  eventType:"HistoricalLaunch", tag:"Infra"},
  { id:"h041", title:"Story Protocol (IP) Launch",     date:"2025-03-18", description:"IP licensing blockchain. Airdrop to validators and early community.",               externalLink:"https://storyprotocol.xyz",                         eventType:"HistoricalLaunch", tag:"Infra"},
  { id:"h042", title:"MegaETH Testnet Active",         date:"2025-03-10", description:"Real-time blockchain targeting 100k TPS. Testnet active, mainnet TBA.",             externalLink:"https://megaeth.systems",                           eventType:"UpcomingTGE",     tag:"L2"   },
  { id:"h043", title:"Monad Testnet Farming",          date:"2025-04-01", description:"High-performance EVM L1. Active testnet — farm now for expected airdrop.",          externalLink:"https://monad.xyz",                                 eventType:"UpcomingTGE",     tag:"L1"   },
  { id:"h044", title:"Initia (INIT) TGE",              date:"2025-04-24", description:"Interwoven rollup ecosystem. INIT to testnet validators and quest completers.",      externalLink:"https://initia.xyz",                                eventType:"HistoricalLaunch", tag:"L1"   },
  { id:"h045", title:"Linea (LINEA) Token TGE",        date:"2025-04-22", description:"ConsenSys ZK-EVM rollup token launch. Airdrop to mainnet users.",                   externalLink:"https://linea.build",                               eventType:"HistoricalLaunch", tag:"L2"   },
];

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const DEMO_PROJECTS = [
  { id:"d001", projectName:"ZkSync Era",        fundingAmount:"$458M", priority:"High",   type:"L2",   checkInFrequency:"Daily",   investedAmount:2500, guideLink:"https://era.zksync.io",        notes:"Bridge ETH daily, use official DEX.",   lastUpdated:Date.now()-86400000   },
  { id:"d002", projectName:"LayerZero Protocol",fundingAmount:"$263M", priority:"High",   type:"L1",   checkInFrequency:"Weekly",  investedAmount:1200, guideLink:"https://layerzero.network",    notes:"Cross-chain messaging. Use Stargate.",  lastUpdated:Date.now()-172800000  },
  { id:"d003", projectName:"Eigenlayer",         fundingAmount:"$100M", priority:"Medium", type:"DeFi", checkInFrequency:"Monthly", investedAmount:800,  guideLink:"https://app.eigenlayer.xyz",   notes:"Restaking protocol.",                  lastUpdated:Date.now()-604800000  },
  { id:"d004", projectName:"Monad",              fundingAmount:"$225M", priority:"High",   type:"L1",   checkInFrequency:"Daily",   investedAmount:0,    guideLink:"https://monad.xyz",            notes:"Testnet phase active.",                lastUpdated:Date.now()-3600000    },
];

const MOCK_PORTFOLIO = [
  { id:"p001", projectName:"Uniswap",             tokenTicker:"UNI",   airdropDate:"2020-09-17", tokensReceived:400,  worthAtLaunchUSD:1200,  totalSpentUSD:45,   netProfitUSD:1155,  networkPhase:"Mainnet", activityCategory:"Volume Trading",    projectType:"DeFi"  },
  { id:"p002", projectName:"1inch",               tokenTicker:"1INCH", airdropDate:"2020-12-25", tokensReceived:2347, worthAtLaunchUSD:1850,  totalSpentUSD:120,  netProfitUSD:1730,  networkPhase:"Mainnet", activityCategory:"Volume Trading",    projectType:"DeFi"  },
  { id:"p003", projectName:"dYdX",                tokenTicker:"DYDX",  airdropDate:"2021-09-08", tokensReceived:1200, worthAtLaunchUSD:9600,  totalSpentUSD:280,  netProfitUSD:9320,  networkPhase:"Mainnet", activityCategory:"Volume Trading",    projectType:"DeFi"  },
  { id:"p004", projectName:"Ethereum Name Svc",   tokenTicker:"ENS",   airdropDate:"2021-11-08", tokensReceived:780,  worthAtLaunchUSD:16380, totalSpentUSD:95,   netProfitUSD:16285, networkPhase:"Mainnet", activityCategory:"Governance",        projectType:"Infra" },
  { id:"p005", projectName:"Optimism",            tokenTicker:"OP",    airdropDate:"2022-05-31", tokensReceived:1082, worthAtLaunchUSD:1515,  totalSpentUSD:340,  netProfitUSD:1175,  networkPhase:"Mainnet", activityCategory:"Bridging",          projectType:"L2"    },
  { id:"p006", projectName:"Arbitrum",            tokenTicker:"ARB",   airdropDate:"2023-03-23", tokensReceived:1750, worthAtLaunchUSD:2100,  totalSpentUSD:480,  netProfitUSD:1620,  networkPhase:"Mainnet", activityCategory:"Bridging",          projectType:"L2"    },
  { id:"p007", projectName:"zkSync Era",          tokenTicker:"ZK",    airdropDate:"2024-06-17", tokensReceived:3500, worthAtLaunchUSD:840,   totalSpentUSD:920,  netProfitUSD:-80,   networkPhase:"Mainnet", activityCategory:"Bridging",          projectType:"L2"    },
  { id:"p008", projectName:"Starknet",            tokenTicker:"STRK",  airdropDate:"2024-02-20", tokensReceived:8200, worthAtLaunchUSD:18040, totalSpentUSD:210,  netProfitUSD:17830, networkPhase:"Mainnet", activityCategory:"Staking",           projectType:"L2"    },
  { id:"p009", projectName:"Celestia",            tokenTicker:"TIA",   airdropDate:"2023-10-31", tokensReceived:420,  worthAtLaunchUSD:2940,  totalSpentUSD:0,    netProfitUSD:2940,  networkPhase:"Mainnet", activityCategory:"Staking",           projectType:"Infra" },
  { id:"p010", projectName:"Hyperliquid",         tokenTicker:"HYPE",  airdropDate:"2024-11-29", tokensReceived:4200, worthAtLaunchUSD:12600, totalSpentUSD:180,  netProfitUSD:12420, networkPhase:"Mainnet", activityCategory:"Volume Trading",    projectType:"DeFi"  },
  { id:"p011", projectName:"LayerZero",           tokenTicker:"ZRO",   airdropDate:"2024-06-20", tokensReceived:450,  worthAtLaunchUSD:1800,  totalSpentUSD:1240, netProfitUSD:560,   networkPhase:"Mainnet", activityCategory:"Bridging",          projectType:"Infra" },
  { id:"p012", projectName:"Aptos Testnet",       tokenTicker:"APT",   airdropDate:"2023-01-11", tokensReceived:300,  worthAtLaunchUSD:3000,  totalSpentUSD:0,    netProfitUSD:3000,  networkPhase:"Testnet", activityCategory:"Incentivized Beta",  projectType:"L1"    },
  { id:"p013", projectName:"Pyth Network",        tokenTicker:"PYTH",  airdropDate:"2023-11-20", tokensReceived:2800, worthAtLaunchUSD:1120,  totalSpentUSD:35,   netProfitUSD:1085,  networkPhase:"Mainnet", activityCategory:"Staking",           projectType:"Infra" },
  { id:"p014", projectName:"Jupiter",             tokenTicker:"JUP",   airdropDate:"2024-01-31", tokensReceived:1200, worthAtLaunchUSD:960,   totalSpentUSD:60,   netProfitUSD:900,   networkPhase:"Mainnet", activityCategory:"Volume Trading",    projectType:"DeFi"  },
  { id:"p015", projectName:"Ethena",              tokenTicker:"ENA",   airdropDate:"2024-04-02", tokensReceived:6200, worthAtLaunchUSD:5580,  totalSpentUSD:400,  netProfitUSD:5180,  networkPhase:"Mainnet", activityCategory:"Liquidity Provision",projectType:"DeFi"  },
];

// ─── UTILITIES ────────────────────────────────────────────────────────────────
const genId  = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,9)}`;
const fmt$   = (n) => new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:0,maximumFractionDigits:0}).format(n||0);
const fmtD   = (ts) => !ts ? "—" : new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric"}).format(new Date(ts));
const fmtROI = (spent, gained) => { if (!spent) return "∞%"; const r=((gained-spent)/spent*100); return `${r>0?"+":""}${r.toFixed(1)}%`; };
const clamp  = (v,mn,mx) => Math.min(Math.max(v,mn),mx);

// ─── HYDRATION-SAFE LOCALSTORAGE ──────────────────────────────────────────────
function useLocalStorage(key, initial) {
  const [hydrated, setHydrated] = useState(false);
  const [val, setVal]           = useState(initial);

  useEffect(() => {
    try { const raw = window.localStorage.getItem(key); if (raw) setVal(JSON.parse(raw)); }
    catch {}
    setHydrated(true);
  }, [key]);

  const set = useCallback((upd) => {
    setVal(prev => {
      const next = typeof upd === "function" ? upd(prev) : upd;
      try { window.localStorage.setItem(key, JSON.stringify(next)); } catch {}
      return next;
    });
  }, [key]);

  return [val, set, hydrated];
}

// ─── ERROR BOUNDARY ───────────────────────────────────────────────────────────
class ErrorBoundary extends Component {
  constructor(p) { super(p); this.state = { err:null }; }
  static getDerivedStateFromError(e) { return { err:e }; }
  componentDidCatch() {}
  render() {
    if (this.state.err) return (
      <div style={{padding:36,textAlign:"center"}}>
        <div style={{fontSize:28,marginBottom:10}}>⚠</div>
        <div style={{fontWeight:700,fontSize:15,color:"#f43f5e",marginBottom:6}}>Component Error</div>
        <div style={{fontSize:11,color:"#94a3b8",marginBottom:14}}>{this.state.err?.message}</div>
        <button onClick={()=>this.setState({err:null})} style={{padding:"7px 18px",background:"#f43f5e",color:"#fff",border:"none",borderRadius:8,cursor:"pointer",fontWeight:700,fontFamily:"inherit"}}>Retry</button>
      </div>
    );
    return this.props.children;
  }
}

// ─── ICONS ────────────────────────────────────────────────────────────────────
const SVG_PATHS = {
  plus:      <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
  edit:      <><path d="M11 4H4a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
  trash:     <><polyline points="3,6 5,6 21,6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></>,
  search:    <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
  download:  <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></>,
  upload:    <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" y1="3" x2="12" y2="15"/></>,
  grid:      <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></>,
  table:     <><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 0-2-2V9m0 0h18"/></>,
  x:         <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  external:  <><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15,3 21,3 21,9"/><line x1="10" y1="14" x2="21" y2="3"/></>,
  filter:    <><polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46 22,3"/></>,
  dollar:    <><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>,
  target:    <><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></>,
  zap:       <><polygon points="13,2 3,14 12,14 11,22 21,10 12,10 13,2"/></>,
  menu:      <><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></>,
  check:     <><polyline points="20,6 9,17 4,12"/></>,
  trendUp:   <><polyline points="23,6 13.5,15.5 8.5,10.5 1,18"/><polyline points="17,6 23,6 23,12"/></>,
  calendar:  <><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
  briefcase: <><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></>,
  chevL:     <><polyline points="15,18 9,12 15,6"/></>,
  chevR:     <><polyline points="9,18 15,12 9,6"/></>,
  sort:      <><line x1="3" y1="6" x2="21" y2="6"/><line x1="6" y1="12" x2="18" y2="12"/><line x1="9" y1="18" x2="15" y2="18"/></>,
};

function Icon({ name, size=16, color="currentColor" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      style={{display:"block",flexShrink:0}}>
      {SVG_PATHS[name]}
    </svg>
  );
}

// ─── GLOBAL STYLES ────────────────────────────────────────────────────────────
function injectStyles(tk) {
  const t = THEMES[tk] || THEMES.dark;
  let el = document.getElementById("ah-gl");
  if (!el) { el = document.createElement("style"); el.id = "ah-gl"; document.head.appendChild(el); }
  el.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;600;700;800&display=swap');
    *{box-sizing:border-box;margin:0;padding:0}
    html,body{background:${t.bg};font-family:'Syne',sans-serif;color:${t.text};min-height:100vh}
    ::-webkit-scrollbar{width:4px;height:4px}
    ::-webkit-scrollbar-thumb{background:${t.accent};border-radius:4px}
    .mono{font-family:'Space Mono',monospace}
    /* Glass */
    .gl{background:${t.surface};border:1px solid ${t.border};backdrop-filter:blur(20px)}
    .gl-h:hover{border-color:${t.borderHover};background:${t.surfaceHover}}
    /* Buttons */
    .bp{background:linear-gradient(135deg,${t.accent},${t.accent2});color:#fff;border:none;border-radius:10px;padding:9px 18px;font-family:'Syne',sans-serif;font-weight:700;font-size:13px;cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:6px;white-space:nowrap;line-height:1}
    .bp:hover{opacity:.86;transform:translateY(-1px)}
    .bg{background:transparent;color:${t.textMuted};border:1px solid ${t.border};border-radius:10px;padding:8px 15px;font-family:'Syne',sans-serif;font-weight:600;font-size:13px;cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:6px;white-space:nowrap;line-height:1}
    .bg:hover{border-color:${t.borderHover};color:${t.text};background:${t.surfaceHover}}
    .bi{background:${t.surface};border:1px solid ${t.border};border-radius:8px;padding:7px;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;color:${t.textMuted};line-height:0}
    .bi:hover{border-color:${t.borderHover};color:${t.accent};background:${t.surfaceHover}}
    /* Input */
    .inp{background:${t.inputBg};border:1px solid ${t.border};border-radius:10px;padding:9px 13px;color:${t.text};font-family:'Syne',sans-serif;font-size:13px;outline:none;width:100%;transition:border-color .2s}
    .inp:focus{border-color:${t.accent};box-shadow:0 0 0 3px ${t.accentGlow}}
    .inp::placeholder{color:${t.textDim}}
    select.inp option{background:${t.modalBg};color:${t.text}}
    /* Badge */
    .bdg{display:inline-flex;align-items:center;gap:4px;border-radius:20px;padding:2px 8px;font-size:10px;font-weight:700;letter-spacing:.4px;text-transform:uppercase;font-family:'Space Mono',monospace;white-space:nowrap}
    /* KPI */
    .kc{border-radius:15px;padding:18px;position:relative;overflow:hidden;border:1px solid ${t.border};transition:transform .3s,box-shadow .3s,border-color .3s}
    .kc:hover{transform:translateY(-2px);box-shadow:${t.cardGlow};border-color:${t.borderHover}}
    /* Table */
    .tr:hover td{background:${t.surfaceHover}}
    /* Overlay / Modal */
    .ov{position:fixed;inset:0;background:rgba(0,0,0,.78);backdrop-filter:blur(8px);z-index:200;display:flex;align-items:center;justify-content:center;padding:16px}
    .md{background:${t.modalBg};border:1px solid ${t.border};border-radius:20px;width:100%;max-width:660px;max-height:92vh;overflow-y:auto;box-shadow:0 24px 80px rgba(0,0,0,.5)}
    /* Sidebar link */
    .sl{display:flex;align-items:center;gap:10px;padding:9px 13px;border-radius:10px;color:${t.textMuted};font-size:13px;font-weight:600;cursor:pointer;transition:all .2s;border:1px solid transparent;margin-bottom:3px}
    .sl:hover{background:${t.surfaceHover};color:${t.text};border-color:${t.border}}
    .sl.on{background:${t.surface};color:${t.accent};border-color:${t.borderHover}}
    /* Calendar */
    .cd{border-radius:9px;padding:5px;cursor:pointer;min-height:72px;border:1px solid transparent;transition:background .12s,border-color .12s}
    .cd:hover{background:${t.surfaceHover};border-color:${t.border}}
    .cd.tod{border-color:${t.accent}!important;background:${t.accentGlow}}
    .cd.dim{opacity:.28}
    .ce{display:block;border-radius:3px;padding:2px 4px;font-size:9px;font-weight:700;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.4}
    /* Tabs */
    .tab{padding:7px 13px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;border:1px solid transparent;font-family:'Syne',sans-serif;transition:all .2s;background:transparent;color:${t.textMuted};line-height:1}
    .tab.on{background:${t.accent}22;color:${t.accent};border-color:${t.accent}44}
    .tab:hover:not(.on){background:${t.surfaceHover};color:${t.text};border-color:${t.border}}
    /* Toast */
    .tst{position:fixed;bottom:20px;right:20px;background:${t.modalBg};border:1px solid ${t.border};border-radius:12px;padding:12px 18px;display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600;box-shadow:0 12px 40px rgba(0,0,0,.45);z-index:9999;animation:su .28s ease}
    /* Animations */
    .fa{animation:fd .22s ease}
    .sa{animation:su .28s cubic-bezier(.16,1,.3,1)}
    @keyframes fd{from{opacity:0}to{opacity:1}}
    @keyframes su{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
    @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
    /* Responsive */
    @media(max-width:768px){.dm{display:none!important}}
    @media(min-width:769px){.mm{display:none!important}}
  `;
}

// ─── MICRO COMPONENTS ─────────────────────────────────────────────────────────
function Toast({ message, type, onClose }) {
  const clr = { success:"#10b981", error:"#f43f5e", info:"#8b5cf6" };
  useEffect(() => { const t = setTimeout(onClose, 3200); return () => clearTimeout(t); }, [onClose]);
  return (
    <div className="tst">
      <span style={{color:clr[type]||clr.info,fontSize:15}}>{type==="success"?"✓":type==="error"?"✕":"●"}</span>
      {message}
    </div>
  );
}

function PBadge({ level }) {
  const c = PRIORITY_CFG[level] || PRIORITY_CFG.Medium;
  return (
    <span className="bdg" style={{background:c.bg,color:c.color}}>
      <span style={{width:5,height:5,borderRadius:"50%",background:c.color,display:"inline-block"}}/>
      {level}
    </span>
  );
}

function TBadge({ type }) {
  const c = TYPE_CFG[type] || {color:"#94a3b8",bg:"rgba(148,163,184,0.15)"};
  return <span className="bdg" style={{background:c.bg,color:c.color}}>{type}</span>;
}

function ChartTip({ active, payload, label, tk, fmt }) {
  const t = THEMES[tk] || THEMES.dark;
  if (!active || !payload?.length) return null;
  return (
    <div style={{background:t.modalBg,border:`1px solid ${t.border}`,borderRadius:10,padding:"10px 14px",fontFamily:"Syne,sans-serif",fontSize:12}}>
      <div style={{fontWeight:700,marginBottom:4,color:t.text}}>{label}</div>
      {payload.map((p,i) => (
        <div key={i} style={{color:p.color||t.accent,display:"flex",gap:8,lineHeight:1.6}}>
          <span style={{color:t.textMuted}}>{p.name}:</span>
          <span style={{fontFamily:"Space Mono",fontWeight:700}}>{fmt?fmt(p.value):p.value}</span>
        </div>
      ))}
    </div>
  );
}

function FieldRow({ label, error, children }) {
  return (
    <div style={{marginBottom:13}}>
      <label style={{display:"block",fontSize:10,fontWeight:700,color:"#94a3b8",marginBottom:5,textTransform:"uppercase",letterSpacing:".5px"}}>{label}</label>
      {children}
      {error && <div style={{fontSize:11,color:"#f43f5e",marginTop:3}}>{error}</div>}
    </div>
  );
}

function EmptyState({ tk, msg="No entries found" }) {
  const t = THEMES[tk]||THEMES.dark;
  return (
    <div style={{padding:"52px 20px",textAlign:"center",color:t.textMuted}}>
      <div style={{fontSize:34,marginBottom:10}}>◎</div>
      <div style={{fontSize:14,fontWeight:700,color:t.text,marginBottom:5}}>{msg}</div>
      <div style={{fontSize:12}}>Adjust your filters or add a new entry.</div>
    </div>
  );
}

// ─── KPI ROW ──────────────────────────────────────────────────────────────────
function KPIRow({ projects, tk }) {
  const t   = THEMES[tk]||THEMES.dark;
  const tot = projects.length;
  const inv = projects.reduce((s,p)=>s+(Number(p.investedAmount)||0),0);
  const hi  = projects.filter(p=>p.priority==="High").length;
  const cards = [
    {label:"Active Hunts",     val:tot,             icon:"target",   grad:t.kpiGrad1,ac:t.accent,  fmt:v=>v,     sub:`${projects.filter(p=>p.type==="L2").length} L2 · ${projects.filter(p=>p.type==="DeFi").length} DeFi`},
    {label:"Capital Deployed", val:inv,             icon:"dollar",   grad:t.kpiGrad2,ac:t.accent2, fmt:v=>fmt$(v),sub:`Avg ${fmt$(tot?inv/tot:0)} per project`},
    {label:"High Priority",    val:hi,              icon:"zap",      grad:t.kpiGrad3,ac:"#f43f5e", fmt:v=>v,     sub:`${projects.filter(p=>p.priority==="Medium").length} Med · ${projects.filter(p=>p.priority==="Low").length} Low`},
  ];
  return (
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:11,marginBottom:20}}>
      {cards.map((c,i)=>(
        <div key={i} className="kc sa" style={{background:c.grad,animationDelay:`${i*.07}s`}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:9}}>
            <span style={{fontSize:10,fontWeight:700,color:t.textMuted,textTransform:"uppercase",letterSpacing:"1px",lineHeight:1.3}}>{c.label}</span>
            <div style={{background:`${c.ac}22`,borderRadius:8,padding:7,flexShrink:0}}><Icon name={c.icon} size={15} color={c.ac}/></div>
          </div>
          <div className="mono" style={{fontSize:24,fontWeight:700,color:t.text,marginBottom:3,letterSpacing:"-0.5px"}}>{c.fmt(c.val)}</div>
          <div style={{fontSize:11,color:t.textMuted}}>{c.sub}</div>
          <div style={{position:"absolute",bottom:0,right:0,width:60,height:60,borderRadius:"50%",background:`${c.ac}07`,transform:"translate(16px,16px)"}}/>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HUNTER VIEW
// ─────────────────────────────────────────────────────────────────────────────
function HunterView({ projects, setModal, tk }) {
  const t = THEMES[tk]||THEMES.dark;
  const [view,  setView]  = useState("table");
  const [srch,  setSrch]  = useState("");
  const [fType, setFType] = useState([]);
  const [fPri,  setFPri]  = useState("");
  const [sort,  setSort]  = useState("lastUpdated");
  const [showF, setShowF] = useState(false);

  const items = useMemo(()=>{
    let l = [...projects];
    if (srch) l = l.filter(p=>p.projectName.toLowerCase().includes(srch.toLowerCase())||(p.notes||"").toLowerCase().includes(srch.toLowerCase()));
    if (fType.length) l = l.filter(p=>fType.includes(p.type));
    if (fPri)         l = l.filter(p=>p.priority===fPri);
    l.sort((a,b)=>{
      if (sort==="priority")      return PRIORITY_LEVELS.indexOf(a.priority)-PRIORITY_LEVELS.indexOf(b.priority);
      if (sort==="investedAmount")return (b.investedAmount||0)-(a.investedAmount||0);
      if (sort==="projectName")   return a.projectName.localeCompare(b.projectName);
      return (b.lastUpdated||0)-(a.lastUpdated||0);
    });
    return l;
  },[projects,srch,fType,fPri,sort]);

  const toggleType = tp => setFType(prev=>prev.includes(tp)?prev.filter(x=>x!==tp):[...prev,tp]);
  const fCount = fType.length+(fPri?1:0);

  return (
    <div>
      <KPIRow projects={projects} tk={tk}/>
      {/* Controls */}
      <div style={{display:"flex",gap:8,marginBottom:11,flexWrap:"wrap",alignItems:"center"}}>
        <div style={{position:"relative",flex:1,minWidth:170}}>
          <div style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none"}}><Icon name="search" size={13} color={t.textDim}/></div>
          <input className="inp" value={srch} onChange={e=>setSrch(e.target.value)} placeholder="Search projects or notes…" style={{paddingLeft:30,height:37}}/>
        </div>
        <select className="inp" value={sort} onChange={e=>setSort(e.target.value)} style={{width:"auto",height:37,fontSize:12}}>
          <option value="lastUpdated">Recent</option>
          <option value="priority">Priority</option>
          <option value="investedAmount">Invested ↓</option>
          <option value="projectName">Name A→Z</option>
        </select>
        <button className="bg" style={{height:37}} onClick={()=>setShowF(f=>!f)}>
          <Icon name="filter" size={13}/> Filters
          {fCount>0 && <span style={{background:t.accent,color:"#fff",borderRadius:"50%",width:16,height:16,fontSize:10,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700}}>{fCount}</span>}
        </button>
        <div style={{display:"flex",background:t.surface,border:`1px solid ${t.border}`,borderRadius:9,padding:3}}>
          {[["table","table"],["grid","grid"]].map(([v,ic])=>(
            <button key={v} onClick={()=>setView(v)} style={{padding:"5px 9px",borderRadius:6,border:"none",cursor:"pointer",background:view===v?t.accent:"transparent",color:view===v?"#fff":t.textMuted,transition:"all .2s",display:"flex",alignItems:"center"}}>
              <Icon name={ic} size={14} color={view===v?"#fff":t.textMuted}/>
            </button>
          ))}
        </div>
        <button className="bp" style={{height:37}} onClick={()=>setModal({type:"add"})}>
          <Icon name="plus" size={14} color="#fff"/> Add
        </button>
      </div>
      {/* Filters */}
      {showF && (
        <div className="gl fa" style={{borderRadius:12,padding:"12px 15px",marginBottom:11,display:"flex",gap:14,flexWrap:"wrap",alignItems:"flex-start"}}>
          <div>
            <div style={{fontSize:10,fontWeight:700,color:t.textDim,marginBottom:6,textTransform:"uppercase",letterSpacing:".5px"}}>Type</div>
            <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
              {AIRDROP_TYPES.map(tp=>{const c=TYPE_CFG[tp];const on=fType.includes(tp);return(
                <button key={tp} onClick={()=>toggleType(tp)} style={{padding:"3px 10px",borderRadius:20,border:`1px solid ${on?c.color:t.border}`,background:on?c.bg:"transparent",color:on?c.color:t.textMuted,cursor:"pointer",fontSize:10,fontWeight:700,fontFamily:"Space Mono",transition:"all .2s"}}>{tp}</button>
              );})}
            </div>
          </div>
          <div>
            <div style={{fontSize:10,fontWeight:700,color:t.textDim,marginBottom:6,textTransform:"uppercase",letterSpacing:".5px"}}>Priority</div>
            <div style={{display:"flex",gap:5}}>
              {["","High","Medium","Low"].map(p=>{const c=p?PRIORITY_CFG[p]:null;const on=fPri===p;return(
                <button key={p||"all"} onClick={()=>setFPri(p)} style={{padding:"3px 10px",borderRadius:20,border:`1px solid ${on?(c?.color||t.accent):t.border}`,background:on?(c?c.bg:`${t.accent}18`):"transparent",color:on?(c?.color||t.accent):t.textMuted,cursor:"pointer",fontSize:10,fontWeight:700,fontFamily:"Space Mono",transition:"all .2s"}}>{p||"All"}</button>
              );})}
            </div>
          </div>
          {fCount>0 && <button className="bg" style={{alignSelf:"flex-end",padding:"4px 10px",fontSize:11}} onClick={()=>{setFType([]);setFPri("");}}>Clear</button>}
        </div>
      )}
      <div style={{marginBottom:7,fontSize:11,color:t.textDim}}>
        <span className="mono" style={{color:t.accent}}>{items.length}</span> of {projects.length} projects
      </div>
      <div className="gl" style={{borderRadius:14,overflow:"hidden"}}>
        {view==="table"
          ? <HunterTable rows={items} onEdit={p=>setModal({type:"edit",project:p})} onDel={p=>setModal({type:"delete",project:p})} tk={tk}/>
          : <div style={{padding:13}}><HunterGrid rows={items} onEdit={p=>setModal({type:"edit",project:p})} onDel={p=>setModal({type:"delete",project:p})} tk={tk}/></div>}
      </div>
    </div>
  );
}

function HunterTable({ rows, onEdit, onDel, tk }) {
  const t = THEMES[tk]||THEMES.dark;
  if (!rows.length) return <EmptyState tk={tk}/>;
  return (
    <div style={{overflowX:"auto"}}>
      <table style={{width:"100%",borderCollapse:"collapse"}}>
        <thead>
          <tr style={{borderBottom:`1px solid ${t.border}`}}>
            {["Project","Type","Priority","Funding","Invested","Freq","Updated",""].map((h,i)=>(
              <th key={i} style={{padding:"9px 12px",textAlign:"left",fontSize:10,fontWeight:700,color:t.textDim,textTransform:"uppercase",letterSpacing:"1px",whiteSpace:"nowrap"}}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((p,i)=>(
            <tr key={p.id} className="tr sa" style={{animationDelay:`${i*.025}s`}}>
              <td style={{padding:"10px 12px",borderBottom:`1px solid ${t.border}`,minWidth:150}}>
                <div style={{fontWeight:700,fontSize:13}}>{p.projectName}</div>
                {p.guideLink && <a href={p.guideLink} target="_blank" rel="noreferrer" style={{fontSize:10,color:t.accent,display:"inline-flex",alignItems:"center",gap:3,textDecoration:"none",marginTop:2}}><Icon name="external" size={9} color={t.accent}/>Guide</a>}
              </td>
              <td style={{padding:"10px 12px",borderBottom:`1px solid ${t.border}`}}><TBadge type={p.type}/></td>
              <td style={{padding:"10px 12px",borderBottom:`1px solid ${t.border}`}}><PBadge level={p.priority}/></td>
              <td style={{padding:"10px 12px",borderBottom:`1px solid ${t.border}`,fontSize:12,color:t.textMuted,fontFamily:"Space Mono"}}>{p.fundingAmount||"—"}</td>
              <td style={{padding:"10px 12px",borderBottom:`1px solid ${t.border}`,fontFamily:"Space Mono",fontSize:12,color:t.accent,fontWeight:700}}>{fmt$(p.investedAmount)}</td>
              <td style={{padding:"10px 12px",borderBottom:`1px solid ${t.border}`}}><span style={{fontSize:11,color:t.textMuted,background:t.surface,border:`1px solid ${t.border}`,borderRadius:6,padding:"2px 6px"}}>{p.checkInFrequency}</span></td>
              <td style={{padding:"10px 12px",borderBottom:`1px solid ${t.border}`,fontSize:11,color:t.textDim,whiteSpace:"nowrap"}}>{fmtD(p.lastUpdated)}</td>
              <td style={{padding:"10px 12px",borderBottom:`1px solid ${t.border}`}}>
                <div style={{display:"flex",gap:5}}>
                  <button className="bi" onClick={()=>onEdit(p)}><Icon name="edit" size={13}/></button>
                  <button className="bi" onClick={()=>onDel(p)} style={{color:"#f43f5e"}}><Icon name="trash" size={13} color="#f43f5e"/></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HunterGrid({ rows, onEdit, onDel, tk }) {
  const t = THEMES[tk]||THEMES.dark;
  if (!rows.length) return <EmptyState tk={tk}/>;
  return (
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(262px,1fr))",gap:11}}>
      {rows.map((p,i)=>{
        const pc = PRIORITY_CFG[p.priority]||PRIORITY_CFG.Medium;
        return (
          <div key={p.id} className="gl gl-h sa" style={{borderRadius:13,padding:15,position:"relative",overflow:"hidden",transition:"all .25s",animationDelay:`${i*.05}s`}}>
            <div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,${pc.color},transparent)`}}/>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
              <div>
                <div style={{fontWeight:800,fontSize:13,marginBottom:4}}>{p.projectName}</div>
                <div style={{display:"flex",gap:4}}><TBadge type={p.type}/><PBadge level={p.priority}/></div>
              </div>
              <div style={{display:"flex",gap:4}}>
                <button className="bi" onClick={()=>onEdit(p)}><Icon name="edit" size={12}/></button>
                <button className="bi" onClick={()=>onDel(p)} style={{color:"#f43f5e"}}><Icon name="trash" size={12} color="#f43f5e"/></button>
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:10}}>
              <div style={{background:t.inputBg,borderRadius:8,padding:"8px 9px"}}>
                <div style={{fontSize:9,color:t.textDim,marginBottom:2,textTransform:"uppercase",fontWeight:700}}>Invested</div>
                <div className="mono" style={{fontSize:13,fontWeight:700,color:t.accent}}>{fmt$(p.investedAmount)}</div>
              </div>
              <div style={{background:t.inputBg,borderRadius:8,padding:"8px 9px"}}>
                <div style={{fontSize:9,color:t.textDim,marginBottom:2,textTransform:"uppercase",fontWeight:700}}>Funding</div>
                <div className="mono" style={{fontSize:12,fontWeight:700,color:t.textMuted}}>{p.fundingAmount||"—"}</div>
              </div>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontSize:11,color:t.textMuted,background:t.surface,border:`1px solid ${t.border}`,borderRadius:6,padding:"2px 6px"}}>↻ {p.checkInFrequency}</span>
              {p.guideLink && <a href={p.guideLink} target="_blank" rel="noreferrer" style={{fontSize:11,color:t.accent,display:"inline-flex",alignItems:"center",gap:3,textDecoration:"none"}}><Icon name="external" size={10} color={t.accent}/>Guide</a>}
            </div>
            {p.notes && <div style={{marginTop:8,padding:"7px 8px",background:t.inputBg,borderRadius:7,fontSize:11,color:t.textMuted,lineHeight:1.5,borderLeft:`2px solid ${pc.color}`}}>{p.notes.slice(0,80)}{p.notes.length>80?"…":""}</div>}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PORTFOLIO VIEW
// ─────────────────────────────────────────────────────────────────────────────
function PortfolioView({ portfolio, setPortModal, tk }) {
  const t   = THEMES[tk]||THEMES.dark;
  const [tab,   setTab]   = useState("overview");
  const [srch,  setSrch]  = useState("");
  const [fPh,   setFPh]   = useState("");
  const [fTp,   setFTp]   = useState("");

  const stats = useMemo(()=>{
    const worth  = portfolio.reduce((s,p)=>s+(p.worthAtLaunchUSD||0),0);
    const spent  = portfolio.reduce((s,p)=>s+(p.totalSpentUSD||0),0);
    const profit = portfolio.reduce((s,p)=>s+(p.netProfitUSD||0),0);
    const wins   = portfolio.filter(p=>p.netProfitUSD>0).length;
    return {worth,spent,profit,wins,wr:portfolio.length?(wins/portfolio.length*100).toFixed(0):0};
  },[portfolio]);

  const yearlyData = useMemo(()=>{
    const m={};
    portfolio.forEach(p=>{
      const yr=new Date(p.airdropDate).getFullYear();
      if(!m[yr]) m[yr]={year:yr,worth:0,spent:0,count:0};
      m[yr].worth+=p.worthAtLaunchUSD||0; m[yr].spent+=p.totalSpentUSD||0; m[yr].count+=1;
    });
    return Object.values(m).sort((a,b)=>a.year-b.year).map(y=>({...y,profit:y.worth-y.spent,roi:y.spent>0?((y.worth-y.spent)/y.spent*100).toFixed(1):null}));
  },[portfolio]);

  const typeData = useMemo(()=>{
    const m={};
    portfolio.forEach(p=>{if(!m[p.projectType])m[p.projectType]={name:p.projectType,value:0};m[p.projectType].value+=p.worthAtLaunchUSD||0;});
    return Object.values(m).sort((a,b)=>b.value-a.value);
  },[portfolio]);

  const cumulData = useMemo(()=>{
    let cum=0;
    return [...portfolio].sort((a,b)=>new Date(a.airdropDate)-new Date(b.airdropDate)).map(p=>{cum+=p.netProfitUSD||0;return{lbl:p.tokenTicker,cumProfit:cum};});
  },[portfolio]);

  const rows = useMemo(()=>{
    let l=[...portfolio];
    if(srch) l=l.filter(p=>p.projectName.toLowerCase().includes(srch.toLowerCase())||p.tokenTicker.toLowerCase().includes(srch.toLowerCase()));
    if(fPh) l=l.filter(p=>p.networkPhase===fPh);
    if(fTp) l=l.filter(p=>p.projectType===fTp);
    return l.sort((a,b)=>new Date(b.airdropDate)-new Date(a.airdropDate));
  },[portfolio,srch,fPh,fTp]);

  return (
    <div>
      {/* Portfolio KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(185px,1fr))",gap:11,marginBottom:20}}>
        {[
          {label:"Total Value at TGE",  val:fmt$(stats.worth),   ac:t.accent,              grad:t.kpiGrad2, icon:"dollar",   sub:`${portfolio.length} airdrops tracked`},
          {label:"Total Farming Cost",  val:fmt$(stats.spent),   ac:"#f43f5e",             grad:t.kpiGrad1, icon:"zap",      sub:`Avg ${fmt$(portfolio.length?stats.spent/portfolio.length:0)}`},
          {label:"Net Profit",          val:fmt$(stats.profit),  ac:stats.profit>=0?t.positive:"#f43f5e", grad:stats.profit>=0?t.kpiGrad3:t.kpiGrad4, icon:"trendUp", sub:fmtROI(stats.spent,stats.worth)+" overall ROI"},
          {label:"Win Rate",            val:`${stats.wr}%`,      ac:t.accent2,             grad:t.kpiGrad1, icon:"target",   sub:`${stats.wins} of ${portfolio.length} profitable`},
        ].map((c,i)=>(
          <div key={i} className="kc sa" style={{background:c.grad,padding:16,animationDelay:`${i*.07}s`}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
              <span style={{fontSize:10,fontWeight:700,color:t.textMuted,textTransform:"uppercase",letterSpacing:"1px",lineHeight:1.3}}>{c.label}</span>
              <div style={{background:`${c.ac}22`,borderRadius:8,padding:6,flexShrink:0}}><Icon name={c.icon} size={14} color={c.ac}/></div>
            </div>
            <div className="mono" style={{fontSize:20,fontWeight:700,color:c.ac,marginBottom:2}}>{c.val}</div>
            <div style={{fontSize:10,color:t.textMuted}}>{c.sub}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{display:"flex",gap:4,marginBottom:15,borderBottom:`1px solid ${t.border}`,paddingBottom:9,alignItems:"center",flexWrap:"wrap"}}>
        {[["overview","Overview"],["table","All Entries"],["yearly","By Year"]].map(([k,l])=>(
          <button key={k} className={`tab ${tab===k?"on":""}`} onClick={()=>setTab(k)}>{l}</button>
        ))}
        <button className="bp" style={{marginLeft:"auto",padding:"6px 13px",fontSize:12}} onClick={()=>setPortModal({type:"add"})}>
          <Icon name="plus" size={13} color="#fff"/> Add Entry
        </button>
      </div>

      {/* OVERVIEW */}
      {tab==="overview" && (
        <div className="fa">
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:13,marginBottom:13}}>
            <div className="gl" style={{borderRadius:13,padding:"16px 13px"}}>
              <div style={{fontSize:12,fontWeight:700,marginBottom:13,display:"flex",alignItems:"center",gap:7}}><Icon name="trendUp" size={14} color={t.accent}/>Yearly PnL</div>
              <ResponsiveContainer width="100%" height={185}>
                <BarChart data={yearlyData} barGap={3}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} vertical={false}/>
                  <XAxis dataKey="year" tick={{fill:t.textDim,fontSize:10,fontFamily:"Space Mono"}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fill:t.textDim,fontSize:9}} axisLine={false} tickLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}k`}/>
                  <Tooltip content={<ChartTip tk={tk} fmt={fmt$}/>}/>
                  <Bar dataKey="worth"  name="Value"  fill={t.accent}   radius={[3,3,0,0]} opacity={0.85}/>
                  <Bar dataKey="spent"  name="Spent"  fill="#f43f5e"    radius={[3,3,0,0]} opacity={0.75}/>
                  <Bar dataKey="profit" name="Profit" fill={t.positive} radius={[3,3,0,0]} opacity={0.85}/>
                </BarChart>
              </ResponsiveContainer>
              <div style={{display:"flex",gap:10,justifyContent:"center",marginTop:5}}>
                {[["Value",t.accent],["Spent","#f43f5e"],["Profit",t.positive]].map(([n,c])=>(
                  <span key={n} style={{fontSize:10,color:t.textMuted,display:"flex",alignItems:"center",gap:4}}>
                    <span style={{width:7,height:7,borderRadius:2,background:c,display:"inline-block"}}/>{n}
                  </span>
                ))}
              </div>
            </div>
            <div className="gl" style={{borderRadius:13,padding:"16px 13px"}}>
              <div style={{fontSize:12,fontWeight:700,marginBottom:13,display:"flex",alignItems:"center",gap:7}}><Icon name="target" size={14} color={t.accent}/>Value by Type</div>
              <ResponsiveContainer width="100%" height={155}>
                <PieChart>
                  <Pie data={typeData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={42} outerRadius={68} paddingAngle={3}>
                    {typeData.map((_,i)=><Cell key={i} fill={PIE_COLORS[i%PIE_COLORS.length]}/>)}
                  </Pie>
                  <Tooltip content={<ChartTip tk={tk} fmt={fmt$}/>}/>
                </PieChart>
              </ResponsiveContainer>
              <div style={{display:"flex",flexWrap:"wrap",gap:5,justifyContent:"center",marginTop:4}}>
                {typeData.map((d,i)=>(
                  <span key={d.name} style={{fontSize:10,color:t.textMuted,display:"flex",alignItems:"center",gap:3}}>
                    <span style={{width:6,height:6,borderRadius:"50%",background:PIE_COLORS[i%PIE_COLORS.length],display:"inline-block"}}/>{d.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="gl" style={{borderRadius:13,padding:"16px 13px"}}>
            <div style={{fontSize:12,fontWeight:700,marginBottom:13,display:"flex",alignItems:"center",gap:7}}><Icon name="trendUp" size={14} color={t.accent}/>Cumulative Profit</div>
            <ResponsiveContainer width="100%" height={145}>
              <AreaChart data={cumulData}>
                <defs>
                  <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={t.accent} stopOpacity={0.28}/>
                    <stop offset="95%" stopColor={t.accent} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} vertical={false}/>
                <XAxis dataKey="lbl" tick={false} axisLine={false}/>
                <YAxis tick={{fill:t.textDim,fontSize:9}} axisLine={false} tickLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}k`}/>
                <Tooltip content={<ChartTip tk={tk} fmt={fmt$}/>}/>
                <Area type="monotone" dataKey="cumProfit" name="Cum. Profit" stroke={t.accent} fill="url(#cg)" strokeWidth={2}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* TABLE */}
      {tab==="table" && (
        <div className="fa">
          <div style={{display:"flex",gap:7,marginBottom:11,flexWrap:"wrap"}}>
            <div style={{position:"relative",flex:1,minWidth:150}}>
              <div style={{position:"absolute",left:9,top:"50%",transform:"translateY(-50%)",pointerEvents:"none"}}><Icon name="search" size={12} color={t.textDim}/></div>
              <input className="inp" value={srch} onChange={e=>setSrch(e.target.value)} placeholder="Search name or ticker…" style={{paddingLeft:27,height:34,fontSize:12}}/>
            </div>
            <select className="inp" value={fPh} onChange={e=>setFPh(e.target.value)} style={{width:"auto",height:34,fontSize:12}}>
              <option value="">All Phases</option>
              {NET_PHASES.map(p=><option key={p}>{p}</option>)}
            </select>
            <select className="inp" value={fTp} onChange={e=>setFTp(e.target.value)} style={{width:"auto",height:34,fontSize:12}}>
              <option value="">All Types</option>
              {PROJECT_TYPES.map(p=><option key={p}>{p}</option>)}
            </select>
          </div>
          <div className="gl" style={{borderRadius:13,overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead>
                <tr style={{borderBottom:`1px solid ${t.border}`}}>
                  {["Project","Date","Phase","Tokens","Worth at TGE","Spent","Net P/L","ROI","Type",""].map((h,i)=>(
                    <th key={i} style={{padding:"8px 11px",textAlign:"left",fontSize:10,fontWeight:700,color:t.textDim,textTransform:"uppercase",letterSpacing:"1px",whiteSpace:"nowrap"}}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((p,i)=>{
                  const pos=p.netProfitUSD>=0;
                  const roi=p.totalSpentUSD>0?((p.netProfitUSD/p.totalSpentUSD)*100).toFixed(0):null;
                  return (
                    <tr key={p.id} className="tr sa" style={{animationDelay:`${i*.02}s`}}>
                      <td style={{padding:"9px 11px",borderBottom:`1px solid ${t.border}`}}><div style={{fontWeight:700,fontSize:12}}>{p.projectName}</div><div className="mono" style={{fontSize:9,color:t.textMuted}}>${p.tokenTicker}</div></td>
                      <td style={{padding:"9px 11px",borderBottom:`1px solid ${t.border}`,fontSize:11,fontFamily:"Space Mono",color:t.textMuted,whiteSpace:"nowrap"}}>{p.airdropDate}</td>
                      <td style={{padding:"9px 11px",borderBottom:`1px solid ${t.border}`}}><span className="bdg" style={{background:p.networkPhase==="Mainnet"?`${t.accent}18`:"rgba(245,158,11,0.15)",color:p.networkPhase==="Mainnet"?t.accent:"#f59e0b"}}>{p.networkPhase}</span></td>
                      <td style={{padding:"9px 11px",borderBottom:`1px solid ${t.border}`,fontFamily:"Space Mono",fontSize:11,color:t.textMuted}}>{(p.tokensReceived||0).toLocaleString()}</td>
                      <td style={{padding:"9px 11px",borderBottom:`1px solid ${t.border}`,fontFamily:"Space Mono",fontSize:12,fontWeight:700,color:t.text}}>{fmt$(p.worthAtLaunchUSD)}</td>
                      <td style={{padding:"9px 11px",borderBottom:`1px solid ${t.border}`,fontFamily:"Space Mono",fontSize:12,color:"#f43f5e"}}>{fmt$(p.totalSpentUSD)}</td>
                      <td style={{padding:"9px 11px",borderBottom:`1px solid ${t.border}`,fontFamily:"Space Mono",fontSize:12,fontWeight:700,color:pos?t.positive:"#f43f5e"}}>{pos?"+":""}{fmt$(p.netProfitUSD)}</td>
                      <td style={{padding:"9px 11px",borderBottom:`1px solid ${t.border}`,fontFamily:"Space Mono",fontSize:11}}>
                        {roi!==null?<span style={{color:Number(roi)>=0?t.positive:"#f43f5e",fontWeight:700}}>{Number(roi)>=0?"+":""}{roi}%</span>:<span style={{color:t.positive}}>∞</span>}
                      </td>
                      <td style={{padding:"9px 11px",borderBottom:`1px solid ${t.border}`}}><TBadge type={p.projectType}/></td>
                      <td style={{padding:"9px 11px",borderBottom:`1px solid ${t.border}`}}>
                        <div style={{display:"flex",gap:4}}>
                          <button className="bi" onClick={()=>setPortModal({type:"edit",entry:p})}><Icon name="edit" size={12}/></button>
                          <button className="bi" onClick={()=>setPortModal({type:"delete",entry:p})} style={{color:"#f43f5e"}}><Icon name="trash" size={12} color="#f43f5e"/></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {rows.length===0 && <EmptyState tk={tk}/>}
          </div>
        </div>
      )}

      {/* YEARLY */}
      {tab==="yearly" && (
        <div className="fa">
          {yearlyData.map((yr,i)=>{
            const yp=portfolio.filter(p=>new Date(p.airdropDate).getFullYear()===yr.year);
            return (
              <div key={yr.year} className="gl sa" style={{borderRadius:13,overflow:"hidden",marginBottom:11,animationDelay:`${i*.07}s`}}>
                <div style={{padding:"11px 15px",borderBottom:`1px solid ${t.border}`,display:"flex",alignItems:"center",gap:16,flexWrap:"wrap"}}>
                  <div className="mono" style={{fontSize:19,fontWeight:700,color:t.accent}}>{yr.year}</div>
                  {[
                    {lbl:"Value",  val:fmt$(yr.worth),  color:t.text},
                    {lbl:"Spent",  val:fmt$(yr.spent),  color:"#f43f5e"},
                    {lbl:"Profit", val:fmt$(yr.profit), color:yr.profit>=0?t.positive:"#f43f5e"},
                    {lbl:"ROI",    val:yr.roi!==null?`${yr.roi>=0?"+":""}${yr.roi}%`:"∞", color:yr.roi===null||Number(yr.roi)>=0?t.positive:"#f43f5e"},
                    {lbl:"Count",  val:yr.count,        color:t.accent2},
                  ].map(s=>(
                    <div key={s.lbl}>
                      <div style={{fontSize:9,color:t.textDim,marginBottom:1,textTransform:"uppercase",fontWeight:700}}>{s.lbl}</div>
                      <div className="mono" style={{fontSize:13,fontWeight:700,color:s.color}}>{s.val}</div>
                    </div>
                  ))}
                </div>
                <div style={{overflowX:"auto"}}>
                  <table style={{width:"100%",borderCollapse:"collapse"}}>
                    <tbody>
                      {yp.map(p=>(
                        <tr key={p.id} className="tr">
                          <td style={{padding:"7px 15px",borderBottom:`1px solid ${t.border}25`,fontSize:12,fontWeight:700}}>{p.projectName} <span className="mono" style={{fontSize:9,color:t.textMuted}}>${p.tokenTicker}</span></td>
                          <td style={{padding:"7px 9px",borderBottom:`1px solid ${t.border}25`}}><TBadge type={p.projectType}/></td>
                          <td style={{padding:"7px 9px",borderBottom:`1px solid ${t.border}25`,fontFamily:"Space Mono",fontSize:10,color:t.textMuted}}>{p.airdropDate}</td>
                          <td style={{padding:"7px 9px",borderBottom:`1px solid ${t.border}25`,fontFamily:"Space Mono",fontSize:12,fontWeight:700,color:t.text}}>{fmt$(p.worthAtLaunchUSD)}</td>
                          <td style={{padding:"7px 9px",borderBottom:`1px solid ${t.border}25`,fontFamily:"Space Mono",fontSize:12,fontWeight:700,color:p.netProfitUSD>=0?t.positive:"#f43f5e"}}>{p.netProfitUSD>=0?"+":""}{fmt$(p.netProfitUSD)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CALENDAR VIEW
// ─────────────────────────────────────────────────────────────────────────────
function CalendarView({ customEvents, setCalModal, tk }) {
  const t     = THEMES[tk]||THEMES.dark;
  const today = new Date();
  const [year,   setYear]   = useState(today.getFullYear());
  const [month,  setMonth]  = useState(today.getMonth());
  const [filter, setFilter] = useState("all");
  const [selDay, setSelDay] = useState(null);

  const allEvents = useMemo(()=>[
    ...HISTORICAL.map(h=>({...h,source:"historical"})),
    ...customEvents.map(e=>({...e,source:"personal"})),
  ],[customEvents]);

  const filtered = useMemo(()=>{
    if (filter==="personal")   return allEvents.filter(e=>e.source==="personal");
    if (filter==="historical") return allEvents.filter(e=>e.eventType==="HistoricalLaunch");
    if (filter==="upcoming")   return allEvents.filter(e=>e.eventType==="UpcomingTGE");
    return allEvents;
  },[allEvents,filter]);

  const monthMap = useMemo(()=>{
    const m={};
    filtered.forEach(ev=>{
      const d=new Date(ev.date);
      if(d.getFullYear()===year && d.getMonth()===month){
        const k=d.getDate(); if(!m[k])m[k]=[]; m[k].push(ev);
      }
    });
    return m;
  },[filtered,year,month]);

  const yearEvs = useMemo(()=>filtered.filter(ev=>new Date(ev.date).getFullYear()===year).sort((a,b)=>new Date(a.date)-new Date(b.date)),[filtered,year]);

  const evColor = ev=>{
    if(ev.source==="personal"||ev.eventType==="PersonalTask") return t.accent;
    if(ev.eventType==="UpcomingTGE") return "#f59e0b";
    return (TYPE_CFG[ev.tag]||TYPE_CFG.DeFi).color;
  };

  const navMonth = dir=>{
    let m=month+dir, y=year;
    if(m<0){m=11;y--;} if(m>11){m=0;y++;}
    setMonth(m); setYear(y); setSelDay(null);
  };

  const firstDay    = new Date(year,month,1).getDay();
  const daysInMonth = new Date(year,month+1,0).getDate();
  const prevDays    = new Date(year,month,0).getDate();
  const yearOpts    = Array.from({length:12},(_,i)=>today.getFullYear()-i);
  const selEvs      = selDay ? (monthMap[selDay]||[]) : [];
  const monthTotal  = Object.values(monthMap).reduce((s,a)=>s+a.length,0);

  return (
    <div style={{display:"grid",gridTemplateColumns:"1fr 280px",gap:13,alignItems:"start"}}>
      <div>
        {/* Cal header */}
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:13,flexWrap:"wrap"}}>
          <button className="bi" onClick={()=>navMonth(-1)}><Icon name="chevL" size={15}/></button>
          <div style={{flex:1}}>
            <div style={{fontSize:17,fontWeight:800}}>{FULL_MONTHS[month]}</div>
            <div className="mono" style={{fontSize:10,color:t.textMuted}}>{year} · {monthTotal} events</div>
          </div>
          <button className="bi" onClick={()=>navMonth(1)}><Icon name="chevR" size={15}/></button>
          <select className="inp" value={month} onChange={e=>{setMonth(Number(e.target.value));setSelDay(null);}} style={{width:"auto",height:33,fontSize:12}}>
            {FULL_MONTHS.map((m,i)=><option key={i} value={i}>{m}</option>)}
          </select>
          <select className="inp" value={year} onChange={e=>{setYear(Number(e.target.value));setSelDay(null);}} style={{width:"auto",height:33,fontSize:12}}>
            {yearOpts.map(y=><option key={y}>{y}</option>)}
          </select>
          <div style={{display:"flex",background:t.surface,border:`1px solid ${t.border}`,borderRadius:8,padding:3,gap:2}}>
            {[["all","All"],["historical","Hist"],["upcoming","TGE"],["personal","Mine"]].map(([k,l])=>(
              <button key={k} onClick={()=>setFilter(k)} style={{padding:"3px 8px",borderRadius:5,border:"none",cursor:"pointer",background:filter===k?t.accent:"transparent",color:filter===k?"#fff":t.textMuted,fontSize:11,fontWeight:700,fontFamily:"Syne,sans-serif",transition:"all .2s"}}>{l}</button>
            ))}
          </div>
          <button className="bp" style={{padding:"6px 12px",fontSize:12}} onClick={()=>setCalModal({type:"add"})}>
            <Icon name="plus" size={13} color="#fff"/> Event
          </button>
        </div>

        {/* Day headers */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3,marginBottom:3}}>
          {["Su","Mo","Tu","We","Th","Fr","Sa"].map(d=>(
            <div key={d} style={{textAlign:"center",fontSize:10,fontWeight:700,color:t.textDim,padding:"2px 0",textTransform:"uppercase",letterSpacing:".5px"}}>{d}</div>
          ))}
        </div>

        {/* Day grid */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3}}>
          {Array.from({length:firstDay}).map((_,i)=>(
            <div key={`p${i}`} className="cd dim"><div style={{fontSize:10,color:t.textDim,fontWeight:600}}>{prevDays-firstDay+i+1}</div></div>
          ))}
          {Array.from({length:daysInMonth}).map((_,i)=>{
            const day=i+1;
            const isTo=today.getDate()===day&&today.getMonth()===month&&today.getFullYear()===year;
            const isSel=selDay===day;
            const evs=monthMap[day]||[];
            return (
              <div key={day} className={`cd ${isTo?"tod":""}`}
                style={{borderColor:isSel?t.accent:"transparent",background:isSel?`${t.accent}12`:"transparent"}}
                onClick={()=>setSelDay(day===selDay?null:day)}>
                <div style={{fontSize:10,fontWeight:700,color:isTo?t.accent:t.textMuted,marginBottom:2}}>{day}</div>
                {evs.slice(0,3).map((ev,j)=>(
                  <span key={j} className="ce" style={{background:`${evColor(ev)}22`,color:evColor(ev),borderLeft:`2px solid ${evColor(ev)}`}}>{ev.title}</span>
                ))}
                {evs.length>3 && <span style={{fontSize:9,color:t.textDim}}>+{evs.length-3}</span>}
              </div>
            );
          })}
        </div>

        {/* Selected day detail */}
        {selDay && selEvs.length>0 && (
          <div className="gl sa" style={{borderRadius:12,padding:13,marginTop:10}}>
            <div style={{fontSize:12,fontWeight:800,marginBottom:10,display:"flex",alignItems:"center",gap:7}}>
              <Icon name="calendar" size={13} color={t.accent}/>
              {FULL_MONTHS[month]} {selDay}, {year} — {selEvs.length} event{selEvs.length>1?"s":""}
            </div>
            {selEvs.map(ev=>(
              <div key={ev.id} style={{padding:"9px 11px",borderRadius:8,background:t.inputBg,marginBottom:6,borderLeft:`3px solid ${evColor(ev)}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8,marginBottom:3}}>
                  <div style={{fontWeight:700,fontSize:12}}>{ev.title}</div>
                  <div style={{display:"flex",gap:4,flexShrink:0}}>
                    {ev.tag && <TBadge type={ev.tag}/>}
                    <span className="bdg" style={{background:`${evColor(ev)}20`,color:evColor(ev),fontSize:9}}>{ev.eventType==="PersonalTask"?"Personal":ev.eventType==="UpcomingTGE"?"TGE":"Historical"}</span>
                  </div>
                </div>
                {ev.description && <div style={{fontSize:11,color:t.textMuted,lineHeight:1.5}}>{ev.description}</div>}
                {ev.externalLink && <a href={ev.externalLink} target="_blank" rel="noreferrer" style={{fontSize:11,color:t.accent,display:"inline-flex",alignItems:"center",gap:3,marginTop:4,textDecoration:"none"}}><Icon name="external" size={9} color={t.accent}/>Learn more</a>}
                {ev.source==="personal" && (
                  <div style={{display:"flex",gap:4,marginTop:6}}>
                    <button className="bi" onClick={()=>setCalModal({type:"edit",event:ev})}><Icon name="edit" size={11}/></button>
                    <button className="bi" onClick={()=>setCalModal({type:"deleteEvent",event:ev})} style={{color:"#f43f5e"}}><Icon name="trash" size={11} color="#f43f5e"/></button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sidebar */}
      <div style={{position:"sticky",top:70}}>
        <div className="gl" style={{borderRadius:13,overflow:"hidden",marginBottom:10}}>
          <div style={{padding:"11px 13px",borderBottom:`1px solid ${t.border}`}}>
            <div style={{fontSize:12,fontWeight:800}}><span className="mono" style={{color:t.accent}}>{year}</span> Timeline</div>
            <div style={{fontSize:10,color:t.textMuted,marginTop:1}}>{yearEvs.length} events</div>
          </div>
          <div style={{maxHeight:460,overflowY:"auto"}}>
            {yearEvs.length===0
              ? <div style={{padding:"24px 13px",textAlign:"center",fontSize:11,color:t.textDim}}>No events for {year}</div>
              : yearEvs.map(ev=>{
                  const d=new Date(ev.date);
                  return (
                    <div key={ev.id} style={{padding:"8px 12px",borderBottom:`1px solid ${t.border}28`,cursor:"pointer",transition:"background .12s"}}
                      onMouseEnter={e=>e.currentTarget.style.background=t.surfaceHover}
                      onMouseLeave={e=>e.currentTarget.style.background="transparent"}
                      onClick={()=>{setMonth(d.getMonth());setSelDay(d.getDate());}}>
                      <div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}>
                        <span className="mono" style={{fontSize:9,color:t.textDim}}>{SHORT_MONTHS[d.getMonth()]} {d.getDate()}</span>
                        <span style={{width:6,height:6,borderRadius:"50%",background:evColor(ev),display:"inline-block",marginTop:1}}/>
                      </div>
                      <div style={{fontSize:11,fontWeight:700,lineHeight:1.3}}>{ev.title}</div>
                    </div>
                  );
                })}
          </div>
        </div>
        <div className="gl" style={{borderRadius:12,padding:12}}>
          <div style={{fontSize:9,fontWeight:700,color:t.textDim,marginBottom:8,textTransform:"uppercase",letterSpacing:".5px"}}>Legend</div>
          {[["Historical Launch","#8b5cf6"],["Upcoming TGE","#f59e0b"],["Personal Task",t.accent],["L2 Events",t.accent2],["DeFi Events","#f59e0b"]].map(([l,c])=>(
            <div key={l} style={{display:"flex",alignItems:"center",gap:7,marginBottom:5}}>
              <span style={{width:7,height:7,borderRadius:2,background:c,display:"inline-block",flexShrink:0}}/>
              <span style={{fontSize:11,color:t.textMuted}}>{l}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MODALS
// ─────────────────────────────────────────────────────────────────────────────
function HunterModal({ project, onSave, onClose, tk }) {
  const t=THEMES[tk]||THEMES.dark;
  const isEdit=!!project?.id;
  const [form,setForm]=useState({projectName:project?.projectName||"",fundingAmount:project?.fundingAmount||"",priority:project?.priority||"Medium",type:project?.type||"DeFi",checkInFrequency:project?.checkInFrequency||"Weekly",investedAmount:project?.investedAmount??"",guideLink:project?.guideLink||"",notes:project?.notes||""});
  const [errs,setErrs]=useState({});
  const set=(k,v)=>{setForm(f=>({...f,[k]:v}));setErrs(e=>({...e,[k]:undefined}));};
  const submit=()=>{
    const e={};
    if(!form.projectName.trim())e.projectName="Required";
    if(form.guideLink&&!/^https?:\/\/.+/.test(form.guideLink))e.guideLink="Must start with https://";
    if(form.investedAmount!==""&&(isNaN(Number(form.investedAmount))||Number(form.investedAmount)<0))e.investedAmount="Positive number";
    if(Object.keys(e).length){setErrs(e);return;}
    onSave({id:project?.id||genId(),...form,investedAmount:Number(form.investedAmount)||0,lastUpdated:Date.now()});
  };
  return (
    <div className="ov" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="md sa" onClick={e=>e.stopPropagation()}>
        <div style={{padding:"17px 21px",borderBottom:`1px solid ${t.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{fontSize:15,fontWeight:800}}>{isEdit?"Edit Airdrop":"Add Airdrop Hunt"}</div>
          <button className="bi" onClick={onClose}><Icon name="x" size={14}/></button>
        </div>
        <div style={{padding:"17px 21px"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 13px"}}>
            <div style={{gridColumn:"1/-1"}}><FieldRow label="Project Name *" error={errs.projectName}><input className="inp" value={form.projectName} onChange={e=>set("projectName",e.target.value)} placeholder="e.g. ZkSync Era"/></FieldRow></div>
            <FieldRow label="Funding Amount"><input className="inp" value={form.fundingAmount} onChange={e=>set("fundingAmount",e.target.value)} placeholder="$50M"/></FieldRow>
            <FieldRow label="Invested ($)" error={errs.investedAmount}><input className="inp" type="number" min="0" value={form.investedAmount} onChange={e=>set("investedAmount",e.target.value)} placeholder="0"/></FieldRow>
            <FieldRow label="Priority"><select className="inp" value={form.priority} onChange={e=>set("priority",e.target.value)}>{PRIORITY_LEVELS.map(l=><option key={l}>{l}</option>)}</select></FieldRow>
            <FieldRow label="Type"><select className="inp" value={form.type} onChange={e=>set("type",e.target.value)}>{AIRDROP_TYPES.map(x=><option key={x}>{x}</option>)}</select></FieldRow>
            <div style={{gridColumn:"1/-1",marginBottom:13}}>
              <div style={{fontSize:10,fontWeight:700,color:t.textMuted,marginBottom:7,textTransform:"uppercase",letterSpacing:".5px"}}>Check-In Frequency</div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                {CHECK_FREQS.map(f=><button key={f} onClick={()=>set("checkInFrequency",f)} style={{padding:"5px 12px",borderRadius:8,border:`1px solid ${form.checkInFrequency===f?t.accent:t.border}`,background:form.checkInFrequency===f?`${t.accent}20`:"transparent",color:form.checkInFrequency===f?t.accent:t.textMuted,cursor:"pointer",fontSize:12,fontWeight:700,fontFamily:"Syne,sans-serif",transition:"all .2s"}}>{f}</button>)}
              </div>
            </div>
            <div style={{gridColumn:"1/-1"}}><FieldRow label="Guide Link" error={errs.guideLink}><input className="inp" value={form.guideLink} onChange={e=>set("guideLink",e.target.value)} placeholder="https://..."/></FieldRow></div>
            <div style={{gridColumn:"1/-1"}}><FieldRow label="Notes"><textarea className="inp" value={form.notes} onChange={e=>set("notes",e.target.value)} rows={3} style={{resize:"vertical"}} placeholder="Strategy, reminders…"/></FieldRow></div>
          </div>
        </div>
        <div style={{padding:"11px 21px 17px",display:"flex",gap:8,justifyContent:"flex-end"}}>
          <button className="bg" onClick={onClose}>Cancel</button>
          <button className="bp" onClick={submit}><Icon name="check" size={13} color="#fff"/>{isEdit?"Save Changes":"Add Hunt"}</button>
        </div>
      </div>
    </div>
  );
}

function PortfolioModal({ entry, onSave, onClose, tk }) {
  const t=THEMES[tk]||THEMES.dark;
  const isEdit=!!entry?.id;
  const [form,setForm]=useState({projectName:entry?.projectName||"",tokenTicker:entry?.tokenTicker||"",airdropDate:entry?.airdropDate||new Date().toISOString().split("T")[0],tokensReceived:entry?.tokensReceived||"",worthAtLaunchUSD:entry?.worthAtLaunchUSD||"",totalSpentUSD:entry?.totalSpentUSD||"",networkPhase:entry?.networkPhase||"Mainnet",activityCategory:entry?.activityCategory||MAINNET_CATS[0],projectType:entry?.projectType||"DeFi"});
  const [errs,setErrs]=useState({});
  const set=(k,v)=>{setForm(f=>({...f,[k]:v}));setErrs(e=>({...e,[k]:undefined}));};
  const cats=form.networkPhase==="Mainnet"?MAINNET_CATS:TESTNET_CATS;
  const worth=Number(form.worthAtLaunchUSD)||0;
  const spent=Number(form.totalSpentUSD)||0;
  const profit=worth-spent;
  const submit=()=>{
    const e={};
    if(!form.projectName.trim())e.projectName="Required";
    if(!form.tokenTicker.trim())e.tokenTicker="Required";
    if(isNaN(worth))e.worthAtLaunchUSD="Must be a number";
    if(Object.keys(e).length){setErrs(e);return;}
    onSave({id:entry?.id||genId(),...form,tokensReceived:Number(form.tokensReceived)||0,worthAtLaunchUSD:worth,totalSpentUSD:spent,netProfitUSD:profit});
  };
  return (
    <div className="ov" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="md sa" onClick={e=>e.stopPropagation()}>
        <div style={{padding:"17px 21px",borderBottom:`1px solid ${t.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{fontSize:15,fontWeight:800}}>{isEdit?"Edit Entry":"Add Claimed Airdrop"}</div>
          <button className="bi" onClick={onClose}><Icon name="x" size={14}/></button>
        </div>
        <div style={{padding:"17px 21px"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 13px"}}>
            <div style={{gridColumn:"1/-1"}}><FieldRow label="Project Name *" error={errs.projectName}><input className="inp" value={form.projectName} onChange={e=>set("projectName",e.target.value)} placeholder="e.g. Arbitrum"/></FieldRow></div>
            <FieldRow label="Token Ticker *" error={errs.tokenTicker}><input className="inp" value={form.tokenTicker} onChange={e=>set("tokenTicker",e.target.value.toUpperCase())} placeholder="ARB"/></FieldRow>
            <FieldRow label="Airdrop Date"><input className="inp" type="date" value={form.airdropDate} onChange={e=>set("airdropDate",e.target.value)}/></FieldRow>
            <FieldRow label="Tokens Received"><input className="inp" type="number" min="0" value={form.tokensReceived} onChange={e=>set("tokensReceived",e.target.value)} placeholder="0"/></FieldRow>
            <FieldRow label="Worth at TGE (USD) *" error={errs.worthAtLaunchUSD}><input className="inp" type="number" min="0" value={form.worthAtLaunchUSD} onChange={e=>set("worthAtLaunchUSD",e.target.value)} placeholder="0"/></FieldRow>
            <FieldRow label="Total Spent (USD)"><input className="inp" type="number" min="0" value={form.totalSpentUSD} onChange={e=>set("totalSpentUSD",e.target.value)} placeholder="0"/></FieldRow>
            <div style={{gridColumn:"1/-1",marginBottom:13}}>
              <div style={{fontSize:10,fontWeight:700,color:t.textMuted,marginBottom:7,textTransform:"uppercase",letterSpacing:".5px"}}>Network Phase</div>
              <div style={{display:"flex",gap:7}}>
                {NET_PHASES.map(ph=><button key={ph} onClick={()=>{set("networkPhase",ph);set("activityCategory",(ph==="Mainnet"?MAINNET_CATS:TESTNET_CATS)[0]);}} style={{padding:"6px 16px",borderRadius:8,border:`1px solid ${form.networkPhase===ph?t.accent:t.border}`,background:form.networkPhase===ph?`${t.accent}20`:"transparent",color:form.networkPhase===ph?t.accent:t.textMuted,cursor:"pointer",fontWeight:700,fontSize:13,fontFamily:"Syne,sans-serif",transition:"all .2s"}}>{ph}</button>)}
              </div>
            </div>
            <FieldRow label="Activity Category"><select className="inp" value={form.activityCategory} onChange={e=>set("activityCategory",e.target.value)}>{cats.map(c=><option key={c}>{c}</option>)}</select></FieldRow>
            <FieldRow label="Project Type"><select className="inp" value={form.projectType} onChange={e=>set("projectType",e.target.value)}>{PROJECT_TYPES.map(p=><option key={p}>{p}</option>)}</select></FieldRow>
          </div>
          {(form.worthAtLaunchUSD||form.totalSpentUSD) ? (
            <div style={{display:"flex",gap:16,background:t.inputBg,borderRadius:9,padding:"9px 13px",marginTop:4}}>
              <div><div style={{fontSize:9,color:t.textDim,textTransform:"uppercase",fontWeight:700,marginBottom:2}}>Net Profit</div><div className="mono" style={{fontSize:15,fontWeight:700,color:profit>=0?t.positive:"#f43f5e"}}>{profit>=0?"+":""}{fmt$(profit)}</div></div>
              <div><div style={{fontSize:9,color:t.textDim,textTransform:"uppercase",fontWeight:700,marginBottom:2}}>ROI</div><div className="mono" style={{fontSize:15,fontWeight:700,color:profit>=0?t.positive:"#f43f5e"}}>{fmtROI(spent,worth)}</div></div>
            </div>
          ) : null}
        </div>
        <div style={{padding:"11px 21px 17px",display:"flex",gap:8,justifyContent:"flex-end"}}>
          <button className="bg" onClick={onClose}>Cancel</button>
          <button className="bp" onClick={submit}><Icon name="check" size={13} color="#fff"/>{isEdit?"Save":"Add to Portfolio"}</button>
        </div>
      </div>
    </div>
  );
}

function CalEventModal({ event, onSave, onClose, tk }) {
  const t=THEMES[tk]||THEMES.dark;
  const isEdit=!!event?.id;
  const [form,setForm]=useState({title:event?.title||"",date:event?.date||new Date().toISOString().split("T")[0],eventType:event?.eventType||"PersonalTask",description:event?.description||"",externalLink:event?.externalLink||""});
  const [errs,setErrs]=useState({});
  const set=(k,v)=>{setForm(f=>({...f,[k]:v}));setErrs(e=>({...e,[k]:undefined}));};
  const submit=()=>{
    const e={};
    if(!form.title.trim())e.title="Required";
    if(Object.keys(e).length){setErrs(e);return;}
    onSave({id:event?.id||genId(),...form});
  };
  return (
    <div className="ov" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="md sa" style={{maxWidth:480}} onClick={e=>e.stopPropagation()}>
        <div style={{padding:"15px 19px",borderBottom:`1px solid ${t.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{fontSize:14,fontWeight:800}}>{isEdit?"Edit Event":"Add Calendar Event"}</div>
          <button className="bi" onClick={onClose}><Icon name="x" size={14}/></button>
        </div>
        <div style={{padding:"15px 19px"}}>
          <FieldRow label="Title *" error={errs.title}><input className="inp" value={form.title} onChange={e=>set("title",e.target.value)} placeholder="e.g. zkSync daily interaction"/></FieldRow>
          <FieldRow label="Date"><input className="inp" type="date" value={form.date} onChange={e=>set("date",e.target.value)}/></FieldRow>
          <div style={{marginBottom:13}}>
            <div style={{fontSize:10,fontWeight:700,color:t.textMuted,marginBottom:7,textTransform:"uppercase",letterSpacing:".5px"}}>Event Type</div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              {["PersonalTask","HistoricalLaunch","UpcomingTGE"].map(tp=>(
                <button key={tp} onClick={()=>set("eventType",tp)} style={{padding:"5px 11px",borderRadius:8,border:`1px solid ${form.eventType===tp?t.accent:t.border}`,background:form.eventType===tp?`${t.accent}20`:"transparent",color:form.eventType===tp?t.accent:t.textMuted,cursor:"pointer",fontSize:11,fontWeight:600,fontFamily:"Syne,sans-serif",transition:"all .2s"}}>{tp.replace(/([A-Z])/g," $1").trim()}</button>
              ))}
            </div>
          </div>
          <FieldRow label="External Link"><input className="inp" value={form.externalLink} onChange={e=>set("externalLink",e.target.value)} placeholder="https://..."/></FieldRow>
          <FieldRow label="Notes"><textarea className="inp" value={form.description} onChange={e=>set("description",e.target.value)} rows={3} style={{resize:"vertical"}} placeholder="Strategy notes…"/></FieldRow>
        </div>
        <div style={{padding:"9px 19px 15px",display:"flex",gap:8,justifyContent:"flex-end"}}>
          <button className="bg" onClick={onClose}>Cancel</button>
          <button className="bp" onClick={submit}><Icon name="check" size={13} color="#fff"/>{isEdit?"Save":"Add Event"}</button>
        </div>
      </div>
    </div>
  );
}

function DeleteModal({ title, onConfirm, onClose, tk }) {
  const t=THEMES[tk]||THEMES.dark;
  return (
    <div className="ov" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="md sa" style={{maxWidth:340,padding:26,textAlign:"center"}} onClick={e=>e.stopPropagation()}>
        <div style={{width:46,height:46,borderRadius:13,background:"rgba(244,63,94,0.15)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 11px"}}><Icon name="trash" size={20} color="#f43f5e"/></div>
        <div style={{fontSize:14,fontWeight:800,marginBottom:6}}>Confirm Delete</div>
        <div style={{color:t.textMuted,fontSize:12,marginBottom:18,lineHeight:1.6}}>Delete <strong style={{color:t.text}}>{title}</strong>? This cannot be undone.</div>
        <div style={{display:"flex",gap:7,justifyContent:"center"}}>
          <button className="bg" onClick={onClose}>Cancel</button>
          <button className="bp" style={{background:"linear-gradient(135deg,#f43f5e,#e11d48)"}} onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SIDEBAR
// ─────────────────────────────────────────────────────────────────────────────
function Sidebar({ page, setPage, tk, setTheme, onClose, mobile }) {
  const t=THEMES[tk]||THEMES.dark;
  const nav=[{page:"Hunter",icon:"target",label:"Airdrop Hunter"},{page:"Portfolio",icon:"briefcase",label:"Portfolio"},{page:"Calendar",icon:"calendar",label:"Calendar"}];
  return (
    <>
      <div style={{marginBottom:24}}>
        <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:4}}>
          <div style={{width:31,height:31,borderRadius:8,background:`linear-gradient(135deg,${t.accent},${t.accent2})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,flexShrink:0}}>⬡</div>
          <div style={{flex:1}}><div style={{fontSize:13,fontWeight:800,letterSpacing:"-.3px",lineHeight:1.15}}>Airdrop</div><div style={{fontSize:13,fontWeight:800,color:t.accent,letterSpacing:"-.3px",lineHeight:1.15}}>Hunter</div></div>
          {mobile && <button className="bi" onClick={onClose}><Icon name="x" size={13}/></button>}
        </div>
        <div className="mono" style={{fontSize:8,color:t.textDim,marginTop:4,letterSpacing:"1.5px"}}>WEB3 DASHBOARD v2</div>
      </div>
      <div style={{flex:1}}>
        <div style={{fontSize:9,color:t.textDim,marginBottom:6,fontWeight:700,letterSpacing:"1.5px",paddingLeft:4}}>MODULES</div>
        {nav.map(item=>(
          <div key={item.page} className={`sl ${page===item.page?"on":""}`} onClick={()=>{setPage(item.page);if(mobile&&onClose)onClose();}}>
            <Icon name={item.icon} size={14} color={page===item.page?t.accent:t.textMuted}/>{item.label}
          </div>
        ))}
      </div>
      <div>
        <div style={{fontSize:9,color:t.textDim,marginBottom:6,fontWeight:700,letterSpacing:"1.5px",paddingLeft:4}}>THEME</div>
        {Object.entries(THEMES).map(([k,cfg])=>(
          <button key={k} onClick={()=>setTheme(k)} style={{width:"100%",display:"flex",alignItems:"center",gap:7,padding:"6px 10px",borderRadius:8,marginBottom:3,background:tk===k?`${t.accent}18`:"transparent",border:`1px solid ${tk===k?t.accent:"transparent"}`,color:tk===k?t.accent:t.textMuted,cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"Syne,sans-serif",transition:"all .2s",textAlign:"left"}}>
            <span style={{fontSize:13}}>{cfg.icon}</span>{cfg.name}
            {tk===k && <Icon name="check" size={11} color={t.accent}/>}
          </button>
        ))}
        <div style={{marginTop:11,padding:"8px 10px",borderRadius:8,background:t.surface,border:`1px solid ${t.border}`,fontSize:9,color:t.textDim,lineHeight:1.6}}>
          <span style={{fontWeight:700,color:t.textMuted}}>💾 Auto-Save On</span><br/>All data in localStorage
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────────────────────────────────────
const INIT = { activeProjects:DEMO_PROJECTS, portfolio:MOCK_PORTFOLIO, customCalendarEvents:[], theme:"dark" };

export default function App() {
  const [state, setState, hydrated] = useLocalStorage("ah-v2", INIT);
  const [page,     setPage]     = useState("Hunter");
  const [modal,    setModal]    = useState(null);
  const [portMod,  setPortMod]  = useState(null);
  const [calMod,   setCalMod]   = useState(null);
  const [toast,    setToast]    = useState(null);
  const [sidebar,  setSidebar]  = useState(false);
  const fileRef                 = useRef();

  const { activeProjects, portfolio, customCalendarEvents, theme } = state;
  const t = THEMES[theme]||THEMES.dark;

  useEffect(()=>{ injectStyles(theme); },[theme]);

  const showToast = useCallback((msg,type="success")=>setToast({message:msg,type}),[]);
  const setTheme  = useCallback(th=>setState(s=>({...s,theme:th})),[setState]);

  const saveHunter = useCallback(data=>{
    setState(s=>({...s,activeProjects:s.activeProjects.find(p=>p.id===data.id)?s.activeProjects.map(p=>p.id===data.id?data:p):[data,...s.activeProjects]}));
    setModal(null); showToast("Saved!","success");
  },[setState,showToast]);

  const delHunter = useCallback(()=>{
    setState(s=>({...s,activeProjects:s.activeProjects.filter(p=>p.id!==modal?.project?.id)}));
    setModal(null); showToast("Deleted.","info");
  },[setState,modal,showToast]);

  const savePort = useCallback(data=>{
    setState(s=>({...s,portfolio:s.portfolio.find(p=>p.id===data.id)?s.portfolio.map(p=>p.id===data.id?data:p):[data,...s.portfolio]}));
    setPortMod(null); showToast("Portfolio updated!","success");
  },[setState,showToast]);

  const delPort = useCallback(()=>{
    setState(s=>({...s,portfolio:s.portfolio.filter(p=>p.id!==portMod?.entry?.id)}));
    setPortMod(null); showToast("Entry removed.","info");
  },[setState,portMod,showToast]);

  const saveCal = useCallback(data=>{
    setState(s=>({...s,customCalendarEvents:s.customCalendarEvents.find(e=>e.id===data.id)?s.customCalendarEvents.map(e=>e.id===data.id?data:e):[...s.customCalendarEvents,data]}));
    setCalMod(null); showToast("Event saved!","success");
  },[setState,showToast]);

  const delCal = useCallback(()=>{
    setState(s=>({...s,customCalendarEvents:s.customCalendarEvents.filter(e=>e.id!==calMod?.event?.id)}));
    setCalMod(null); showToast("Deleted.","info");
  },[setState,calMod,showToast]);

  const doExport = useCallback(()=>{
    const d=new Date().toISOString().split("T")[0];
    const blob=new Blob([JSON.stringify({...state,exportedAt:new Date().toISOString()},null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob);
    Object.assign(document.createElement("a"),{href:url,download:`airdrop-backup-${d}.json`}).click();
    URL.revokeObjectURL(url); showToast("Exported!","success");
  },[state,showToast]);

  const doImport = useCallback(e=>{
    const file=e.target.files?.[0]; if(!file)return;
    const r=new FileReader();
    r.onload=ev=>{
      try{const d=JSON.parse(ev.target.result);if(!Array.isArray(d.activeProjects))throw new Error("Invalid");setState(s=>({...s,...d}));showToast("Imported!","success");}
      catch{showToast("Invalid backup file.","error");}
    };
    r.readAsText(file); e.target.value="";
  },[setState,showToast]);

  if (!hydrated) return (
    <div style={{minHeight:"100vh",background:"#0a0a0f",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:12,fontFamily:"Syne,sans-serif"}}>
      <div style={{fontSize:32,animation:"spin 1s linear infinite",color:"#8b5cf6"}}>⬡</div>
      <div style={{fontSize:13,color:"#94a3b8"}}>Loading Dashboard…</div>
      <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  const TITLES = {Hunter:"Airdrop Hunter",Portfolio:"Portfolio & PnL",Calendar:"Airdrop Calendar"};
  const SUBS   = {Hunter:"Track active farming opportunities",Portfolio:"Realized gains & analytics",Calendar:"Historical launches & schedule"};

  const SharedArea = () => (
    <div style={{minHeight:"100vh"}}>
      {/* Header */}
      <div style={{position:"sticky",top:0,zIndex:30,background:t.headerBg,borderBottom:`1px solid ${t.border}`,backdropFilter:"blur(20px)",padding:"0 20px"}}>
        <div style={{height:56,display:"flex",alignItems:"center",gap:10}}>
          <button className="bi mm" onClick={()=>setSidebar(true)}><Icon name="menu" size={16}/></button>
          <div style={{flex:1}}>
            <div style={{fontSize:14,fontWeight:800,lineHeight:1.1}}>{TITLES[page]}</div>
            <div style={{fontSize:10,color:t.textMuted}}>{SUBS[page]}</div>
          </div>
          <button className="bg" style={{height:33,fontSize:12}} onClick={doExport}><Icon name="download" size={13}/>Export</button>
          <button className="bg" style={{height:33,fontSize:12}} onClick={()=>fileRef.current?.click()}><Icon name="upload" size={13}/>Import</button>
        </div>
      </div>
      {/* Content */}
      <div style={{padding:20}}>
        <ErrorBoundary>
          {page==="Hunter"    && <HunterView    projects={activeProjects}       setModal={setModal}       tk={theme}/>}
          {page==="Portfolio" && <PortfolioView portfolio={portfolio}           setPortModal={setPortMod} tk={theme}/>}
          {page==="Calendar"  && <CalendarView  customEvents={customCalendarEvents} setCalModal={setCalMod}   tk={theme}/>}
        </ErrorBoundary>
      </div>
      <div style={{padding:"0 20px 16px",fontSize:9,color:t.textDim}}>
        <span className="mono">AIRDROP HUNTER v2 · {activeProjects.length} hunts · {portfolio.length} portfolio entries · {HISTORICAL.length} historical events</span>
      </div>
    </div>
  );

  return (
    <div style={{minHeight:"100vh",background:t.bg,color:t.text,fontFamily:"Syne,sans-serif"}}>
      {/* Mobile sidebar backdrop */}
      {sidebar && <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.65)",zIndex:49}} onClick={()=>setSidebar(false)}/>}

      {/* Mobile sidebar (hidden on desktop) */}
      <div className="mm" style={{position:"fixed",top:0,left:0,bottom:0,width:SIDEBAR_W,background:t.sidebarBg,borderRight:`1px solid ${t.border}`,backdropFilter:"blur(20px)",zIndex:50,padding:15,display:"flex",flexDirection:"column",transform:sidebar?"translateX(0)":"translateX(-100%)",transition:"transform .28s cubic-bezier(.16,1,.3,1)"}}>
        <Sidebar page={page} setPage={setPage} tk={theme} setTheme={setTheme} onClose={()=>setSidebar(false)} mobile/>
      </div>

      {/* Desktop sidebar (hidden on mobile) */}
      <div className="dm" style={{position:"fixed",top:0,left:0,bottom:0,width:SIDEBAR_W,background:t.sidebarBg,borderRight:`1px solid ${t.border}`,backdropFilter:"blur(20px)",zIndex:40,padding:15,display:"flex",flexDirection:"column"}}>
        <Sidebar page={page} setPage={setPage} tk={theme} setTheme={setTheme}/>
      </div>

      {/* Desktop main (offset by sidebar) */}
      <div className="dm" style={{marginLeft:SIDEBAR_W}}><SharedArea/></div>
      {/* Mobile main (no offset) */}
      <div className="mm"><SharedArea/></div>

      <input ref={fileRef} type="file" accept=".json" style={{display:"none"}} onChange={doImport}/>

      {/* Modals */}
      <ErrorBoundary>
        {modal?.type==="add"    && <HunterModal    project={null}          onSave={saveHunter} onClose={()=>setModal(null)}   tk={theme}/>}
        {modal?.type==="edit"   && <HunterModal    project={modal.project} onSave={saveHunter} onClose={()=>setModal(null)}   tk={theme}/>}
        {modal?.type==="delete" && <DeleteModal    title={modal.project?.projectName}          onConfirm={delHunter}          onClose={()=>setModal(null)}   tk={theme}/>}

        {portMod?.type==="add"    && <PortfolioModal entry={null}            onSave={savePort}   onClose={()=>setPortMod(null)} tk={theme}/>}
        {portMod?.type==="edit"   && <PortfolioModal entry={portMod.entry}   onSave={savePort}   onClose={()=>setPortMod(null)} tk={theme}/>}
        {portMod?.type==="delete" && <DeleteModal    title={portMod.entry?.projectName}          onConfirm={delPort}            onClose={()=>setPortMod(null)} tk={theme}/>}

        {calMod?.type==="add"         && <CalEventModal event={null}           onSave={saveCal}    onClose={()=>setCalMod(null)}  tk={theme}/>}
        {calMod?.type==="edit"        && <CalEventModal event={calMod.event}   onSave={saveCal}    onClose={()=>setCalMod(null)}  tk={theme}/>}
        {calMod?.type==="deleteEvent" && <DeleteModal   title={calMod.event?.title}               onConfirm={delCal}             onClose={()=>setCalMod(null)}  tk={theme}/>}
      </ErrorBoundary>

      {toast && <Toast message={toast.message} type={toast.type} onClose={()=>setToast(null)}/>}
    </div>
  );
}
