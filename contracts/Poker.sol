// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {FHE, euint8, InEuint8} from "@fhenixprotocol/cofhe-contracts/FHE.sol";

/// @title FHE Serverless Poker
/// @notice A trustless 2-player poker hand evaluator using Fully Homomorphic Encryption.
///         Cards are stored as encrypted euint8 values. The contract evaluates
///         the winner entirely in ciphertext — validators never see the cards.
/// @author Built for the Fhenix Builder Ecosystem

contract FHEPoker {

    // ──── Game State ────
    address public alice;
    address public bob;
    
    euint8 private aliceCard1;
    euint8 private aliceCard2;
    euint8 private bobCard1;
    euint8 private bobCard2;
    
    address public winner;
    bool public gameActive;
    bool public gameFinished;
    
    uint8 public cardsDealt; // Track how many cards have been dealt (0-4)

    // ──── Events ────
    event GameCreated(address indexed alice, address indexed bob);
    event CardDealt(address indexed player, uint8 cardNumber);
    event WinnerDeclared(address indexed winner);
    event GameReset();

    // ──── Modifiers ────
    modifier onlyPlayers() {
        require(msg.sender == alice || msg.sender == bob, "Not a player");
        _;
    }

    modifier onlyActive() {
        require(gameActive, "No active game");
        _;
    }

    // ──── Core Functions ────

    /// @notice Create a new game between two players.
    /// @param _bob The address of the second player.
    function createGame(address _bob) external {
        require(!gameActive, "Game already active");
        require(_bob != address(0) && _bob != msg.sender, "Invalid opponent");
        
        alice = msg.sender;
        bob = _bob;
        gameActive = true;
        gameFinished = false;
        cardsDealt = 0;
        winner = address(0);
        
        emit GameCreated(alice, bob);
    }

    /// @notice Deal an encrypted card to Alice (card 1 or 2).
    /// @param _encryptedCard The FHE-encrypted card value from the client SDK.
    /// @param cardSlot Which card slot (1 or 2).
    function dealToAlice(InEuint8 calldata _encryptedCard, uint8 cardSlot) external onlyActive {
        require(msg.sender == alice, "Only Alice can deal her cards");
        require(cardSlot == 1 || cardSlot == 2, "Invalid card slot");

        euint8 card = FHE.asEuint8(_encryptedCard);
        FHE.allowThis(card);
        FHE.allow(card, alice); // Allow Alice to later decrypt her own cards

        if (cardSlot == 1) {
            aliceCard1 = card;
        } else {
            aliceCard2 = card;
        }
        
        cardsDealt++;
        emit CardDealt(alice, cardSlot);
    }

    /// @notice Deal an encrypted card to Bob (card 1 or 2).
    /// @param _encryptedCard The FHE-encrypted card value from the client SDK.
    /// @param cardSlot Which card slot (1 or 2).
    function dealToBob(InEuint8 calldata _encryptedCard, uint8 cardSlot) external onlyActive {
        require(msg.sender == bob, "Only Bob can deal his cards");
        require(cardSlot == 1 || cardSlot == 2, "Invalid card slot");

        euint8 card = FHE.asEuint8(_encryptedCard);
        FHE.allowThis(card);
        FHE.allow(card, bob); // Allow Bob to later decrypt his own cards

        if (cardSlot == 1) {
            bobCard1 = card;
        } else {
            bobCard2 = card;
        }
        
        cardsDealt++;
        emit CardDealt(bob, cardSlot);
    }

    /// @notice Evaluate the winner using FHE.gt() — entirely in ciphertext.
    ///         The contract compares encrypted sums without ever decrypting them.
    ///         Results are stored as encrypted booleans for off-chain sealing.
    
    euint8 public encryptedResult; // 1 = Alice wins, 2 = Bob wins, 0 = Tie
    
    function evaluateWinner() external onlyActive {
        require(cardsDealt == 4, "All 4 cards must be dealt first");
        
        // Sum Alice's cards in ciphertext
        euint8 aliceScore = FHE.add(aliceCard1, aliceCard2);
        FHE.allowThis(aliceScore);
        
        // Sum Bob's cards in ciphertext  
        euint8 bobScore = FHE.add(bobCard1, bobCard2);
        FHE.allowThis(bobScore);
        
        // FHE.select works like a ternary: if condition is true, return A, else B
        // Build result: if alice > bob → 1, else if bob > alice → 2, else → 0
        euint8 one = FHE.asEuint8(1);
        euint8 two = FHE.asEuint8(2);
        euint8 zero = FHE.asEuint8(0);
        
        // First check: is Bob > Alice? If yes → 2, else → 0 (tie)
        euint8 bobOrTie = FHE.select(FHE.gt(bobScore, aliceScore), two, zero);
        FHE.allowThis(bobOrTie);
        
        // Second check: is Alice > Bob? If yes → 1, else → bobOrTie result
        encryptedResult = FHE.select(FHE.gt(aliceScore, bobScore), one, bobOrTie);
        FHE.allowThis(encryptedResult);
        FHE.allowSender(encryptedResult);
        
        gameActive = false;
        gameFinished = true;
        
        emit WinnerDeclared(msg.sender); // Emit caller; actual winner is sealed
    }



    /// @notice Reset the game for a new round.
    function resetGame() external {
        require(msg.sender == alice || msg.sender == bob, "Not a player");
        require(gameFinished, "Game not finished");
        
        gameActive = false;
        gameFinished = false;
        cardsDealt = 0;
        winner = address(0);
        
        emit GameReset();
    }
}
