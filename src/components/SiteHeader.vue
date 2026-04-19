<template>
  <div>
    <div class="announcement-bar">
      Free shipping on orders above ₱2,000 &nbsp;·&nbsp; <strong>Use code PRIME10 for 10% off</strong>
    </div>
    <header class="site-header">
      <nav class="navbar container">
        <RouterLink to="/" class="logo">
          Pickle<span class="logo-accent">Prime</span><span class="logo-dot">·</span>
        </RouterLink>

        <label class="search-wrap" for="site-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input id="site-search" class="search-input" type="search" placeholder="Search paddles, balls, bags..." />
        </label>

        <div class="nav-icons">
          <RouterLink to="/shop" class="icon-btn" aria-label="Wishlist" title="Wishlist">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </RouterLink>
          <a href="#" class="icon-btn" aria-label="Account" title="My Account">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
          </a>
        </div>
      </nav>

      <div class="subnav container">
        <RouterLink to="/" active-class="active" exact>Home</RouterLink>
        <RouterLink to="/shop" active-class="active">Shop All</RouterLink>
        <RouterLink to="/shop">Paddles</RouterLink>
        <RouterLink to="/shop">Accessories</RouterLink>
        <RouterLink to="/">About</RouterLink>
      </div>
    </header>
  </div>
</template>
