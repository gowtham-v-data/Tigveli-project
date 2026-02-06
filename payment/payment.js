// ===============================
// Tigveli – Payment Frontend JS
// Handles fund + months + n8n webhook
// ===============================

// -------------------------------
// Airtable Configuration
// -------------------------------
const AIRTABLE_API_KEY = 'YOUR_AIRTABLE_API_KEY_HERE';
const AIRTABLE_BASE_ID = 'appPjrGLph0617HyE';
const AIRTABLE_TABLE_ID = 'tblvNnGhCIC9EeXoL';

// -------------------------------
// Wait for DOM to load before initializing
// -------------------------------
document.addEventListener('DOMContentLoaded', function() {
  console.log('Payment page loaded, initializing payment functionality...');
  
  // Note: Language switcher is now handled in the HTML file
  
  // Clear any welcome messages or notifications that might be cached
  const welcomeElements = document.querySelectorAll('[class*="welcome"], [id*="welcome"], [class*="message"], [id*="message"], [class*="notification"], [id*="notification"]');
  welcomeElements.forEach(element => {
    element.style.display = 'none';
    element.innerHTML = '';
  });
  
  // Clear any potential welcome messages in status or main content areas
  document.querySelectorAll('p, div, span').forEach(element => {
    if (element.textContent && element.textContent.includes('Welcome') && element.textContent.includes('Registration successful')) {
      element.style.display = 'none';
      element.innerHTML = '';
    }
  });
  
  // Get DOM elements
  const form = document.getElementById("payForm");
  const priceEl = document.getElementById("price");
  const statusText = document.getElementById("status");
  const fundInput = document.getElementById("fund");
  
  // Check if all required elements exist
  if (!form || !priceEl || !statusText || !fundInput) {
    console.error('Required form elements not found:', {
      form: !!form,
      priceEl: !!priceEl,
      statusText: !!statusText,
      fundInput: !!fundInput
    });
    return;
  }

  console.log('All form elements found, setting up handlers...');

  // Auto-populate form fields from localStorage and URL
  const newUserEmail = localStorage.getItem('newUserEmail');
  const newUserFirstName = localStorage.getItem('newUserFirstName');
  const newUserLastName = localStorage.getItem('newUserLastName');
  
  // Clear any welcome-related localStorage items that might trigger welcome messages
  localStorage.removeItem('showWelcomeMessage');
  localStorage.removeItem('welcomeMessage');
  localStorage.removeItem('registrationComplete');
  localStorage.removeItem('userRegistered');
  localStorage.removeItem('newRegistration');
  
  // Get plan from URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const plan = urlParams.get('ref') || urlParams.get('plan');
  const amount = urlParams.get('amount');
  
  console.log('Plan detection:', { plan, amount, url: window.location.href });
  
  // Set amount based on plan or URL parameter
  let planAmount = 100; // default starter
  if (amount && !isNaN(Number(amount))) {
    planAmount = Number(amount);
    console.log('Using amount from URL:', planAmount);
  } else if (plan === 'professional') {
    planAmount = 200;
    console.log('Detected professional plan, setting amount to 200');
  } else if (plan === 'starter') {
    planAmount = 100;
    console.log('Detected starter plan, setting amount to 100');
  } else {
    console.log('No plan detected, using default amount:', planAmount);
  }
  
  console.log('Final plan amount:', planAmount);
  
  // Auto-populate email if available
  if (newUserEmail) {
    const emailInput = document.getElementById('email');
    if (emailInput) {
      emailInput.value = newUserEmail;
      console.log('Auto-populated email:', newUserEmail);
    }
  }
  
  // Auto-populate name if available
  if (newUserFirstName || newUserLastName) {
    const nameInput = document.getElementById('name');
    if (nameInput) {
      const fullName = `${newUserFirstName || ''} ${newUserLastName || ''}`.trim();
      if (fullName) {
        nameInput.value = fullName;
        console.log('Auto-populated name:', fullName);
      }
    }
  }

  // Check for payment completion on page load - redirect to dedicated success page
  if (urlParams.get('payment') === 'success' || urlParams.get('success') === 'true') {
    window.location.href = '../payment-success.html';
    return;
  }

  // -------------------------------
  // Store creditor data in Airtable after payment success
  // -------------------------------
  async function createCreditorRecord(creditorData) {
    console.log('Creating Airtable creditor record with data:', creditorData);
    
    try {
      const requestBody = {
        records: [{
          fields: {
            'Creditor Name': `${creditorData.firstName} ${creditorData.lastName}`.trim() || creditorData.email,
            'First Name': creditorData.firstName,
            'Last Name': creditorData.lastName,
            'Email': creditorData.email
          }
        }]
      };

      console.log('Airtable request body:', JSON.stringify(requestBody, null, 2));

      const response = await fetch(`https://api.airtable.com/v0/${window.AIRTABLE_CONFIG.BASE_ID}/${window.AIRTABLE_CONFIG.TABLES.CREDITORS}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${window.AIRTABLE_CONFIG.API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      const responseText = await response.text();
      console.log('Airtable response status:', response.status);
      console.log('Airtable response text:', responseText);

      if (!response.ok) {
        throw new Error(`Airtable API error: ${response.status} - ${responseText}`);
      }

      const result = JSON.parse(responseText);
      console.log('✅ Creditor record created successfully:', result.records[0].id);
      return result;
    } catch (error) {
      console.error('❌ Failed to create creditor record:', error);
      throw error;
    }
  }

  // -------------------------------
  // Handle successful payment return
  // -------------------------------
  async function handlePaymentSuccess() {
    if (statusText) {
      statusText.textContent = "Payment successful! Creating your account...";
      statusText.style.color = "#10b981";
    }

    try {
      // Get stored payment data
      const paymentData = JSON.parse(localStorage.getItem('paymentData') || '{}');
      
      if (!paymentData.email) {
        throw new Error('Payment data not found');
      }

      // Create creditor record now that payment is completed
      const nameParts = paymentData.name.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      
      const creditorData = {
        firstName: firstName,
        lastName: lastName,
        email: paymentData.email
      };

      await createCreditorRecord(creditorData);
      
      if (statusText) {
        statusText.textContent = "✅ Payment completed! Account created successfully. Redirecting...";
      }

      // Clean up stored data
      localStorage.removeItem('paymentData');
      localStorage.removeItem('newUserEmail');
      localStorage.removeItem('newUserFirstName');
      localStorage.removeItem('newUserLastName');

      // Redirect to dashboard after successful account creation
      setTimeout(() => {
        window.location.href = '../secure-dashboard.html';
      }, 3000);

    } catch (error) {
      console.error('Error processing payment completion:', error);
      if (statusText) {
        statusText.textContent = `❌ Error creating account: ${error.message}`;
        statusText.style.color = "#ef4444";
      }
    }
  }

  // -------------------------------
  // Live total calculation (monthly payment)
  // -------------------------------
  function updateTotal() {
    const fund = Number(fundInput.value || 0);
    priceEl.textContent = fund;
  }

  // Add event listener for fund input
  fundInput.addEventListener("input", updateTotal);

  // Set the amount in both input and price display AFTER updateTotal function is defined
  fundInput.value = planAmount;
  priceEl.textContent = planAmount;

  // -------------------------------
  // Handle form submit
  // -------------------------------
  console.log('Setting up form submit handler...');
  
  form.addEventListener("submit", async (e) => {
    console.log('Form submitted!');
    e.preventDefault();

    // Show enhanced loading state
    if (statusText) {
      statusText.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: center; gap: 10px; flex-direction: column;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 20px; height: 20px; border: 2px solid #10b981; border-top: 2px solid transparent; border-radius: 50%; animation: spin 1s linear infinite;"></div>
            <span>Transferring your details to secure gateway...</span>
          </div>
          <small style="color: #22c55e; margin-top: 5px;">✅ No need to re-enter your information!</small>
        </div>
      `;
      statusText.style.color = "#10b981";
    }

    // Disable the form button
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Transferring Data...';
    }

    const payload = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      fund: Number(fundInput.value),
      months: 1
    };

    console.log('Payment payload:', payload);

    try {
      console.log('🔄 Calling webhook:', "https://n8n.crowdwisdomtrading.com/webhook/invoice4u-payment");
      
      const response = await fetch(
        "https://n8n.crowdwisdomtrading.com/webhook/invoice4u-payment",
        {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "User-Agent": "Tigveli-Payment/1.0"
          },
          body: JSON.stringify(payload)
        }
      );

      console.log('✅ Webhook response received - Status:', response.status);
      console.log('📋 Response headers:', Object.fromEntries(response.headers));

      const rawText = await response.text();
      console.log('📄 Raw webhook response:', rawText);

      if (!response.ok) {
        throw new Error(`Webhook returned error ${response.status}: ${rawText}`);
      }

      if (!rawText) {
        throw new Error("Empty response from webhook");
      }

      // --------------------------------
      // Normalize response
      // --------------------------------
      let redirectUrl = null;
      const cleanedText = rawText.trim().replace(/^=/, "");

      // Case 1: Plain text URL
      if (cleanedText.startsWith("http")) {
        redirectUrl = cleanedText;
      } 
      // Case 2: JSON response
      else {
        let data;
        try {
          data = JSON.parse(cleanedText);
        } catch {
          throw new Error("Invalid JSON returned by webhook");
        }

        if (data.redirectUrl) {
          redirectUrl = String(data.redirectUrl).replace(/^=/, "");
        }
      }

      if (!redirectUrl || !redirectUrl.startsWith("http")) {
        throw new Error("Valid redirect URL not found");
      }

      // --------------------------------
      // Store payment data for later use when payment is completed
      // --------------------------------
      localStorage.setItem('paymentData', JSON.stringify({
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        fund: payload.fund,
        months: payload.months
      }));

      // Add return URL and user data parameters to pre-populate external form
      const returnUrl = encodeURIComponent(window.location.origin + '/return.html');
      
      // Convert USD to ILS for UPay (approximate rate: 1 USD = 3.7 ILS)
      const amountInILS = Math.round(payload.fund * 3.7);
      
      const userParams = new URLSearchParams({
        return_url: returnUrl,
        customer_name: payload.name,
        customer_email: payload.email,
        customer_phone: payload.phone,
        amount: amountInILS, // Send amount in ILS
        currency: 'ILS',
        description: `Tigveli Subscription - ${payload.fund} USD (${amountInILS} ILS)/month`
      });
      
      const finalRedirectUrl = redirectUrl.includes('?') 
        ? `${redirectUrl}&${userParams.toString()}`
        : `${redirectUrl}?${userParams.toString()}`;

      console.log('🔍 Payment Parameters being sent to UPay:');
      console.log('Base UPay URL:', redirectUrl);
      console.log('Original amount (USD):', payload.fund);
      console.log('Converted amount (ILS):', amountInILS);
      console.log('Parameters:', {
        return_url: returnUrl,
        customer_name: payload.name,
        customer_email: payload.email,
        customer_phone: payload.phone,
        amount: amountInILS,
        currency: 'ILS',
        description: `Tigveli Subscription - ${payload.fund} USD (${amountInILS} ILS)/month`
      });
      console.log('Final UPay URL:', finalRedirectUrl);

      // --------------------------------
      // Redirect user to payment processor with pre-populated data
      // --------------------------------
      window.location.href = finalRedirectUrl;

    } catch (err) {
      console.error("❌ Payment Error:", err);
      
      // Show detailed error information
      if (statusText) {
        statusText.innerHTML = `
          <div style="color: #ef4444; text-align: center;">
            <p><strong>Payment initiation failed</strong></p>
            <p style="font-size: 12px; margin-top: 10px;">Error: ${err.message}</p>
            <div style="margin-top: 15px;">
              <button onclick="location.reload()" style="padding: 8px 16px; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer;">
                Try Again
              </button>
            </div>
            <div style="margin-top: 10px; padding: 10px; background: rgba(251, 191, 36, 0.1); border-radius: 6px;">
              <p style="color: #f59e0b; font-size: 12px;">
                💡 If the issue persists, please contact support with your details.
              </p>
            </div>
          </div>
        `;
      }
      
      // Re-enable the button
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-credit-card"></i> <span data-key="proceedPayment">Proceed to Secure Payment</span>';
      }
    }
  });

  console.log('Payment system initialized successfully');
  
  // Test Airtable connection on page load
  testAirtableConnection();
});

// Test Airtable connection
async function testAirtableConnection() {
  console.log('🧪 Testing Airtable connection...');
  try {
    const response = await fetch(`https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_ID}?maxRecords=1`, {
      headers: {
        'Authorization': `Bearer ${AIRTABLE_API_KEY}`
      }
    });
    
    if (response.ok) {
      console.log('✅ Airtable connection successful');
    } else {
      console.error('❌ Airtable connection failed:', response.status);
    }
  } catch (error) {
    console.error('❌ Airtable connection error:', error);
  }
}