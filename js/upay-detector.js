// UPay Return Detection Script
// Add this to pages that might receive UPay redirects

(function() {
    'use strict';
    
    // Check if this is a return from UPay
    function detectUPayReturn() {
        const referrer = document.referrer.toLowerCase();
        const currentUrl = window.location.href.toLowerCase();
        const hasPaymentData = localStorage.getItem('paymentData');
        
        console.log('UPay Detection - Referrer:', referrer);
        console.log('UPay Detection - Current URL:', currentUrl);
        console.log('UPay Detection - Has Payment Data:', !!hasPaymentData);
        
        // Check for UPay indicators
        if ((referrer.includes('upay.co.il') || currentUrl.includes('upay')) && hasPaymentData) {
            console.log('✅ UPay return detected! Redirecting to success page...');
            
            // Mark as returned from UPay
            localStorage.setItem('returnedFromUPay', 'true');
            
            // Show brief message before redirect
            if (document.body) {
                document.body.innerHTML = `
                    <div style="
                        position: fixed;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        z-index: 9999;
                        font-family: Arial, sans-serif;
                    ">
                        <div style="
                            background: white;
                            padding: 40px;
                            border-radius: 16px;
                            text-align: center;
                            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                        ">
                            <div style="
                                font-size: 40px;
                                color: #10b981;
                                margin-bottom: 20px;
                            ">✓</div>
                            <h2 style="
                                color: #1f2937;
                                margin-bottom: 10px;
                            ">Payment Successful!</h2>
                            <p style="
                                color: #6b7280;
                                margin-bottom: 20px;
                            ">Redirecting to complete your account setup...</p>
                            <div style="
                                width: 20px;
                                height: 20px;
                                border: 2px solid #e5e7eb;
                                border-top: 2px solid #10b981;
                                border-radius: 50%;
                                animation: spin 1s linear infinite;
                                margin: 0 auto;
                            "></div>
                            <style>
                                @keyframes spin {
                                    0% { transform: rotate(0deg); }
                                    100% { transform: rotate(360deg); }
                                }
                            </style>
                        </div>
                    </div>
                `;
            }
            
            // Redirect after short delay
            setTimeout(() => {
                window.location.href = '/payment-success.html';
            }, 2000);
            
            return true;
        }
        
        return false;
    }
    
    // Run detection when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', detectUPayReturn);
    } else {
        detectUPayReturn();
    }
    
})();