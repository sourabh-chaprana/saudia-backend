// Using native fetch (available in Node.js 18+)
// If you're using Node.js < 18, install 'node-fetch' or 'axios'

/**
 * Initiate Payment with Amadeus Outpayce Checkout
 * 
 * This function calls the Amadeus API to get a Payment Page ID (PPID)
 * which is then used by the frontend SDK to render the payment form.
 * 
 * @route POST /api/payment/initiate
 * @access Public (in production, add authentication middleware)
 */
export const initiatePayment = async (req, res) => {
  try {
    // Extract booking data from request body
    const { bookingId, amount, currency = 'EUR' } = req.body;

    // Validate required fields
    if (!amount) {
      return res.status(400).json({ 
        error: 'Amount is required' 
      });
    }

    // Generate a unique order ID (you can use bookingId or generate UUID)
    const orderId = bookingId || `ORDER_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Prepare the data Amadeus needs
    const paymentData = {
      merchant: {
        // IMPORTANT: Replace with your actual merchant ID from Amadeus
        // Store this in your .env file as AMADEUS_MERCHANT_ID
        merchantId: process.env.AMADEUS_MERCHANT_ID || "YOUR_MERCHANT_ID_FROM_AMADEUS"
      },
      transaction: {
        amount: amount.toString(), // Convert to string as required by Amadeus
        currency: currency // EUR, USD, etc.
      },
      order: {
        id: orderId // Your internal order/booking ID
      }
    };

    // Get Bearer Token (you need to implement token retrieval)
    // This could be from a token stored in env, or fetched from Amadeus auth endpoint
    const bearerToken = process.env.AMADEUS_ACCESS_TOKEN || await getAmadeusAccessToken();

    // Call Amadeus API to get the PPID
    // Note: Replace with actual Amadeus API URL
    // For UAT: https://api.payment.amadeus.com/payment/checkout-forms (or UAT equivalent)
    const amadeusApiUrl = process.env.AMADEUS_API_URL || 'https://api.payment.amadeus.com/payment/checkout-forms';

    const response = await fetch(amadeusApiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${bearerToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(paymentData)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Amadeus API error: ${response.status} ${response.statusText}`);
    }

    const responseData = await response.json();

    // Extract the PPID from the response
    const ppid = responseData.id;

    if (!ppid) {
      return res.status(500).json({ 
        error: 'Failed to get Payment Page ID from Amadeus' 
      });
    }

    // Send the PPID back to your React Frontend
    res.json({ 
      ppid: ppid,
      orderId: orderId,
      amount: amount,
      currency: currency
    });

  } catch (error) {
    console.error("Amadeus Payment Initiation Error:", error.message);
    
    // Return appropriate error response
    res.status(500).json({ 
      error: error.message || "Payment initiation failed"
    });
  }
};

/**
 * Helper function to get Amadeus Access Token
 * 
 * If you need to fetch a token dynamically, implement this function.
 * Otherwise, store the token in your .env file as AMADEUS_ACCESS_TOKEN
 * 
 * @returns {Promise<string>} Bearer token
 */
const getAmadeusAccessToken = async () => {
  // TODO: Implement token retrieval logic if needed
  // Example: Call Amadeus OAuth endpoint to get token
  // const tokenResponse = await axios.post('https://api.amadeus.com/v1/security/oauth2/token', {...});
  // return tokenResponse.data.access_token;
  
  // For now, return from env or throw error
  if (!process.env.AMADEUS_ACCESS_TOKEN) {
    throw new Error('AMADEUS_ACCESS_TOKEN not found in environment variables');
  }
  return process.env.AMADEUS_ACCESS_TOKEN;
};

/**
 * Confirm Payment (Optional)
 * 
 * This endpoint can be called after successful payment to confirm the order
 * 
 * @route POST /api/payment/confirm
 * @access Public (in production, add authentication middleware)
 */
export const confirmPayment = async (req, res) => {
  try {
    const { orderId, transactionId, ppid } = req.body;

    // TODO: Update your database with payment confirmation
    // Example: Update booking status to 'paid'
    
    res.json({ 
      success: true,
      message: 'Payment confirmed successfully',
      orderId: orderId,
      transactionId: transactionId
    });

  } catch (error) {
    console.error("Payment Confirmation Error:", error);
    res.status(500).json({ 
      error: "Payment confirmation failed" 
    });
  }
};

