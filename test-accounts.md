# MetaMask Test Accounts Setup Guide

## Quick Setup - Multiple Test Accounts

### Step 1: Create Test Accounts in MetaMask
1. Open MetaMask extension
2. Click the circle icon (top right)
3. Click "Create Account"
4. Enter account name: "Test Business 1"
5. Click "Create"
6. Repeat for "Test Business 2", "Test Business 3", etc.

### Step 2: Get Private Keys for Each Account
For each account:
1. Click the account (top right circle)
2. Click "Account Details"
3. Click "Export Private Key"
4. Enter MetaMask password
5. Copy the private key
6. Save it below:

```
=== TEST ACCOUNTS ===

Account 1 - Test Business 1 (Client):
Address: [will show after creation]
Private Key: [paste here]

Account 2 - Test Business 2 (Supplier):
Address: [will show after creation]  
Private Key: [paste here]

Account 3 - Test Business 3 (Partner):
Address: [will show after creation]
Private Key: [paste here]

Account 4 - Test Business 4 (Logistics):
Address: [will show after creation]
Private Key: [paste here]
```

### Step 3: Fund All Accounts with Test ETH
1. Switch to each account
2. Go to http://localhost:8545 (Hardhat node)
3. Copy account address
4. Paste in "Donate" section
5. Click "Send Transaction"
6. Each account gets 10000 ETH

### Step 4: Test Account Switching
- Click MetaMask circle
- Select different accounts
- Each account has separate transactions/documents

=== B2B WORKFLOW TEST SCENARIOS ===

Scenario 1: Simple Purchase
- Business 1 (Client) → Business 2 (Supplier)
- Demande → Devis → Commande → Livraison → Facture → Paiement

Scenario 2: Complex Supply Chain  
- Business 1 (Client) → Business 2 (Manufacturer)
- Business 2 → Business 3 (Raw Material Supplier)
- Business 4 (Logistics Provider)

=== SAVE THIS FILE ===
Keep this file with your private keys for easy testing!
