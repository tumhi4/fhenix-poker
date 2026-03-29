// Web3 Connection Layer — MetaMask + Ethereum Sepolia (for CoFHE deployment)
// Pure ethers.js — no WASM dependencies
import { ethers } from 'ethers';

// ──── Ethereum Sepolia Testnet Configuration ────
export const SEPOLIA_CHAIN = {
  chainId: '0xAA36A7', // 11155111 in hex
  chainName: 'Sepolia Test Network',
  rpcUrls: ['https://ethereum-sepolia-rpc.publicnode.com'],
  nativeCurrency: { name: 'SepoliaETH', symbol: 'ETH', decimals: 18 },
  blockExplorerUrls: ['https://sepolia.etherscan.io'],
};

export const TARGET_CHAIN_ID = 11155111;

export interface Web3State {
  provider: ethers.BrowserProvider | null;
  signer: ethers.Signer | null;
  address: string | null;
  chainId: number | null;
  isCorrectChain: boolean;
}

// ──── Connect MetaMask ────
export async function connectWallet(): Promise<Web3State> {
  if (typeof window === 'undefined' || !(window as any).ethereum) {
    throw new Error('MetaMask not detected. Please install MetaMask.');
  }

  const provider = new ethers.BrowserProvider((window as any).ethereum);
  await provider.send('eth_requestAccounts', []);
  const signer = await provider.getSigner();
  const address = await signer.getAddress();
  const network = await provider.getNetwork();
  const chainId = Number(network.chainId);
  const isCorrectChain = chainId === TARGET_CHAIN_ID;

  return { provider, signer, address, chainId, isCorrectChain };
}

// ──── Switch to Sepolia ────
export async function switchToSepolia(): Promise<void> {
  try {
    await (window as any).ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: SEPOLIA_CHAIN.chainId }],
    });
  } catch (switchError: any) {
    if (switchError.code === 4902) {
      await (window as any).ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [SEPOLIA_CHAIN],
      });
    } else {
      throw switchError;
    }
  }
}

// ──── Disconnect ────
export function disconnectWallet(): Web3State {
  return { provider: null, signer: null, address: null, chainId: null, isCorrectChain: false };
}
