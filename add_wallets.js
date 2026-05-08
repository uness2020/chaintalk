// Simple script to add multiple wallets to Auth.txt
const fs = require('fs').promises;
const path = require('path');

const AUTH_FILE_PATH = path.join(__dirname, 'Auth.txt');

// Replace these with your actual wallet addresses
const walletsToAdd = [
    '0xYOUR_ADDRESS_1_HERE', // Replace with b1 address
    '0xYOUR_ADDRESS_2_HERE', // Replace with b2 address  
    '0xYOUR_ADDRESS_3_HERE', // Replace with b3 address
    '0xYOUR_ADDRESS_4_HERE', // Replace with b4 address
    '0xYOUR_ADDRESS_5_HERE', // Replace with b5 address
    '0xYOUR_ADDRESS_6_HERE', // Replace with b6 address
];

async function addWallets() {
    try {
        let content = await fs.readFile(AUTH_FILE_PATH, 'utf8');
        const lines = content.split('\n');
        
        // Find insertion point (before "Access Log:")
        let insertIndex = lines.findIndex(line => line.includes('Access Log:'));
        
        if (insertIndex === -1) {
            console.log('Could not find insertion point in Auth.txt');
            return;
        }
        
        // Add new wallets
        walletsToAdd.forEach((address, index) => {
            if (address && !address.includes('YOUR_ADDRESS')) {
                const entry = `${address}:2024-04-10:active:User Account b${index + 1}`;
                lines.splice(insertIndex, 0, entry);
                insertIndex++; // Move insertion point for next entry
                console.log(`Added: ${entry}`);
            }
        });
        
        // Update total count
        const totalIndex = lines.findIndex(line => line.includes('Total Authorized Wallets:'));
        if (totalIndex !== -1) {
            const currentCount = parseInt(lines[totalIndex].split(':')[1].trim());
            lines[totalIndex] = `Total Authorized Wallets: ${currentCount + walletsToAdd.filter(w => !w.includes('YOUR_ADDRESS')).length}`;
        }
        
        // Update last modified date
        const dateIndex = lines.findIndex(line => line.includes('Last Updated:'));
        if (dateIndex !== -1) {
            lines[dateIndex] = 'Last Updated: 2024-04-10';
        }
        
        // Write back to file
        await fs.writeFile(AUTH_FILE_PATH, lines.join('\n'));
        console.log('✅ Auth.txt updated successfully!');
        
    } catch (error) {
        console.error('❌ Error updating Auth.txt:', error);
    }
}

console.log('📝 Replace the YOUR_ADDRESS placeholders with your actual MetaMask addresses');
console.log('📝 Then run: node add_wallets.js');
console.log('');
console.log('Current addresses to add:');
walletsToAdd.forEach((addr, i) => console.log(`b${i+1}: ${addr}`));
