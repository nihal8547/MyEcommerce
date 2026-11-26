<script setup lang="ts">
const { config, money } = useShop()
const { public: cfg } = useRuntimeConfig()
const email = ref('')
const subscribed = ref(false)

function subscribe() {
  if (email.value.trim()) {
    subscribed.value = true
    setTimeout(() => {
      email.value = ''
      subscribed.value = false
    }, 4000)
  }
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer class="app-footer">
    <!-- 1. Upper Perks & Trust Banner -->
    <div class="footer-perks">
      <div class="container footer-perks-grid">
        <div class="footer-perk">
          <div class="f-perk-icon">🛡️</div>
          <div>
            <h5>100% Child-Safe Toys</h5>
            <p>Non-toxic & certified to European CE & GCC standards</p>
          </div>
        </div>
        <div class="footer-perk">
          <div class="f-perk-icon">⚡</div>
          <div>
            <h5>Express Qatar Delivery</h5>
            <p>Free on orders over {{ money(config.freeShippingOver || 200) }}</p>
          </div>
        </div>
        <div class="footer-perk">
          <div class="f-perk-icon">💵</div>
          <div>
            <h5>Cash & Card on Delivery</h5>
            <p>Inspect toys first and pay at your doorstep</p>
          </div>
        </div>
        <div class="footer-perk">
          <div class="f-perk-icon">🎁</div>
          <div>
            <h5>Free Gift Wrapping</h5>
            <p>Complimentary festive wrap & greeting notes</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 2. Main Footer Grid -->
    <div class="container footer-main">
      <div class="footer-cols">
        <!-- Col 1: Brand & Store Info -->
        <div class="f-col f-col-brand">
          <NuxtLink to="/" class="f-logo">🧸 {{ cfg.storeName }}</NuxtLink>
          <p class="f-desc">
            Qatar's premier wonderland for authentic toys, creative LEGO sets, RC vehicles, and Montessori wooden wonders that bring endless joy and screen-free imagination.
          </p>

          <div class="f-contact-info">
            <div class="f-contact-item">
              <span class="f-ci-icon">📍</span>
              <span>{{ config.storeAddress || 'Al Waab St, Doha, Qatar' }}</span>
            </div>
            <div class="f-contact-item">
              <span class="f-ci-icon">📞</span>
              <span>{{ config.supportPhone || '+974 4400 1234' }} (Hotline & WhatsApp)</span>
            </div>
            <div class="f-contact-item">
              <span class="f-ci-icon">✉️</span>
              <span>{{ config.supportEmail || 'support@toybox.qa' }}</span>
            </div>
          </div>

          <!-- Social Media -->
          <div class="f-socials">
            <a href="https://instagram.com" target="_blank" rel="noopener" aria-label="Instagram" class="f-social-btn">IG</a>
            <a href="https://tiktok.com" target="_blank" rel="noopener" aria-label="TikTok" class="f-social-btn">TT</a>
            <a href="https://youtube.com" target="_blank" rel="noopener" aria-label="YouTube" class="f-social-btn">YT</a>
            <a href="https://facebook.com" target="_blank" rel="noopener" aria-label="Facebook" class="f-social-btn">FB</a>
          </div>
        </div>

        <!-- Col 2: Toy Categories -->
        <div class="f-col">
          <h4>Toy Categories</h4>
          <ul>
            <li><NuxtLink to="/products?category=lego-building">LEGO & Construction</NuxtLink></li>
            <li><NuxtLink to="/products?category=remote-control-vehicles">Remote Control & Cars</NuxtLink></li>
            <li><NuxtLink to="/products?category=plush-soft-toys">Plushies & Stuffed Animals</NuxtLink></li>
            <li><NuxtLink to="/products?category=action-figures-heroes">Action Figures & Heroes</NuxtLink></li>
            <li><NuxtLink to="/products?category=montessori-wooden">Montessori Wooden Toys</NuxtLink></li>
            <li><NuxtLink to="/products?category=stem-learning">STEM & Robotics Kits</NuxtLink></li>
            <li><NuxtLink to="/products?category=board-games-puzzles">Family Board Games</NuxtLink></li>
          </ul>
        </div>

        <!-- Col 3: Customer Care -->
        <div class="f-col">
          <h4>Customer Care</h4>
          <ul>
            <li><NuxtLink to="/account">Track Delivery Status</NuxtLink></li>
            <li><NuxtLink to="/checkout">Qatar Delivery Rates</NuxtLink></li>
            <li><NuxtLink to="/products">Safety Standards & Testing</NuxtLink></li>
            <li><NuxtLink to="/account">My Account & Orders</NuxtLink></li>
            <li><NuxtLink to="/products">14-Day Returns & Exchanges</NuxtLink></li>
            <li><NuxtLink to="/cart">View Shopping Cart</NuxtLink></li>
          </ul>
        </div>

        <!-- Col 4: Shop By Age -->
        <div class="f-col">
          <h4>Shop by Age</h4>
          <ul>
            <li><NuxtLink to="/products?category=montessori-wooden">Babies & Toddlers (0–2 yrs)</NuxtLink></li>
            <li><NuxtLink to="/products?category=plush-soft-toys">Preschoolers (3–5 yrs)</NuxtLink></li>
            <li><NuxtLink to="/products?category=remote-control-vehicles">Early Explorers (6–8 yrs)</NuxtLink></li>
            <li><NuxtLink to="/products?category=lego-building">Big Kids & Teens (9+ yrs)</NuxtLink></li>
            <li><NuxtLink to="/products?sort=newest">New Toy Arrivals</NuxtLink></li>
            <li><NuxtLink to="/admin">Admin Portal</NuxtLink></li>
          </ul>
        </div>

        <!-- Col 5: Birthday Club & Privileges -->
        <div class="f-col f-col-newsletter">
          <h4>Birthday Club 🎂</h4>
          <p class="f-news-text">
            Join the ToyBox Club for birthday surprises, exclusive discount codes, and early access to holiday toy drops.
          </p>

          <form class="f-newsletter-form" @submit.prevent="subscribe">
            <div class="f-input-wrap">
              <input v-model="email" type="email" placeholder="Parent's email address…" required />
              <button type="submit" class="f-submit-btn" :disabled="subscribed">
                {{ subscribed ? '✓ Joined' : 'Join' }}
              </button>
            </div>
            <p v-if="subscribed" class="f-sub-success">Welcome to the ToyBox family! Check your inbox soon.</p>
          </form>

          <div class="f-locale-box">
            <span class="f-flag">🇶🇦</span>
            <div>
              <strong>Qatar (QAR) · Fast Delivery</strong>
              <div class="f-timing">Doha Dispatch Center: Open Daily 9 AM – 10 PM</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 3. Bottom Legal & Payment Row -->
    <div class="footer-bottom-bar">
      <div class="container footer-bottom-inner">
        <div class="f-copyright">
          © {{ new Date().getFullYear() }} {{ cfg.storeName }} Qatar Ltd. All toys meet GCC & CE safety regulations.
        </div>

        <div class="f-legal-links">
          <NuxtLink to="/">Child Safety Policy</NuxtLink>
          <span class="dot"></span>
          <NuxtLink to="/">Privacy Notice</NuxtLink>
          <span class="dot"></span>
          <NuxtLink to="/">Terms of Service</NuxtLink>
          <span class="dot"></span>
          <NuxtLink to="/">Delivery & Returns</NuxtLink>
        </div>

        <div class="f-payment-badges">
          <span class="f-pay-tag">💵 Cash on Delivery</span>
          <span class="f-pay-tag">💳 POS Card on Arrival</span>
          <span class="f-pay-tag">🛡️ Verified Safe Checkout</span>
        </div>

        <button class="f-back-top" @click="scrollToTop" title="Back to top">
          Back to top ↑
        </button>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  background: #0f172a;
  color: #94a3b8;
  margin-top: 80px;
  border-top: 1px solid #1e293b;
  font-size: 0.9rem;
}

