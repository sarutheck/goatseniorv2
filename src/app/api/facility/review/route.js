import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req) {
  try {
    const formData = await req.formData();
    
    const listingId = formData.get('listingId');
    const reviewerName = formData.get('reviewerName');
    const reviewerEmail = formData.get('reviewerEmail');
    const commentTitle = formData.get('commentTitle');
    const commentBody = formData.get('commentBody');
    
    // Ratings
    const rating = parseInt(formData.get('rating')) || 5;
    const cleanlinessRating = parseInt(formData.get('cleanlinessRating')) || 5;
    const accuracyRating = parseInt(formData.get('accuracyRating')) || 5;
    const communicationRating = parseInt(formData.get('communicationRating')) || 5;
    const locationRating = parseInt(formData.get('locationRating')) || 5;
    const valueRating = parseInt(formData.get('valueRating')) || 5;

    if (!listingId || !reviewerName || !reviewerEmail || !commentTitle || !commentBody) {
      return new NextResponse('Bad Request: Missing required review fields', { status: 400 });
    }

    // Insert review
    await prisma.review.create({
      data: {
        listingId,
        reviewerName,
        reviewerEmail,
        rating,
        cleanlinessRating,
        accuracyRating,
        communicationRating,
        locationRating,
        valueRating,
        commentTitle,
        commentBody
      }
    });

    // Redirect user back to the facility page, focusing on reviews
    const referer = req.headers.get('referer');
    const redirectUrl = referer ? `${referer.split('#')[0]}#reviews` : `/facility/${listingId}`;
    
    return NextResponse.redirect(new URL(redirectUrl, req.url), 303);
  } catch (err) {
    console.error('Submit review API error:', err);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
