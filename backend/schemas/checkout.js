const { z } = require('zod');

const checkoutSchema = z.object({
  items: z.array(z.object({
    productId: z.string().min(1).max(50),
    variant: z.string().min(1).max(100).optional(),
    options: z.record(z.string(), z.unknown()).default({}),
    quantity: z.number().int().positive().max(100000),
    customizationRefs: z.array(z.string().uuid()).max(20).default([]),
    customSummary: z.string().max(5000).optional(),
    designPreviewUrl: z.string().max(1000).optional()
  }).strict()).min(1).max(50),
  address: z.object({
    name: z.string().trim().min(1).max(120),
    phone: z.string().trim().min(7).max(25),
    line1: z.string().trim().min(1).max(250),
    line2: z.string().trim().max(250).default(''),
    city: z.string().trim().min(1).max(100),
    state: z.string().trim().min(1).max(100),
    pincode: z.string().trim().regex(/^\d{6}$/),
    companyName: z.string().trim().max(150).optional().default(''),
    gstin: z.string().trim().max(20).optional().default('')
  }).strict(),
  shippingMethod: z.string().trim().min(1).max(100).optional(),
  paymentMethod: z.literal('ONLINE').default('ONLINE')
}).strict();

module.exports = { checkoutSchema };