/* 1. Perks Strip */
.footer-perks {
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  padding: 22px 0;
  background: #111c34;
}
.footer-perks-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}
.footer-perk {
  display: flex;
  align-items: center;
  gap: 12px;
}
.f-perk-icon {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.05rem;
  color: #fff;
  flex-shrink: 0;
}
.footer-perk h5 {
  color: #fff;
  font-size: 0.86rem;
  font-weight: 700;
  letter-spacing: 0.01em;
  margin-bottom: 2px;
}
.footer-perk p {
  color: #94a3b8;
  font-size: 0.76rem;
  line-height: 1.35;
}

/* 2. Main Footer Grid */
.footer-main {
  padding: 40px 20px;
}
.footer-cols {
  display: grid;
  grid-template-columns: 2fr 1.1fr 1.1fr 1.1fr 1.8fr;
  gap: 28px;
}
.f-col h4 {
  color: #fff;
  font-size: 0.84rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-weight: 700;
  margin-bottom: 20px;
}
.f-col ul {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 11px;
}
.f-col ul a {
  color: #94a3b8;
  font-size: 0.88rem;
  transition: var(--transition);
}
.f-col ul a:hover {
  color: #38bdf8;
  padding-left: 4px;
}

.f-col-brand .f-logo {
  display: inline-block;
  color: #fff;
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin-bottom: 10px;
}
.f-col-brand .f-desc {
  font-size: 0.88rem;
  line-height: 1.65;
  color: #94a3b8;
  max-width: 320px;
  margin-bottom: 20px;
}

