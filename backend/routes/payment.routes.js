import express from 'express';
import { createOrder, verifyPayment } from '../controllers/payment.controller.js';
import { verifyUser } from '../middleware/auth.middleware.js';

const paymentRoutes = express.Router();

paymentRoutes.post('/create-order', verifyUser, createOrder);
paymentRoutes.post('/verify-payment', verifyUser, verifyPayment);

export default paymentRoutes;