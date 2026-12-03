import { Router } from 'express';
import { createInquiry, listInquiries, updateInquiry, deleteInquiry } from '../controllers/inquiryController.js';
import { protect, allow } from '../middleware/auth.js';
const router = Router();
router.post('/', createInquiry);                                   // public (website form)
router.get('/', protect, allow('admin', 'warden'), listInquiries);
router.patch('/:id/status', protect, allow('admin', 'warden'), updateInquiry);
router.delete('/:id', protect, allow('admin', 'warden'), deleteInquiry);
export default router;
