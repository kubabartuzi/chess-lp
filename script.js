// Inicjalizacja lokalnej warstwy danych (nie wysyła jeszcze nic do Google ani Meta)
window.dataLayer = window.dataLayer || [];

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('lead-form');
  const emailInput = document.getElementById('email');
  const eloSelect = document.getElementById('elo');
  const submitBtn = document.getElementById('submit-btn');
  const formMessage = document.getElementById('form-message');
  const ctaButtons = document.querySelectorAll('[data-cta-location]');

  // Flagi pilnujące, by zdarzenia jednorazowe nie dublowały się w jednym wyświetleniu strony
  let formStarted = false;
  let leadSuccessSent = false;

  // 1. Sygnał cta_click – raz na każde rzeczywiste kliknięcie przycisku CTA
  ctaButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const location = button.getAttribute('data-cta-location');
      window.dataLayer.push({
        event: 'cta_click',
        cta_location: location
      });
    });
  });

  // 2. Sygnał form_start – tylko przy pierwszej zmianie wartości pola formularza
  const handleFormStart = () => {
    if (!formStarted) {
      formStarted = true;
      window.dataLayer.push({
        event: 'form_start',
        form_id: form.id
      });
    }
  };

  emailInput.addEventListener('input', handleFormStart);
  eloSelect.addEventListener('change', handleFormStart);

  // 3. Obsługa wysyłki formularza demonstracyjnego
  form.addEventListener('submit', (event) => {
    // Blokada domyślnego wysłania na serwer i dopisywania pól do adresu URL
    event.preventDefault();

    // Zabezpieczenie przed powtórnym sukcesem po pierwszym poprawnym wysłaniu
    if (leadSuccessSent) {
      return;
    }

    const emailValue = emailInput.value.trim();
    const eloValue = eloSelect.value;

    // --- MIEJSCE WALIDACJI ---
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailValue || !emailPattern.test(emailValue)) {
      formMessage.textContent = 'Podaj poprawny adres e-mail (np. jan@example.com).';
      formMessage.className = 'form-message error';
      emailInput.focus();
      return;
    }

    if (!eloValue) {
      formMessage.textContent = 'Wybierz swój przedział ELO z listy.';
      formMessage.className = 'form-message error';
      eloSelect.focus();
      return;
    }
    // --- KONIEC WALIDACJI ---

    // --- MIEJSCE POTWIERDZONEGO SUKCESU I WYSŁANIA SYGNAŁU ---
    leadSuccessSent = true;
    submitBtn.disabled = true;

    formMessage.textContent = 'Demonstracja zakończona — dane nie zostały wysłane.';
    formMessage.className = 'form-message success';

    // Wysłanie sygnału do dataLayer (bez wartości pól z formularza!)
    window.dataLayer.push({
      event: 'lead_success',
      form_id: form.id
    });
  });
});

// ---------------------------------------------------------------
// Ustawienia prywatności (Cookiebot ładowany przez GTM)
// ---------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  const privacyBtn = document.getElementById('privacy-settings-btn');

  // Przycisk ponownie otwiera okno zgód
  if (privacyBtn) {
    privacyBtn.addEventListener('click', () => {
      if (window.Cookiebot && typeof window.Cookiebot.renew === 'function') {
        window.Cookiebot.renew();
      }
    });
  }

  // Poprzedni stan zgód (null = jeszcze nie znamy)
  let previousConsent = null;

  // Po zapisaniu decyzji porównujemy stan poprzedni z nowym.
  // Strona przeładowuje się tylko wtedy, gdy COFNIĘTO wcześniej udzieloną kategorię.
  window.addEventListener('CookiebotOnConsentReady', () => {
    const c = window.Cookiebot && window.Cookiebot.consent;
    if (!c) return;

    const current = {
      preferences: !!c.preferences,
      statistics: !!c.statistics,
      marketing: !!c.marketing
    };

    const revoked = previousConsent !== null && (
      (previousConsent.preferences && !current.preferences) ||
      (previousConsent.statistics && !current.statistics) ||
      (previousConsent.marketing && !current.marketing)
    );

    previousConsent = current;

    if (revoked) {
      window.location.reload();
    }
  });
});
