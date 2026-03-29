// Smart Contract Interaction Layer
// This module wraps ethers.js calls to the deployed FHEPoker.sol contract
import { ethers } from 'ethers';
// Deployed contract address on Sepolia
export const CONTRACT_ADDRESS = '0x015e8f40b426cc80f327f6b6bd26cf241e918958';
// ──── Contract ABI (only the functions we use) ────
export const POKER_ABI = [
  "function createGame(address _bob) external",
  "function dealToAlice(bytes calldata _encryptedCard, uint8 cardSlot) external",
  "function dealToBob(bytes calldata _encryptedCard, uint8 cardSlot) external",
  "function evaluateWinner() external",
  "function resetGame() external",
  "function alice() view returns (address)",
  "function bob() view returns (address)",
  "function winner() view returns (address)",
  "function gameActive() view returns (bool)",
  "function gameFinished() view returns (bool)",
  "function cardsDealt() view returns (uint8)",
  "event GameCreated(address indexed alice, address indexed bob)",
  "event CardDealt(address indexed player, uint8 cardNumber)",
  "event WinnerDeclared(address indexed winner)",
  "event GameReset()",
];
export class PokerContract {
  private contract: ethers.Contract;
  constructor(
    contractAddress: string,
    signer: ethers.Signer,
  ) {
    this.contract = new ethers.Contract(contractAddress, POKER_ABI, signer);
  }
  // ──── Create a new game ────
  async createGame(bobAddress: string): Promise<ethers.TransactionReceipt> {
    const tx = await this.contract.createGame(bobAddress);
    return await tx.wait();
  }
  // ──── Deal a card (encryption handled client-side before calling) ────
  async dealCard(
    encryptedCardData: Uint8Array,
    slot: 1 | 2,
    player: 'alice' | 'bob'
  ): Promise<ethers.TransactionReceipt> {
    let tx;
    if (player === 'alice') {
      tx = await this.contract.dealToAlice(encryptedCardData, slot);
    } else {
      tx = await this.contract.dealToBob(encryptedCardData, slot);
    }
    return await tx.wait();
  }
  // ──── Trigger the on-chain FHE.gt() + FHE.select() comparison ────
  async evaluateWinner(): Promise<{ winner: string; receipt: ethers.TransactionReceipt }> {
    const tx = await this.contract.evaluateWinner();
    const receipt = await tx.wait();
    const winnerAddress = await this.contract.winner();
    return { winner: winnerAddress, receipt };
  }
  // ──── Read helpers ────
  async getGameState() {
    const [aliceAddr, bobAddr, winnerAddr, active, finished, dealt] =
      await Promise.all([
        this.contract.alice(),
        this.contract.bob(),
        this.contract.winner(),
        this.contract.gameActive(),
        this.contract.gameFinished(),
        this.contract.cardsDealt(),
      ]);
    return {
      alice: aliceAddr as string,
      bob: bobAddr as string,
      winner: winnerAddr as string,
      gameActive: active as boolean,
      gameFinished: finished as boolean,
      cardsDealt: Number(dealt),
    };
  }
  // ──── Reset ────
  async resetGame(): Promise<ethers.TransactionReceipt> {
    const tx = await this.contract.resetGame();
    return await tx.wait();
  }
}
