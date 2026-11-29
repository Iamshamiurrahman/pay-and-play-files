export const faqs=[
 {question:'How do I buy a product?',topic:'orders',answer:'Add a product to your cart or choose Buy now. Enter your name and WhatsApp number and email, then continue to payment. Your account is created automatically.'},
 {question:'How will I receive my order?',topic:'orders',answer:'After payment, open My orders and select your purchase. Your purchased email, password and login website are saved together with that order so you can copy them when you need them.',link:'/contact',linkLabel:'Get help with an order'},
 {question:'Can I use my existing email?',topic:'account',answer:'Use your email and WhatsApp number at checkout to find your 5xtools account. The purchased product may have a separate supplied login. Review its access details before you buy.',link:'/contact',linkLabel:'Ask about account access'},
 {question:'Which payment methods can I use?',topic:'payments',answer:'Choose bKash, Nagad or cards after entering your checkout details. Prices are shown in Bangladeshi Taka. Your receipt stays with the order.',link:'/contact',linkLabel:'Ask about a payment'},
 {question:'What if I need help with activation?',topic:'orders',answer:'Open your order and check the supplied login website and account details. Contact our team with your order number if you need a hand. Do not send your password in a support message.',link:'/contact',linkLabel:'Contact support'},
 {question:'Where can I find the refund terms?',topic:'payments',answer:'Read the refund policy and the product-specific access details before buying. If something is not working, contact support with your order number and a description of the issue.',link:'/refund-policy',linkLabel:'Read the refund policy'},
] as const;
export const firstQuestion=faqs[0].question;
