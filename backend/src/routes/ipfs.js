const router = require('express').Router()
const ipfsService = require('../services/ipfsService')
const auth = require('../middleware/auth')
const multer = require('multer')
const path = require('path')

// Configure multer for file uploads
const storage = multer.memoryStorage()
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv'
    ]
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Invalid file type. Only PDF, Excel, and CSV files are allowed.'))
    }
  }
})

// POST /api/ipfs/upload-json - Upload JSON data to IPFS
router.post('/upload-json', auth, async (req, res) => {
  try {
    const { data, name } = req.body

    if (!data) {
      return res.status(400).json({ error: 'Data is required' })
    }

    const result = await ipfsService.uploadJSON(data, name || `document_${Date.now()}`)

    res.json({
      success: true,
      ipfsHash: result.ipfsHash,
      pinSize: result.pinSize,
      timestamp: result.timestamp
    })
  } catch (error) {
    console.error('[IPFS Route] Error uploading JSON:', error)
    res.status(500).json({ error: error.message })
  }
})

// POST /api/ipfs/upload-file - Upload file to IPFS
router.post('/upload-file', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' })
    }

    const result = await ipfsService.uploadFileBuffer(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype
    )

    res.json({
      success: true,
      ipfsHash: result.ipfsHash,
      pinSize: result.pinSize,
      timestamp: result.timestamp,
      fileName: req.file.originalname,
      fileType: req.file.mimetype
    })
  } catch (error) {
    console.error('[IPFS Route] Error uploading file:', error)
    res.status(500).json({ error: error.message })
  }
})

// GET /api/ipfs/file/:hash - Get file from IPFS
router.get('/file/:hash', async (req, res) => {
  try {
    const { hash } = req.params
    const fileData = await ipfsService.getFile(hash)
    
    res.send(fileData)
  } catch (error) {
    console.error('[IPFS Route] Error getting file:', error)
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
