const express = require('express');
const router = express.Router();
const AccessRequest = require('../models/AccessRequest');
const { auth, authorize } = require('../middleware/auth');

router.get('/csv', auth, authorize('APPROVER'), async (req, res) => {
    console.log(`Export requested by user: ${req.user.username || req.user.id}`);
    try {
        const requests = await AccessRequest.find().populate('requester', 'username').sort({ createdAt: -1 });

        // Define CSV headers
        let csv = 'Request ID,User,Reason,Status,Created At,Processed At,Comments\n';

        // Add data rows
        requests.forEach(req => {
            const row = [
                req._id,
                req.requester?.username || 'Unknown',
                `"${req.reason.replace(/"/g, '""')}"`, // Escape quotes and wrap in quotes
                req.status,
                req.createdAt.toISOString(),
                req.status !== 'PENDING' ? req.updatedAt.toISOString() : 'N/A',
                `"${(req.comments || '').replace(/"/g, '""')}"`
            ].join(',');
            csv += row + '\n';
        });

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=access_requests.csv');
        res.status(200).send(csv);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