.f-contact-info {
  display: flex;
  flex-direction: column;
  gap: 9px;
  font-size: 0.82rem;
  color: #cbd5e1;
  margin-bottom: 22px;
}
.f-contact-item {
  display: flex;
  align-items: center;
  gap: 10px;
}
.f-ci-icon {
  font-size: 0.95rem;
}

.f-socials {
  display: flex;
  gap: 10px;
}
.f-social-btn {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #f1f5f9;
  font-size: 0.72rem;
  font-weight: 700;
  transition: var(--transition);
}
.f-social-btn:hover {
  background: #38bdf8;
  color: #0f172a;
  transform: translateY(-2px);
}

/* Newsletter */
.f-news-text {
  font-size: 0.85rem;
  line-height: 1.6;
  color: #94a3b8;
  margin-bottom: 16px;
}
.f-newsletter-form {
  margin-bottom: 20px;
}
.f-input-wrap {
  display: flex;
  background: #1e293b;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: var(--radius-full);
  padding: 4px;
  transition: var(--transition);
}
.f-input-wrap:focus-within {
  border-color: #38bdf8;
  box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.2);
}
.f-input-wrap input {
  background: transparent;
  border: none;
  padding: 8px 16px;
  color: #fff;
  font-size: 0.85rem;
  flex: 1;
  outline: none;
  box-shadow: none !important;
}
.f-input-wrap input::placeholder {
  color: #64748b;
}
.f-submit-btn {
  background: #38bdf8;
  color: #0f172a;
  border: none;
  border-radius: var(--radius-full);
  padding: 8px 18px;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: var(--transition);
  flex-shrink: 0;
}
.f-submit-btn:hover {
  background: #7dd3fc;
}
.f-sub-success {
  color: #4ade80;
  font-size: 0.8rem;
  margin-top: 8px;
  font-weight: 600;
}

.f-locale-box {
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-sm);
  padding: 12px 14px;
  font-size: 0.82rem;
  color: #e2e8f0;
}
.f-flag {
  font-size: 1.4rem;
}
.f-timing {
  font-size: 0.74rem;
  color: #94a3b8;
  margin-top: 2px;
}

/* 3. Bottom Legal Row */
.footer-bottom-bar {
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  padding: 24px 0;
  font-size: 0.8rem;
  color: #64748b;
}
.footer-bottom-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}
.f-legal-links {
  display: flex;
  align-items: center;
  gap: 12px;
}
.f-legal-links a {
  color: #94a3b8;
}
.f-legal-links a:hover {
  color: #fff;
}
.f-legal-links .dot {
  width: 3px;
  height: 3px;
  background: #475569;
  border-radius: 50%;
}

.f-payment-badges {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.f-pay-tag {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 0.72rem;
  color: #e2e8f0;
  font-weight: 600;
}

.f-back-top {
  background: none;
  border: none;
  color: #94a3b8;
  font-size: 0.8rem;
  cursor: pointer;
  font-weight: 600;
  transition: var(--transition);
}
.f-back-top:hover {
  color: #fff;
}

@media (max-width: 1080px) {
  .footer-cols {
    grid-template-columns: repeat(3, 1fr);
    gap: 36px;
  }
  .f-col-brand, .f-col-newsletter {
    grid-column: span 3;
  }
  .footer-perks-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 640px) {
  .footer-cols {
    grid-template-columns: 1fr;
    gap: 32px;
  }
  .f-col-brand, .f-col-newsletter {
    grid-column: span 1;
  }
  .footer-perks-grid {
    grid-template-columns: 1fr;
  }
  .footer-bottom-inner {
    flex-direction: column;
    text-align: center;
    gap: 16px;
  }
  .f-legal-links {
    flex-wrap: wrap;
    justify-content: center;
  }
  .f-payment-badges {
    justify-content: center;
  }
}
</style>
