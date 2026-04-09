# Amadeus Outpayce Checkout Web SDK - Setup Guide

## Environment Variables

Add the following environment variables to your `backend/.env` file:

```env
# Amadeus Payment Configuration
AMADEUS_MERCHANT_ID=your_merchant_id_here
AMADEUS_ACCESS_TOKEN=your_access_token_here
AMADEUS_API_URL=https://api.payment.amadeus.com/payment/checkout-forms
```

### How to Get Your Credentials:

1. **Merchant ID**: Provided by Amadeus when you register for their payment service
2. **Access Token**: 
   - For UAT/Testing: Use the test token provided by Amadeus
   - For Production: Obtain via OAuth2 authentication (implement `getAmadeusAccessToken()` function)
3. **API URL**: 
   - UAT: `https://api-uat.payment.amadeus.com/payment/checkout-forms` (or as provided by Amadeus)
   - Production: `https://api.payment.amadeus.com/payment/checkout-forms`

## Backend Endpoints

### POST `/api/payment/initiate`
Initiates payment and returns Payment Page ID (PPID) from Amadeus.

**Request Body:**
```json
{
  "bookingId": "optional_booking_id",
  "amount": "605.01",
  "currency": "EUR"
}
```

**Response:**
```json
{
  "ppid": "payment_page_id_from_amadeus",
  "orderId": "ORDER_12345",
  "amount": "605.01",
  "currency": "EUR"
}
```

### POST `/api/payment/confirm`
Confirms payment after successful transaction.

**Request Body:**
```json
{
  "orderId": "ORDER_12345",
  "transactionId": "transaction_id_from_sdk",
  "ppid": "payment_page_id",
  "bookingId": "booking_id"
}
```

## Frontend Integration

The SDK is automatically loaded via `index.html` script tags. The `PaymentPage.jsx` component:

1. Calls `/api/payment/initiate` to get PPID
2. Initializes `AmadeusCheckout` SDK with the PPID
3. Renders payment form in `#payment-form-container` div
4. Handles success/error callbacks
5. Confirms payment via `/api/payment/confirm`

## SDK Configuration

Current configuration in `PaymentPage.jsx`:
- **Environment**: `uat` (change to `prd` for production)
- **Locale**: `en-GB`
- **MOP Selection**: Handled by SDK (`mopSelectionInSdk: true`)

## Testing

1. Ensure backend server is running
2. Ensure environment variables are set
3. Navigate to payment page with booking data
4. SDK should initialize and render payment form
5. Use test card numbers provided by Amadeus for testing

## Troubleshooting

- **SDK not loading**: Check browser console for script loading errors
- **PPID not received**: Check backend logs and verify Amadeus credentials
- **Payment form not rendering**: Ensure `#payment-form-container` div exists and SDK is initialized
- **CORS errors**: Ensure backend CORS is configured correctly

