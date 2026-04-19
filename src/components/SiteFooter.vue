<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-top">
        <div>
          <RouterLink to="/" class="footer-logo">Pickle<em>Prime</em><span style="color:#f4c857">·</span></RouterLink>
          <p class="footer-tagline">Premium pickleball gear curated for players who take their game seriously — from first rallies to tournament courts.</p>
          <div class="footer-socials">
            <a href="#" class="footer-social" aria-label="Facebook">f</a>
            <a href="#" class="footer-social" aria-label="Instagram">ig</a>
            <a href="#" class="footer-social" aria-label="TikTok">tt</a>
            <a href="#" class="footer-social" aria-label="YouTube">yt</a>
          </div>
        </div>

        <div class="footer-col">
          <h4>Shop</h4>
          <RouterLink to="/shop">All Products</RouterLink>
          <RouterLink to="/shop">Paddles</RouterLink>
          <RouterLink to="/shop">Eye Protectors</RouterLink>
          <RouterLink to="/shop">Balls & Accessories</RouterLink>
          <RouterLink to="/shop">Bags</RouterLink>
        </div>

        <div class="footer-col">
          <h4>Company</h4>
          <a href="#">About Us</a>
          <a href="#">Blog</a>
          <a href="#">Careers</a>
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
        </div>

        <div class="footer-col">
          <h4>Support</h4>
          <a href="#">Help Center</a>
          <a href="#">Shipping Info</a>
          <a href="#">Returns & Exchanges</a>
          <a href="#">Size & Fit Guide</a>
          <a href="#">Contact Us</a>
        </div>
      </div>

      <div class="footer-bottom">
        <p>© {{ new Date().getFullYear() }} PicklePrime. All rights reserved.</p>
        <div class="footer-payments">
          <span class="payment-badge">GCash</span>
          <span class="payment-badge">Maya</span>
          <span class="payment-badge">Visa</span>
          <span class="payment-badge">Mastercard</span>
          <span class="payment-badge">COD</span>
        </div>
      </div>
    </div>
  </footer>
</template>
