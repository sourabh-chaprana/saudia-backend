import express from 'express';
import {
  initiatePayment,
  confirmPayment
} from '../Controllers/payment.controller.js';

const router = express.Router();

// Initiate payment - get PPID from Amadeus
router.post('/initiate', initiatePayment);

// Confirm payment after successful transaction
router.post('/confirm', confirmPayment);

export default router;

