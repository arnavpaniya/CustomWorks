const { z } = require('zod');

const paymentVerificationSchema = z.object({
  razorpay_payment_id: z.string().regex(/^pay_[A-Za-z0-9]+$/).optional(),
  razorpay_order_id: z.string().regex(/^order_[A-Za-z0-9]+$/).optional(),
  razorpay_signature: z.string().regex(/^[a-fA-F0-9]{64}$/).optional()
}).strict().superRefine((value, context) => {
  const supplied = ['razorpay_payment_id', 'razorpay_order_id', 'razorpay_signature'].filter(key => value[key] !== undefined).length;
  if (supplied !== 0 && supplied !== 3) context.addIssue({ code: 'custom', message: 'Payment verification fields must be supplied together' });
});

module.exports = { paymentVerificationSchema };
