import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const formData = await req.formData();
    
    const listingId = formData.get('listingId');
    const name = formData.get('name');
    const email = formData.get('email');
    const phone = formData.get('phone');
    const note = formData.get('note');

    if (!listingId || !name || !email || !phone || !note) {
      return new NextResponse('Bad Request: Missing required enquiry fields', { status: 400 });
    }

    // Process enquiry (log to server console as mock SMTP delivery)
    console.log(`\n======================================================`);
    console.log(`NEW DIRECT INQUIRY RECEIVED FOR LISTING ID: ${listingId}`);
    console.log(`From: ${name} (${email})`);
    console.log(`Phone: ${phone}`);
    console.log(`Message: "${note}"`);
    console.log(`======================================================\n`);

    // Redirect user back with success query flag
    const referer = req.headers.get('referer');
    const baseUrl = referer ? referer.split('?')[0] : `/facility/${listingId}`;
    const redirectUrl = `${baseUrl}?enquiry=success`;
    
    return NextResponse.redirect(new URL(redirectUrl, req.url), 303);
  } catch (err) {
    console.error('Submit inquiry API error:', err);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
