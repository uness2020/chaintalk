// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract B2BWorkflow {
    enum DocumentType {
        DEMANDE_PRIX,    // Price request
        DEVIS,          // Quote/Estimate
        COMMANDE,       // Purchase order
        LIVRAISON,      // Delivery note
        FACTURE,        // Invoice
        PAIEMENT        // Payment confirmation
    }

    enum Status {
        EN_ATTENTE,     // Pending
        ENVOYE,         // Sent
        RECU,           // Received
        ACCEPTE,        // Accepted
        REFUSE,         // Rejected
        COMPLETE        // Completed
    }

    struct Document {
        uint256 id;
        address sender;
        address receiver;
        DocumentType docType;
        string ipfsHash;
        Status status;
        uint256 timestamp;
        uint256 relatedDocId; // Links to previous document in workflow
    }

    struct BusinessTransaction {
        uint256 id;
        address client;
        address supplier;
        uint256 demandeId;
        uint256 devisId;
        uint256 commandeId;
        uint256 livraisonId;
        uint256 factureId;
        uint256 paiementId;
        Status overallStatus;
        uint256 createdAt;
    }

    // Mappings
    mapping(uint256 => Document) public documents;
    mapping(uint256 => BusinessTransaction) public transactions;
    mapping(address => uint256[]) public userDocuments;
    mapping(address => uint256[]) public userTransactions;
    
    // Counters
    uint256 public documentCounter;
    uint256 public transactionCounter;

    // Events
    event DocumentCreated(
        uint256 indexed docId,
        address indexed sender,
        address indexed receiver,
        DocumentType docType,
        string ipfsHash
    );

    event DocumentStatusUpdated(
        uint256 indexed docId,
        Status newStatus
    );

    event TransactionCreated(
        uint256 indexed transactionId,
        address indexed client,
        address indexed supplier
    );

    event TransactionCompleted(
        uint256 indexed transactionId
    );

    // Modifiers
    modifier onlySender(uint256 docId) {
        require(documents[docId].sender == msg.sender, "Not the sender");
        _;
    }

    modifier onlyReceiver(uint256 docId) {
        require(documents[docId].receiver == msg.sender, "Not the receiver");
        _;
    }

    modifier validDocument(uint256 docId) {
        require(docId > 0 && docId <= documentCounter, "Invalid document ID");
        _;
    }

    // Create initial price request (starts new transaction)
    function createDemandePrix(
        address _supplier,
        string memory _ipfsHash
    ) external returns (uint256) {
        require(_supplier != msg.sender, "Cannot send to yourself");
        require(bytes(_ipfsHash).length > 0, "IPFS hash required");

        documentCounter++;
        transactionCounter++;

        // Create document
        documents[documentCounter] = Document({
            id: documentCounter,
            sender: msg.sender,
            receiver: _supplier,
            docType: DocumentType.DEMANDE_PRIX,
            ipfsHash: _ipfsHash,
            status: Status.ENVOYE,
            timestamp: block.timestamp,
            relatedDocId: 0
        });

        // Create transaction
        transactions[transactionCounter] = BusinessTransaction({
            id: transactionCounter,
            client: msg.sender,
            supplier: _supplier,
            demandeId: documentCounter,
            devisId: 0,
            commandeId: 0,
            livraisonId: 0,
            factureId: 0,
            paiementId: 0,
            overallStatus: Status.EN_ATTENTE,
            createdAt: block.timestamp
        });

        // Update user mappings
        userDocuments[msg.sender].push(documentCounter);
        userDocuments[_supplier].push(documentCounter);
        userTransactions[msg.sender].push(transactionCounter);
        userTransactions[_supplier].push(transactionCounter);

        emit DocumentCreated(documentCounter, msg.sender, _supplier, DocumentType.DEMANDE_PRIX, _ipfsHash);
        emit TransactionCreated(transactionCounter, msg.sender, _supplier);

        return documentCounter;
    }

    // Respond with quote
    function createDevis(
        uint256 _demandeId,
        string memory _ipfsHash
    ) external onlyReceiver(_demandeId) validDocument(_demandeId) returns (uint256) {
        require(documents[_demandeId].docType == DocumentType.DEMANDE_PRIX, "Not a demande");
        require(bytes(_ipfsHash).length > 0, "IPFS hash required");

        documentCounter++;

        documents[documentCounter] = Document({
            id: documentCounter,
            sender: msg.sender,
            receiver: documents[_demandeId].sender,
            docType: DocumentType.DEVIS,
            ipfsHash: _ipfsHash,
            status: Status.ENVOYE,
            timestamp: block.timestamp,
            relatedDocId: _demandeId
        });

        // Update transaction
        uint256 transactionId = findTransactionByDemande(_demandeId);
        transactions[transactionId].devisId = documentCounter;

        // Update mappings
        userDocuments[msg.sender].push(documentCounter);
        userDocuments[documents[_demandeId].sender].push(documentCounter);

        emit DocumentCreated(documentCounter, msg.sender, documents[_demandeId].sender, DocumentType.DEVIS, _ipfsHash);

        return documentCounter;
    }

    // Create purchase order
    function createCommande(
        uint256 _devisId,
        string memory _ipfsHash
    ) external onlyReceiver(_devisId) validDocument(_devisId) returns (uint256) {
        require(documents[_devisId].docType == DocumentType.DEVIS, "Not a devis");
        require(bytes(_ipfsHash).length > 0, "IPFS hash required");

        documentCounter++;

        documents[documentCounter] = Document({
            id: documentCounter,
            sender: msg.sender,
            receiver: documents[_devisId].sender,
            docType: DocumentType.COMMANDE,
            ipfsHash: _ipfsHash,
            status: Status.ENVOYE,
            timestamp: block.timestamp,
            relatedDocId: _devisId
        });

        // Update transaction
        uint256 transactionId = findTransactionByDevis(_devisId);
        transactions[transactionId].commandeId = documentCounter;

        // Update mappings
        userDocuments[msg.sender].push(documentCounter);
        userDocuments[documents[_devisId].sender].push(documentCounter);

        emit DocumentCreated(documentCounter, msg.sender, documents[_devisId].sender, DocumentType.COMMANDE, _ipfsHash);

        return documentCounter;
    }

    // Create delivery note
    function createLivraison(
        uint256 _commandeId,
        string memory _ipfsHash
    ) external onlyReceiver(_commandeId) validDocument(_commandeId) returns (uint256) {
        require(documents[_commandeId].docType == DocumentType.COMMANDE, "Not a commande");
        require(bytes(_ipfsHash).length > 0, "IPFS hash required");

        documentCounter++;

        documents[documentCounter] = Document({
            id: documentCounter,
            sender: msg.sender,
            receiver: documents[_commandeId].sender,
            docType: DocumentType.LIVRAISON,
            ipfsHash: _ipfsHash,
            status: Status.ENVOYE,
            timestamp: block.timestamp,
            relatedDocId: _commandeId
        });

        // Update transaction
        uint256 transactionId = findTransactionByCommande(_commandeId);
        transactions[transactionId].livraisonId = documentCounter;

        // Update mappings
        userDocuments[msg.sender].push(documentCounter);
        userDocuments[documents[_commandeId].sender].push(documentCounter);

        emit DocumentCreated(documentCounter, msg.sender, documents[_commandeId].sender, DocumentType.LIVRAISON, _ipfsHash);

        return documentCounter;
    }

    // Create invoice - SELLER creates this (sender of LIVRAISON)
    function createFacture(
        uint256 _livraisonId,
        string memory _ipfsHash
    ) external onlySender(_livraisonId) validDocument(_livraisonId) returns (uint256) {
        require(documents[_livraisonId].docType == DocumentType.LIVRAISON, "Not a livraison");
        require(bytes(_ipfsHash).length > 0, "IPFS hash required");

        documentCounter++;

        documents[documentCounter] = Document({
            id: documentCounter,
            sender: msg.sender,
            receiver: documents[_livraisonId].receiver,
            docType: DocumentType.FACTURE,
            ipfsHash: _ipfsHash,
            status: Status.ENVOYE,
            timestamp: block.timestamp,
            relatedDocId: _livraisonId
        });

        // Update transaction
        uint256 transactionId = findTransactionByLivraison(_livraisonId);
        transactions[transactionId].factureId = documentCounter;

        // Update mappings
        userDocuments[msg.sender].push(documentCounter);
        userDocuments[documents[_livraisonId].receiver].push(documentCounter);

        emit DocumentCreated(documentCounter, msg.sender, documents[_livraisonId].receiver, DocumentType.FACTURE, _ipfsHash);

        return documentCounter;
    }

    // Confirm payment
    function confirmPaiement(
        uint256 _factureId,
        string memory _ipfsHash
    ) external onlyReceiver(_factureId) validDocument(_factureId) returns (uint256) {
        require(documents[_factureId].docType == DocumentType.FACTURE, "Not a facture");
        require(bytes(_ipfsHash).length > 0, "IPFS hash required");

        documentCounter++;

        documents[documentCounter] = Document({
            id: documentCounter,
            sender: msg.sender,
            receiver: documents[_factureId].sender,
            docType: DocumentType.PAIEMENT,
            ipfsHash: _ipfsHash,
            status: Status.COMPLETE,
            timestamp: block.timestamp,
            relatedDocId: _factureId
        });

        // Update transaction
        uint256 transactionId = findTransactionByFacture(_factureId);
        transactions[transactionId].paiementId = documentCounter;
        transactions[transactionId].overallStatus = Status.COMPLETE;

        // Update mappings
        userDocuments[msg.sender].push(documentCounter);
        userDocuments[documents[_factureId].sender].push(documentCounter);

        emit DocumentCreated(documentCounter, msg.sender, documents[_factureId].sender, DocumentType.PAIEMENT, _ipfsHash);
        emit TransactionCompleted(transactionId);

        return documentCounter;
    }

    // Update document status
    function updateDocumentStatus(uint256 _docId, Status _newStatus) 
        external 
        validDocument(_docId) 
    {
        require(
            msg.sender == documents[_docId].sender || 
            msg.sender == documents[_docId].receiver,
            "Not authorized"
        );

        documents[_docId].status = _newStatus;
        emit DocumentStatusUpdated(_docId, _newStatus);
    }

    // Helper functions
    function findTransactionByDemande(uint256 _demandeId) internal view returns (uint256) {
        for (uint256 i = 1; i <= transactionCounter; i++) {
            if (transactions[i].demandeId == _demandeId) {
                return i;
            }
        }
        revert("Transaction not found");
    }

    function findTransactionByDevis(uint256 _devisId) internal view returns (uint256) {
        for (uint256 i = 1; i <= transactionCounter; i++) {
            if (transactions[i].devisId == _devisId) {
                return i;
            }
        }
        revert("Transaction not found");
    }

    function findTransactionByCommande(uint256 _commandeId) internal view returns (uint256) {
        for (uint256 i = 1; i <= transactionCounter; i++) {
            if (transactions[i].commandeId == _commandeId) {
                return i;
            }
        }
        revert("Transaction not found");
    }

    function findTransactionByLivraison(uint256 _livraisonId) internal view returns (uint256) {
        for (uint256 i = 1; i <= transactionCounter; i++) {
            if (transactions[i].livraisonId == _livraisonId) {
                return i;
            }
        }
        revert("Transaction not found");
    }

    function findTransactionByFacture(uint256 _factureId) internal view returns (uint256) {
        for (uint256 i = 1; i <= transactionCounter; i++) {
            if (transactions[i].factureId == _factureId) {
                return i;
            }
        }
        revert("Transaction not found");
    }

    // View functions
    function getUserDocuments(address _user) external view returns (uint256[] memory) {
        return userDocuments[_user];
    }

    function getUserTransactions(address _user) external view returns (uint256[] memory) {
        return userTransactions[_user];
    }

    function getDocument(uint256 _docId) external view returns (Document memory) {
        require(_docId > 0 && _docId <= documentCounter, "Invalid document ID");
        return documents[_docId];
    }

    function getTransaction(uint256 _transactionId) external view returns (BusinessTransaction memory) {
        require(_transactionId > 0 && _transactionId <= transactionCounter, "Invalid transaction ID");
        return transactions[_transactionId];
    }
}
