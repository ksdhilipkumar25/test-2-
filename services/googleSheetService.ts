import { Order, User } from '../types';

/**
 * ============================================================================
 * GOOGLE SHEETS INTEGRATION INSTRUCTIONS FOR THE OWNER
 * ============================================================================
 * 
 * To enable saving orders to your Google Sheet automatically:
 * 
 * 1. Create a new Google Sheet (e.g., "Sanju Medical Orders").
 * 2. Click "Extensions" > "Apps Script" in the top menu.
 * 3. Delete any code in the script editor and paste the following code:
 * 
 *    function doPost(e) {
 *      var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
 *      var data = e.parameter;
 *      
 *      // Create headers if the sheet is empty
 *      if (sheet.getLastRow() === 0) {
 *        sheet.appendRow(["Order ID", "Date", "Customer Name", "Email", "Items", "Total", "Status"]);
 *      }
 *      
 *      // Append the new order
 *      sheet.appendRow([
 *        data.orderId,
 *        data.date,
 *        data.customerName,
 *        data.customerEmail,
 *        data.items,
 *        data.total,
 *        data.status
 *      ]);
 *      
 *      return ContentService.createTextOutput("Success");
 *    }
 * 
 * 4. Click "Deploy" (blue button) > "New deployment".
 * 5. Click the "Select type" gear icon > "Web app".
 * 6. Set Description: "Order Logger".
 * 7. Set Execute as: "Me" (your email).
 * 8. Set Who has access: "Anyone" (CRITICAL: This allows the app to write to the sheet).
 * 9. Click "Deploy".
 * 10. Copy the "Web app URL" generated.
 * 11. Paste that URL into the variable `GOOGLE_SCRIPT_URL` below.
 * ============================================================================
 */

// PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL HERE
const GOOGLE_SCRIPT_URL = ''; 

export const submitOrderToSheet = async (order: Order, user: User) => {
  // If the URL hasn't been set by the owner yet, simply log and return.
  if (!GOOGLE_SCRIPT_URL) {
    console.log('Google Sheet logging skipped: GOOGLE_SCRIPT_URL is not set in services/googleSheetService.ts');
    return;
  }

  try {
    // Create a friendly string summary of the items (e.g., "Aspirin (x2), Bandages (x1)")
    const itemsSummary = order.items
      .map(item => `${item.name} (Qty: ${item.quantity})`)
      .join('; ');

    // Use FormData to send data as if it were a standard HTML form submission
    // This format is easily read by the Google Apps Script doPost(e) function
    const formData = new FormData();
    formData.append('orderId', order.id);
    formData.append('date', new Date(order.date).toLocaleString());
    formData.append('customerName', user.name);
    formData.append('customerEmail', user.email);
    formData.append('items', itemsSummary);
    formData.append('total', order.total.toFixed(2));
    formData.append('status', order.status);

    // Send the POST request to the Google Script
    // mode: 'no-cors' is required when calling Google Scripts from a browser client
    await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      body: formData,
      mode: 'no-cors', 
    });

    console.log(`Order ${order.id} successfully sent to Google Sheet.`);
  } catch (error) {
    // We catch errors so the user experience isn't interrupted if the logging fails
    console.error('Failed to log order to Google Sheet:', error);
  }
};
