import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Unlock, ServerOff, Terminal, Eye, Dices, Award, EyeOff, Wallet, Wifi, WifiOff } from 'lucide-react';
import { 
  dealEncryptedCard, 
  evaluateWinner
} from './lib/fhenix';
import type { EncryptedCard, DecryptedCard } from './lib/fhenix';
import { connectWallet, disconnectWallet, switchToSepolia } from './lib/web3';
import type { Web3State } from './lib/web3';

type GamePhase = 'IDLE' | 'DEALING' | 'READY' | 'EVALUATING' | 'FINISHED';

function App() {
  const [phase, setPhase] = useState<GamePhase>('IDLE');
  const [aliceHand, setAliceHand] = useState<EncryptedCard[]>([]);
  const [bobHand, setBobHand] = useState<EncryptedCard[]>([]);
  
  // KMS View States
  const [aliceVisible, setAliceVisible] = useState(false);
  const [aliceDecrypted, setAliceDecrypted] = useState<DecryptedCard[]>([]);
  const [winner, setWinner] = useState<'Alice' | 'Bob' | 'Tie' | null>(null);

  // Web3 State
  const [web3, setWeb3] = useState<Web3State>({
    provider: null, signer: null,
    address: null, chainId: null, isCorrectChain: false,
  });
  const [isConnecting, setIsConnecting] = useState(false);
  const [web3Error, setWeb3Error] = useState<string | null>(null);

  // Mode: 'onchain' if wallet connected to Fhenix, 'simulation' otherwise
  const mode = web3.isCorrectChain ? 'onchain' : 'simulation';

  // ──── Wallet Connection ────
  const handleConnect = async () => {
    setIsConnecting(true);
    setWeb3Error(null);
    try {
      const state = await connectWallet();
      setWeb3(state);
      if (!state.isCorrectChain) {
        try {
          await switchToSepolia();
          // Re-read state after chain switch
          const updated = await connectWallet();
          setWeb3(updated);
        } catch {
          setWeb3Error('Connected, but not on Sepolia. Click "Switch Network" below.');
        }
      }
    } catch (err: any) {
      setWeb3Error(err.message || 'Connection failed');
    }
    setIsConnecting(false);
  };

  const handleDisconnect = () => {
    setWeb3(disconnectWallet());
    setWeb3Error(null);
  };

  const handleSwitchNetwork = async () => {
    try {
      await switchToSepolia();
      const updated = await connectWallet();
      setWeb3(updated);
      setWeb3Error(null);
    } catch (err: any) {
      setWeb3Error(err.message);
    }
  };

  // ──── Cipher Block Component ────
  const CipherBlock = ({ ciphertext }: { ciphertext: string }) => (
    <div className="font-mono text-[10px] sm:text-xs text-fhenixNeon leading-tight break-all">
      {ciphertext}
    </div>
  );

  // ──── Game Logic (simulation fallback — real contract calls can be wired here) ────
  const handleDeal = async () => {
    setPhase('DEALING');
    setAliceHand([]);
    setBobHand([]);
    setAliceDecrypted([]);
    setWinner(null);
    setAliceVisible(false);

    const newAliceHand: EncryptedCard[] = [];
    const newBobHand: EncryptedCard[] = [];
    
    for(let i=0; i<2; i++) {
        await new Promise(r => setTimeout(r, 600));
        newAliceHand.push(await dealEncryptedCard());
        setAliceHand([...newAliceHand]);
        
        await new Promise(r => setTimeout(r, 600));
        newBobHand.push(await dealEncryptedCard());
        setBobHand([...newBobHand]);
    }
    
    setPhase('READY');
  };

  const handleEvaluate = async () => {
    setPhase('EVALUATING');
    const result = await evaluateWinner(aliceHand, bobHand);
    setAliceDecrypted(result.aliceDecrypted);
    setWinner(result.winner);
    setPhase('FINISHED');
  };

  return (
    <div className="min-h-screen relative p-6">
      {/* Background Matrix Effects */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-5" 
           style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #00ff41 0%, transparent 60%)' }}>
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* ────── HEADER WITH WALLET ────── */}
        <header className="flex justify-between items-center mb-8 border-b border-fhenixMuted pb-4">
          <div className="flex items-center space-x-3">
            <ServerOff className="w-8 h-8 text-fhenixNeon animate-pulse" />
            <div>
              <h1 className="text-2xl font-mono font-bold tracking-widest text-fhenixNeon neon-glow">
                FHENIX <span className="text-white">POKER</span>
              </h1>
              <p className="text-xs text-textDim font-mono mt-1">// FHE SERVERLESS PROTOCOL</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Mode Badge */}
            <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-mono text-xs border ${
              mode === 'onchain' 
                ? 'border-fhenixNeon text-fhenixNeon bg-fhenixHighlight' 
                : 'border-fhenixMuted text-textDim bg-fhenixSurface'
            }`}>
              {mode === 'onchain' ? <Wifi size={14}/> : <WifiOff size={14}/>}
              <span>{mode === 'onchain' ? 'ON-CHAIN' : 'SIMULATION'}</span>
            </div>

            {/* Wallet Button */}
            {!web3.address ? (
              <button 
                onClick={handleConnect}
                disabled={isConnecting}
                className="flex items-center space-x-2 bg-fhenixNeon text-black font-bold px-4 py-2 rounded-lg hover:bg-white transition-all text-sm disabled:opacity-50"
              >
                <Wallet size={16}/>
                <span>{isConnecting ? 'CONNECTING...' : 'CONNECT METAMASK'}</span>
              </button>
            ) : (
              <div className="flex items-center space-x-3">
                <div className="bg-fhenixSurface border border-fhenixMuted px-4 py-2 rounded-lg font-mono text-sm flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-fhenixNeon animate-pulse"></div>
                  <span>{web3.address.slice(0, 6)}...{web3.address.slice(-4)}</span>
                </div>
                <button 
                  onClick={handleDisconnect}
                  className="text-xs text-textDim hover:text-white font-mono px-2 py-1 border border-fhenixMuted rounded"
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Error / Network Warning */}
        {web3Error && (
          <div className="mb-6 p-3 border border-yellow-500/30 bg-yellow-500/5 rounded-lg flex justify-between items-center">
            <span className="text-yellow-400 text-sm font-mono">{web3Error}</span>
            {web3.address && !web3.isCorrectChain && (
              <button 
                onClick={handleSwitchNetwork}
                className="text-xs bg-yellow-500 text-black px-3 py-1 rounded font-bold hover:bg-yellow-300"
              >
                SWITCH NETWORK
              </button>
            )}
          </div>
        )}

        {/* Chain Info */}
        {web3.address && (
          <div className="mb-6 text-xs font-mono text-textDim flex items-center space-x-4">
            <span>Chain: {web3.isCorrectChain ? 'Sepolia (11155111) + CoFHE' : `Unknown (${web3.chainId})`}</span>
            <span>|</span>
            <span>Currency: ETH</span>
            <span>|</span>
            <span>Explorer: sepolia.etherscan.io</span>
          </div>
        )}

        {/* ────── GLOBAL CONTROLS ────── */}
        <div className="flex justify-center mb-12 space-x-6">
          <button 
            onClick={handleDeal}
            disabled={phase === 'DEALING' || phase === 'EVALUATING'}
            className="flex items-center space-x-2 bg-fhenixNeon text-black font-bold px-8 py-3 rounded-lg hover:bg-white transition-all disabled:opacity-50"
          >
            <Dices size={20} />
            <span>DEAL ENCRYPTED HANDS</span>
          </button>
          
          <button 
            onClick={handleEvaluate}
            disabled={phase !== 'READY'}
            className="flex items-center space-x-2 border border-fhenixNeon text-fhenixNeon font-bold px-8 py-3 rounded-lg hover:bg-fhenixHighlight transition-all disabled:opacity-50 disabled:border-fhenixMuted disabled:text-textDim"
          >
            <Terminal size={20} />
            <span>FHE.gt() EVALUATE ON-CHAIN</span>
          </button>
        </div>

        {/* ────── THE GAME BOARD ────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          
          {/* ALICE SIDE */}
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b border-fhenixMuted pb-2">
              <h2 className="text-xl font-mono text-white">PLAYER ALICE</h2>
              <button 
                onClick={() => setAliceVisible(!aliceVisible)}
                disabled={phase !== 'READY' && phase !== 'FINISHED'}
                className="text-xs flex items-center space-x-1 font-mono text-fhenixNeon hover:text-white disabled:opacity-50"
              >
                {aliceVisible ? <EyeOff size={14}/> : <Eye size={14}/>}
                <span>{aliceVisible ? 'HIDE KMS KEY' : 'REQUEST KMS PEEK'}</span>
              </button>
            </div>
            
            <div className="flex space-x-4 justify-center min-h-[200px]">
              <AnimatePresence>
                {aliceHand.map((card, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.8, y: -50 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className={`cipher-card ${phase === 'EVALUATING' ? 'animate-fhe-compute border-fhenixNeon' : ''}`}
                  >
                    {!aliceVisible ? (
                      <div className="flex flex-col items-center space-y-3">
                        <Lock className="text-fhenixNeon w-8 h-8 opacity-70" />
                        <div className="w-full text-center">
                          <CipherBlock ciphertext={card.ciphertext.slice(0, 34) + "..."} />
                        </div>
                      </div>
                    ) : (
                       <div className="flex flex-col items-center space-y-2">
                         <Unlock className="text-fhenixNeon opacity-50 mb-2" />
                         {phase === 'FINISHED' && aliceDecrypted[i] ? (
                           <div className="text-center font-sans font-bold text-4xl text-white neon-glow">
                             {aliceDecrypted[i].value}
                             <span className="text-lg block mt-1 text-textDim">{aliceDecrypted[i].suite}</span>
                           </div>
                         ) : (
                           <div className="text-center font-mono text-xs text-fhenixNeon">
                             KMS SEALED<br/>WAITING FOR RESOLUTION
                           </div>
                         )}
                       </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* BOB SIDE (Always Hidden) */}
          <div className="space-y-6">
             <div className="flex justify-between items-center border-b border-fhenixMuted pb-2">
              <h2 className="text-xl font-mono text-textDim">PLAYER BOB (OPPONENT)</h2>
              <span className="text-xs font-mono text-textDim flex items-center"><Lock size={12} className="mr-1"/> DATA OBFUSCATED</span>
            </div>
            
            <div className="flex space-x-4 justify-center min-h-[200px]">
              <AnimatePresence>
                {bobHand.map((card, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.8, y: -50 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className={`cipher-card border-fhenixMuted bg-[#090909] ${phase === 'EVALUATING' ? 'animate-fhe-compute border-fhenixNeon' : ''}`}
                  >
                      <div className="flex flex-col items-center space-y-3">
                        <Lock className="text-textDim w-8 h-8 opacity-50" />
                        <div className="w-full text-center opacity-50">
                          <CipherBlock ciphertext={card.ciphertext.slice(0, 34) + "..."} />
                        </div>
                      </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

        </div>

        {/* ────── CENTRAL EVALUATION ENGINE ────── */}
        <div className="mt-16 text-center h-32 flex flex-col items-center justify-center border-t border-fhenixMuted pt-8">
           {phase === 'EVALUATING' && (
             <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }}
               className="font-mono text-fhenixNeon flex flex-col items-center"
             >
               <Terminal className="animate-pulse mb-2" />
               <span className="text-lg tracking-widest">EXECUTING FHE.gt() THRESHOLD...</span>
               <span className="text-xs opacity-50">NO VARIABLES COMPROMISED BY VALIDATORS</span>
             </motion.div>
           )}

           {phase === 'FINISHED' && winner && (
             <motion.div 
              initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="px-12 py-6 border-2 border-fhenixNeon bg-fhenixHighlight rounded-xl shadow-[0_0_30px_rgba(0,255,65,0.2)]"
            >
              <h2 className="text-3xl font-bold font-mono text-white flex items-center space-x-3">
                <Award className="text-fhenixNeon" size={32} />
                <span>{winner.toUpperCase()} WINS SECURELY</span>
                <Award className="text-fhenixNeon" size={32} />
              </h2>
              <p className="mt-2 text-sm text-fhenixNeon font-mono">Bob's hand was never decrypted during the entire operation.</p>
            </motion.div>
           )}
        </div>

      </div>
    </div>
  );
}

export default App;
