import express from 'express';
import {
  getAllPassengers,
  getPassengerById,
  getPassengersByFlight,
  createPassenger,
  updatePassenger,
  deletePassenger,
  generateEditLink,
  validateEditLink,
  confirmPassenger
} from '../Controllers/passenger.controller.js';

const router = express.Router();

// CRUD routes
router.get('/by-flight', getPassengersByFlight);
router.get('/', getAllPassengers);
router.get('/:id', getPassengerById);
router.post('/', createPassenger);
router.put('/:id', updatePassenger);
router.delete('/:id', deletePassenger);

// Edit link generation route
router.post('/:id/generate-link', generateEditLink);

// Confirmation route
router.patch('/:id/confirm', confirmPassenger);

export default router;

