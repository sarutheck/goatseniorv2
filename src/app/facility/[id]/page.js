import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { Star, MapPin, Phone, Mail, Globe, Check, X, Shield, Calendar, Compass, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function FacilityDetail({ params }) {
  // Resolve params
  const { id } = await params;

  const listing = await prisma.listing.findUnique({
    where: { id },
    include: {
      rooms: {
        include: {
          availabilities: true
        }
      },
      facilities: true,
      services: true,
      rules: true,
      nearby: true,
      serviceItems: true,
      reviews: {
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!listing) {
    notFound();
  }

  // Calculate review averages
  const reviewCount = listing.reviews.length;
  let avgRating = 0;
  let avgCleanliness = 0;
  let avgAccuracy = 0;
  let avgCommunication = 0;
  let avgLocation = 0;
  let avgValue = 0;

  if (reviewCount > 0) {
    avgRating = (listing.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1);
    avgCleanliness = (listing.reviews.reduce((sum, r) => sum + r.cleanlinessRating, 0) / reviewCount).toFixed(1);
    avgAccuracy = (listing.reviews.reduce((sum, r) => sum + r.accuracyRating, 0) / reviewCount).toFixed(1);
    avgCommunication = (listing.reviews.reduce((sum, r) => sum + r.communicationRating, 0) / reviewCount).toFixed(1);
    avgLocation = (listing.reviews.reduce((sum, r) => sum + r.locationRating, 0) / reviewCount).toFixed(1);
    avgValue = (listing.reviews.reduce((sum, r) => sum + r.valueRating, 0) / reviewCount).toFixed(1);
  }

  const gallery = listing.galleryUrls ? JSON.parse(listing.galleryUrls) : [];

  return (
    <div style={styles.page}>
      <Header />

      {/* Leaderboard Ad Placeholder */}
      <div className="container">
        <div className="ad-banner ad-leaderboard" style={{ margin: '1rem auto' }}>
          <span>Leaderboard Banner Ad Slot</span>
        </div>
      </div>

      <main className="container" style={styles.main}>
        {/* Title Header */}
        <section style={styles.headerSection}>
          <div style={styles.headerLeft}>
            <div style={styles.titleRow}>
              <h1 style={styles.title}>{listing.title}</h1>
              {listing.isMapsVerified && (
                <span className="badge badge-verified">
                  <Shield size={12} /> Maps Verified
                </span>
              )}
            </div>
            <div style={styles.subHeader}>
              {reviewCount > 0 ? (
                <div style={styles.ratingRow}>
                  <div style={styles.stars}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        fill={i < Math.round(avgRating) ? 'var(--rating-star)' : 'none'}
                        color={i < Math.round(avgRating) ? 'var(--rating-star)' : 'var(--muted)'}
                      />
                    ))}
                  </div>
                  <span style={styles.ratingText}>{avgRating} / 5 ({reviewCount} reviews)</span>
                </div>
              ) : (
                <span style={styles.ratingText}>No reviews yet</span>
              )}
              <span style={styles.dot}>&bull;</span>
              <div style={styles.addressRow}>
                <MapPin size={16} />
                <span>{listing.address}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Masonry Image Gallery */}
        <section style={styles.gallerySection}>
          {gallery.length > 0 ? (
            <div style={styles.masonryGrid}>
              {gallery.slice(0, 4).map((img, i) => (
                <div key={i} style={{ ...styles.galleryImageContainer, gridArea: `img${i+1}` }}>
                  <img src={img} alt={`Gallery Image ${i+1}`} style={styles.galleryImage} />
                </div>
              ))}
            </div>
          ) : (
            <div style={styles.noImages}>No images uploaded for this listing</div>
          )}
        </section>

        {/* Details and Sidebar Grid */}
        <div style={styles.detailsLayout}>
          
          {/* Main Info Column */}
          <div style={styles.infoColumn}>
            
            {/* Description */}
            <section style={styles.sectionCard}>
              <h2 style={styles.sectionTitle}>About this community</h2>
              <p style={styles.descriptionParagraph}>{listing.description}</p>
            </section>

            {/* Tabular Attributes Sections */}
            
            {/* Facilities / Amenities */}
            {listing.facilities.length > 0 && (
              <section style={styles.sectionCard}>
                <h2 style={styles.sectionTitle}>Facilities & Amenities</h2>
                <div style={styles.attributesGrid}>
                  {listing.facilities.map((fac) => (
                    <div key={fac.id} style={styles.attributeItem}>
                      <span style={styles.iconBullet}><Check size={14} /></span>
                      <span style={styles.attributeLabel}>{fac.facilityName}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Services */}
            {listing.services.length > 0 && (
              <section style={styles.sectionCard}>
                <h2 style={styles.sectionTitle}>Included Care & Services</h2>
                <div style={styles.attributesGrid}>
                  {listing.services.map((ser) => (
                    <div key={ser.id} style={styles.attributeItem}>
                      <span style={{ ...styles.iconBullet, color: 'var(--success)' }}><Check size={14} /></span>
                      <div>
                        <span style={styles.attributeLabel}>{ser.serviceName}</span>
                        <span style={styles.attributeSub}>{ser.category}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Rules (Real Estate Only) */}
            {listing.listingType === 'REAL_ESTATE' && listing.rules.length > 0 && (
              <section style={styles.sectionCard}>
                <h2 style={styles.sectionTitle}>House Rules</h2>
                <div style={styles.attributesGrid}>
                  {listing.rules.map((rule) => {
                    let displayName = rule.ruleName;
                    if (displayName && displayName.toLowerCase().includes('allowed')) {
                      displayName = rule.allowed 
                        ? displayName.replace(/allowed/i, 'Allowed')
                        : displayName.replace(/allowed/i, 'Not Allowed');
                    }
                    return (
                      <div key={rule.id} style={styles.attributeItem}>
                        {rule.allowed ? (
                          <span style={{ ...styles.iconBullet, color: 'var(--success)' }}><Check size={14} /></span>
                        ) : (
                          <span style={{ ...styles.iconBullet, color: 'var(--primary)' }}><X size={14} /></span>
                        )}
                        <span style={styles.attributeLabel}>{displayName}</span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Nearby (Real Estate Only) */}
            {listing.listingType === 'REAL_ESTATE' && listing.nearby.length > 0 && (
              <section style={styles.sectionCard}>
                <h2 style={styles.sectionTitle}>Nearby Locations</h2>
                <div style={styles.attributesGrid}>
                  {listing.nearby.map((near) => (
                    <div key={near.id} style={styles.attributeItem}>
                      <span style={styles.iconBullet}>
                        {near.placeType === 'Transportation' ? <Compass size={14} /> : <ShoppingBag size={14} />}
                      </span>
                      <div>
                        <span style={styles.attributeLabel}>{near.placeName}</span>
                        <span style={styles.attributeSub}>{near.placeType} &bull; {near.distanceKm} km away</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Rooms Specifications & Calendar Availability (Real Estate Only) */}
            {listing.listingType === 'REAL_ESTATE' && (
              <section style={styles.sectionCard}>
                <h2 style={styles.sectionTitle}>Available Rooms & Living Spaces</h2>
                <div style={styles.roomsList}>
                  {listing.rooms.map((room) => {
                    const availability = room.availabilities[0];
                    return (
                      <div key={room.id} style={styles.roomCard}>
                        <div style={styles.roomLeft}>
                          {room.imageUrl && <img src={room.imageUrl} alt={room.name} style={styles.roomImage} />}
                          <div style={styles.roomSpecs}>
                            <h3 style={styles.roomTitle}>{room.name}</h3>
                            <p style={styles.roomDetail}>Specs: {room.squareFootage} sqft &bull; {room.beds} Beds</p>
                            {availability && (
                              <p style={styles.availabilityDate}>
                                <Calendar size={12} />
                                Available From: {new Date(availability.availableFrom).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                        <div style={styles.roomRight}>
                          <div style={styles.roomPrice}>
                            <span style={styles.priceVal}>₹{room.basePrice}</span>
                            <span style={styles.priceLabel}>/day</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Service Pricing Menu (Home Services Only) */}
            {listing.listingType === 'HOME_SERVICE' && (
              <section style={styles.sectionCard}>
                <h2 style={styles.sectionTitle}>Services & Rates Menu</h2>
                <div style={styles.roomsList}>
                  {listing.serviceItems.length === 0 ? (
                    <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>Rates are available on enquiry.</p>
                  ) : (
                    listing.serviceItems.map((item) => (
                      <div key={item.id} style={styles.roomCard}>
                        <div style={styles.roomLeft}>
                          <div style={styles.roomSpecs}>
                            <h3 style={styles.roomTitle}>{item.name}</h3>
                            <p style={styles.roomDetail}>Category: {item.category || 'Care'}</p>
                          </div>
                        </div>
                        <div style={styles.roomRight}>
                          <div style={styles.roomPrice}>
                            <span style={styles.priceVal}>₹{item.price}</span>
                            <span style={styles.priceLabel}>/{item.unit || 'session'}</span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            )}

            {/* Curated External Media Links (Media Only) */}
            {listing.listingType === 'MEDIA' && (
              <section style={styles.sectionCard}>
                <h2 style={styles.sectionTitle}>Curated Media Resource</h2>
                <div style={styles.sectionCard} style={{ textAlign: 'center', padding: '2rem', backgroundColor: 'rgba(0,0,0,0.2)', border: '1px dashed var(--border)' }}>
                  <p style={{ marginBottom: '1.5rem', color: 'var(--muted)', fontSize: '0.9375rem', lineHeight: '1.6' }}>
                    This is a curated external media resource (video, podcast, or educational guide) compiled specifically for senior citizens.
                  </p>
                  {listing.mediaUrl ? (
                    <a
                      href={listing.mediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover-lift"
                      style={{
                        display: 'inline-block',
                        backgroundColor: 'var(--primary)',
                        color: '#ffffff',
                        padding: '0.75rem 2rem',
                        borderRadius: 'var(--radius-md)',
                        textDecoration: 'none',
                        fontWeight: '700',
                        fontSize: '0.9375rem',
                        boxShadow: 'var(--shadow-md)',
                      }}
                    >
                      Open Curated Resource &rarr;
                    </a>
                  ) : (
                    <span style={{ color: 'var(--primary)', fontWeight: '600' }}>No external URL link configured for this post.</span>
                  )}
                </div>
              </section>
            )}

            {/* Reviews Section */}
            <section style={styles.sectionCard} id="reviews">
              <h2 style={styles.sectionTitle}>User Reviews</h2>
              <div style={styles.reviewsWrapper}>
                {reviewCount > 0 ? (
                  <div style={styles.reviewsRatingGrid}>
                    <div style={styles.reviewsAvgSummary}>
                      <div style={{ fontSize: '3rem', fontWeight: '700', color: 'var(--primary)' }}>{avgRating}</div>
                      <div style={styles.stars}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            fill={i < Math.round(avgRating) ? 'var(--rating-star)' : 'none'}
                            color={i < Math.round(avgRating) ? 'var(--rating-star)' : 'var(--muted)'}
                          />
                        ))}
                      </div>
                      <span style={{ fontSize: '0.8125rem', color: 'var(--muted)', marginTop: '0.5rem' }}>
                        Based on {reviewCount} reviews
                      </span>
                    </div>

                    <div style={styles.reviewsProgress}>
                      {[
                        { label: 'Cleanliness', score: avgCleanliness },
                        { label: 'Accuracy', score: avgAccuracy },
                        { label: 'Communication', score: avgCommunication },
                        { label: 'Location', score: avgLocation },
                        { label: 'Value', score: avgValue }
                      ].map((item, i) => (
                        <div key={i} style={styles.progressRow}>
                          <span style={styles.progressLabel}>{item.label}</span>
                          <div style={styles.progressBarWrapper}>
                            <div style={{ ...styles.progressBarFill, width: `${(item.score / 5) * 100}%` }}></div>
                          </div>
                          <span style={styles.progressScore}>{item.score}/5</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--muted)' }}>
                    No reviews submitted. Be the first to leave a review!
                  </div>
                )}

                <div style={styles.reviewList}>
                  {listing.reviews.map((rev) => (
                    <div key={rev.id} style={styles.reviewItem}>
                      <div style={styles.reviewHead}>
                        <div>
                          <h4 style={styles.reviewerName}>{rev.reviewerName}</h4>
                          <span style={styles.reviewDate}>{new Date(rev.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div style={styles.ratingRow}>
                          <Star size={12} fill="var(--rating-star)" color="var(--rating-star)" />
                          <span style={{ fontSize: '0.8125rem', fontWeight: '600' }}>{rev.rating}/5</span>
                        </div>
                      </div>
                      <h5 style={styles.reviewCommentTitle}>{rev.commentTitle}</h5>
                      <p style={styles.reviewCommentBody}>{rev.commentBody}</p>
                    </div>
                  ))}
                </div>

                {/* Review Submission Form Placeholder / Dynamic Actions */}
                <div style={styles.reviewFormCard}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>Write a Review</h3>
                  <form action="/api/facility/review" method="POST" style={styles.reviewForm}>
                    <input type="hidden" name="listingId" value={listing.id} />
                    <div style={styles.formRow}>
                      <div className="form-group" style={{ flex: 1 }}>
                        <label className="form-label">Name</label>
                        <input type="text" name="reviewerName" required className="form-input" placeholder="Your Name" />
                      </div>
                      <div className="form-group" style={{ flex: 1 }}>
                        <label className="form-label">Email</label>
                        <input type="email" name="reviewerEmail" required className="form-input" placeholder="Your Email" />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Title</label>
                      <input type="text" name="commentTitle" required className="form-input" placeholder="e.g. Excellent Community" />
                    </div>
                    
                    {/* Star Rating Grid (All 5-Star Selection Systems) */}
                    <div style={styles.ratingSlidersGrid}>
                      {[
                        { name: 'rating', label: 'Overall Rating *' },
                        { name: 'cleanlinessRating', label: 'Cleanliness *' },
                        { name: 'accuracyRating', label: 'Accuracy *' },
                        { name: 'communicationRating', label: 'Communication *' },
                        { name: 'locationRating', label: 'Location *' },
                        { name: 'valueRating', label: 'Value *' }
                      ].map((item) => (
                        <div key={item.name} style={styles.overallRatingContainer}>
                          <label className="form-label" style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>
                            {item.label}
                          </label>
                          <div className="star-rating-input">
                            <input type="radio" id={`${item.name}-5`} name={item.name} value="5" defaultChecked />
                            <label htmlFor={`${item.name}-5`} title="5 stars">★</label>
                            <input type="radio" id={`${item.name}-4`} name={item.name} value="4" />
                            <label htmlFor={`${item.name}-4`} title="4 stars">★</label>
                            <input type="radio" id={`${item.name}-3`} name={item.name} value="3" />
                            <label htmlFor={`${item.name}-3`} title="3 stars">★</label>
                            <input type="radio" id={`${item.name}-2`} name={item.name} value="2" />
                            <label htmlFor={`${item.name}-2`} title="2 stars">★</label>
                            <input type="radio" id={`${item.name}-1`} name={item.name} value="1" />
                            <label htmlFor={`${item.name}-1`} title="1 star">★</label>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="form-group" style={{ marginTop: '1rem' }}>
                      <label className="form-label">Review Content</label>
                      <textarea name="commentBody" required className="form-input" rows="4" placeholder="Share your experience..." style={{ fontFamily: 'inherit' }}></textarea>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                      Submit Review
                    </button>
                  </form>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column / Sidebar */}
          <aside style={styles.sidebarColumn}>
            
            {/* Embedded Google Maps (Cached coords) */}
            <div style={styles.sidebarCard}>
              <h3 style={styles.sidebarTitle}>Location Map</h3>
              <div style={styles.mapContainer}>
                <iframe
                  title="Google Maps"
                  src={`https://maps.google.com/maps?q=${listing.latitude},${listing.longitude}&z=15&output=embed`}
                  style={styles.mapIframe}
                  allowFullScreen=""
                  loading="lazy"
                ></iframe>
              </div>
            </div>

            {/* Verified Contacts & Direct Inquiry */}
            <div style={styles.sidebarCard}>
              <h3 style={styles.sidebarTitle}>Contact Verification</h3>
              <div style={styles.contactDetails}>
                <div style={styles.contactItem}>
                  <Phone size={16} />
                  <span>{listing.contactPhone || '+91 99999 99999'}</span>
                </div>
                <div style={styles.contactItem}>
                  <Mail size={16} />
                  <span>{listing.contactEmail || 'contact@goatsenior.com'}</span>
                </div>
                {listing.websiteUrl && (
                  <div style={styles.contactItem}>
                    <Globe size={16} />
                    <a href={listing.websiteUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontWeight: '500' }}>
                      Visit Website
                    </a>
                  </div>
                )}
              </div>
              
              <div style={styles.inquiryWrapper}>
                <h4 style={styles.inquiryTitle}>Direct Inquiry</h4>
                <form action={`/api/facility/inquiry`} method="POST" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <input type="hidden" name="listingId" value={listing.id} />
                  <input type="text" name="name" required className="form-input" placeholder="Your Name" style={{ fontSize: '0.8125rem', padding: '0.5rem 0.75rem' }} />
                  <input type="email" name="email" required className="form-input" placeholder="Your Email" style={{ fontSize: '0.8125rem', padding: '0.5rem 0.75rem' }} />
                  <input type="tel" name="phone" required className="form-input" placeholder="Your Phone" style={{ fontSize: '0.8125rem', padding: '0.5rem 0.75rem' }} />
                  <textarea name="note" required className="form-input" rows="3" placeholder="Message..." style={{ fontSize: '0.8125rem', padding: '0.5rem 0.75rem', fontFamily: 'inherit' }}></textarea>
                  <button type="submit" className="btn btn-primary" style={{ fontSize: '0.8125rem', padding: '0.5rem' }}>
                    Send Enquiry
                  </button>
                </form>
              </div>
            </div>

            {/* Sidebar Advertisement Block */}
            <div className="ad-banner ad-sidebar">
              <span>Google Sidebar Ad</span>
            </div>

          </aside>

        </div>
      </main>

      <Footer />
    </div>
  );
}

const styles = {
  page: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
  },
  main: {
    paddingBottom: '5rem',
  },
  headerSection: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1.5rem',
  },
  headerLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  title: {
    fontSize: '2rem',
    fontWeight: '700',
    letterSpacing: '-0.025em',
  },
  subHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  ratingRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  stars: {
    display: 'flex',
    gap: '0.125rem',
  },
  ratingText: {
    fontSize: '0.875rem',
    fontWeight: '500',
    color: 'var(--foreground)',
  },
  dot: {
    color: 'var(--muted)',
  },
  addressRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.375rem',
    fontSize: '0.875rem',
    color: 'var(--muted)',
  },
  gallerySection: {
    marginBottom: '2.5rem',
  },
  masonryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gridTemplateRows: '200px 200px',
    gap: '0.75rem',
    gridTemplateAreas: `
      "img1 img1 img2 img3"
      "img1 img1 img4 img4"
    `,
  },
  galleryImageContainer: {
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    backgroundColor: 'var(--muted-background)',
    boxShadow: 'var(--shadow-sm)',
  },
  galleryImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  noImages: {
    backgroundColor: 'var(--muted-background)',
    borderRadius: 'var(--radius-lg)',
    height: '250px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--muted)',
    border: '1px dashed var(--border)',
  },
  detailsLayout: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '2.5rem',
  },
  infoColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  sectionCard: {
    backgroundColor: 'var(--card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '2rem',
    boxShadow: 'var(--shadow-sm)',
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: '600',
    marginBottom: '1.25rem',
    borderBottom: '1px solid var(--border)',
    paddingBottom: '0.5rem',
  },
  descriptionParagraph: {
    fontSize: '0.9375rem',
    color: 'var(--foreground)',
    lineHeight: '1.6',
  },
  attributesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '1rem',
  },
  attributeItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.625rem',
  },
  iconBullet: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '1.5rem',
    height: '1.5rem',
    borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--primary-light)',
    color: 'var(--primary)',
    flexShrink: 0,
  },
  attributeLabel: {
    fontSize: '0.875rem',
    fontWeight: '500',
    color: 'var(--foreground)',
  },
  attributeSub: {
    display: 'block',
    fontSize: '0.75rem',
    color: 'var(--muted)',
  },
  roomsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  roomCard: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: '1rem',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '1rem',
    backgroundColor: 'var(--muted-background)',
  },
  roomLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  roomImage: {
    width: '100px',
    height: '75px',
    borderRadius: 'var(--radius-sm)',
    objectFit: 'cover',
    flexShrink: 0,
  },
  roomSpecs: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  roomTitle: {
    fontSize: '1rem',
    fontWeight: '600',
  },
  roomDetail: {
    fontSize: '0.8125rem',
    color: 'var(--muted)',
  },
  availabilityDate: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    fontSize: '0.75rem',
    color: 'var(--info)',
    fontWeight: '500',
  },
  roomRight: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  roomPrice: {
    textAlign: 'left',
  },
  priceVal: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: 'var(--primary)',
  },
  reviewsWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  reviewsRatingGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '2rem',
    backgroundColor: 'var(--muted-background)',
    borderRadius: 'var(--radius-md)',
    padding: '1.5rem',
  },
  reviewsAvgSummary: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    borderRight: 'none',
    paddingRight: 0,
  },
  reviewsProgress: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  progressRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    fontSize: '0.8125rem',
  },
  progressLabel: {
    width: '100px',
    fontWeight: '500',
  },
  progressBarWrapper: {
    flex: 1,
    height: '6px',
    backgroundColor: 'var(--border)',
    borderRadius: 'var(--radius-full)',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: 'var(--primary)',
    borderRadius: 'var(--radius-full)',
  },
  progressScore: {
    width: '35px',
    textAlign: 'right',
    fontWeight: '600',
  },
  reviewList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  reviewItem: {
    borderBottom: '1px solid var(--border)',
    paddingBottom: '1.25rem',
  },
  reviewHead: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem',
  },
  reviewerName: {
    fontSize: '0.9375rem',
    fontWeight: '600',
  },
  reviewDate: {
    fontSize: '0.75rem',
    color: 'var(--muted)',
  },
  reviewCommentTitle: {
    fontSize: '0.875rem',
    fontWeight: '600',
    marginBottom: '0.375rem',
  },
  reviewCommentBody: {
    fontSize: '0.875rem',
    color: 'var(--muted)',
    lineHeight: '1.5',
  },
  reviewFormCard: {
    borderTop: '1px solid var(--border)',
    paddingTop: '2rem',
  },
  reviewForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  formRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  overallRatingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginBottom: '1.25rem',
  },
  ratingSlidersGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '0.75rem',
  },
  ratingSliderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '1rem',
  },
  sidebarColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  sidebarCard: {
    backgroundColor: 'var(--card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '1.5rem',
    boxShadow: 'var(--shadow-sm)',
  },
  sidebarTitle: {
    fontSize: '1rem',
    fontWeight: '600',
    marginBottom: '1rem',
    borderBottom: '1px solid var(--border)',
    paddingBottom: '0.5rem',
  },
  mapContainer: {
    height: '250px',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    border: '1px solid var(--border)',
  },
  mapIframe: {
    width: '100%',
    height: '100%',
    border: 0,
  },
  contactDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    marginBottom: '1.5rem',
  },
  contactItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.875rem',
  },
  inquiryWrapper: {
    borderTop: '1px solid var(--border)',
    paddingTop: '1.25rem',
  },
  inquiryTitle: {
    fontSize: '0.875rem',
    fontWeight: '600',
    marginBottom: '0.75rem',
  },
};

// Expose flex columns and grid responsive layout updates on mount
if (typeof window !== 'undefined') {
  const adjustLayout = () => {
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    const isLarge = window.matchMedia('(min-width: 1024px)').matches;

    const layout = document.querySelector('main > div');
    const formRow = document.querySelector('form > div:first-child');
    const sliders = document.querySelector('form > div:nth-child(4)');
    const avgCard = document.querySelector('#reviews > div > div');
    const roomCards = document.querySelectorAll('main article')?.parentNode;

    if (layout) {
      layout.style.gridTemplateColumns = isLarge ? '2.5fr 1fr' : '1fr';
    }
    if (formRow) {
      formRow.style.flexDirection = isDesktop ? 'row' : 'column';
    }
    if (sliders) {
      sliders.style.gridTemplateColumns = isDesktop ? '1fr 1fr' : '1fr';
    }
    if (avgCard) {
      avgCard.style.gridTemplateColumns = isDesktop ? '1fr 2fr' : '1fr';
      const summary = avgCard.querySelector('div');
      if (summary) {
        summary.style.borderRight = isDesktop ? '1px solid var(--border)' : 'none';
        summary.style.paddingRight = isDesktop ? '1.5rem' : '0';
      }
    }
    roomCards?.forEach(card => {
      const left = card.querySelector('div:first-child');
      if (left) left.style.flexDirection = isDesktop ? 'row' : 'column';
      card.style.flexDirection = isDesktop ? 'row' : 'column';
      card.style.alignItems = isDesktop ? 'center' : 'stretch';
    });
  };
  window.addEventListener('resize', adjustLayout);
  setTimeout(adjustLayout, 100);
}
