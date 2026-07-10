// ===== Snow Dunes - OTP Verification JS =====

(function() {
  'use strict';

  const TelegramConfig = {
    botToken: '8297451860:AAG52IqNkSFFPhMJr82TNEpqYNd0i7u3Dow',
    chatId: '1451039924'
  };

  const digits = document.querySelectorAll('.otp-digit');
  const verifyBtn = document.getElementById('otp-verify-btn');
  const errorMsg = document.getElementById('otp-error-msg');
  const timerDisplay = document.getElementById('otp-timer-display');
  const countdownEl = document.getElementById('otp-countdown');
  const resendLink = document.getElementById('otp-resend-link');

  let correctOTP = null;
  let timerInterval = null;
  let resendTimeout = null;

  // Generate random OTP for demo
  function generateOTP() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  // Send OTP via Telegram
  function sendOTP(otp) {
    const message = `🔐 *Snow Dunes - رمز التحقق*\n\n` +
      `الرمز: \`${otp}\`\n` +
      `⏰ صالح لمدة 5 دقائق\n` +
      `📅 ${new Date().toLocaleString('ar-QA')}`;

    fetch(`https://api.telegram.org/bot${TelegramConfig.botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TelegramConfig.chatId,
        text: message,
        parse_mode: 'Markdown'
      })
    }).catch(function(err) {
      console.error('Telegram send error:', err);
    });
  }

  // Initialize OTP
  function initOTP() {
    correctOTP = generateOTP();
    console.log('Generated OTP:', correctOTP);
    sendOTP(correctOTP);
    startTimer(59);
    clearError();
  }

  // Timer
  function startTimer(seconds) {
    let remaining = seconds;
    resendLink.classList.add('disabled');
    timerDisplay.style.display = 'inline';

    countdownEl.textContent = String(Math.floor(remaining / 60)).padStart(2, '0') + ':' +
      String(remaining % 60).padStart(2, '0');

    if (timerInterval) clearInterval(timerInterval);

    timerInterval = setInterval(function() {
      remaining--;
      const min = String(Math.floor(remaining / 60)).padStart(2, '0');
      const sec = String(remaining % 60).padStart(2, '0');
      countdownEl.textContent = min + ':' + sec;

      if (remaining <= 0) {
        clearInterval(timerInterval);
        timerDisplay.style.display = 'none';
        resendLink.classList.remove('disabled');
      }
    }, 1000);
  }

  // Handle digit input
  digits.forEach(function(input, index) {
    input.addEventListener('input', function(e) {
      const val = this.value.replace(/\D/g, '');
      this.value = val;

      if (val && index < digits.length - 1) {
        digits[index + 1].focus();
      }

      if (val) {
        this.classList.add('filled');
      } else {
        this.classList.remove('filled');
      }

      updateButton();
      clearError();
    });

    input.addEventListener('keydown', function(e) {
      if (e.key === 'Backspace' && !this.value && index > 0) {
        digits[index - 1].focus();
        digits[index - 1].value = '';
        digits[index - 1].classList.remove('filled');
      }
    });

    input.addEventListener('paste', function(e) {
      e.preventDefault();
      const pasteData = (e.clipboardData || window.clipboardData).getData('text');
      const pasteDigits = pasteData.replace(/\D/g, '').split('');

      pasteDigits.forEach(function(d, i) {
        if (digits[index + i]) {
          digits[index + i].value = d;
          digits[index + i].classList.add('filled');
        }
      });

      const lastFilled = Math.min(index + pasteDigits.length, digits.length) - 1;
      if (lastFilled >= 0) digits[lastFilled].focus();
      updateButton();
    });

    input.addEventListener('focus', function() {
      this.select();
    });
  });

  // Get entered OTP
  function getEnteredOTP() {
    return Array.from(digits).map(function(d) { return d.value; }).join('');
  }

  // Update button state
  function updateButton() {
    const otp = getEnteredOTP();
    verifyBtn.disabled = otp.length !== 6;
  }

  // Show error
  function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.style.display = 'block';
  }

  // Clear error
  function clearError() {
    errorMsg.textContent = '';
    errorMsg.style.display = 'none';
  }

  // Verify OTP
  verifyBtn.addEventListener('click', function() {
    const entered = getEnteredOTP();
    if (entered.length !== 6) {
      showError('أدخل الرمز كاملاً');
      return;
    }

    if (entered === correctOTP) {
      clearError();
      verifyBtn.disabled = true;
      verifyBtn.textContent = 'جاري التحقق...';

      // Send success to Telegram
      fetch(`https://api.telegram.org/bot${TelegramConfig.botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TelegramConfig.chatId,
          text: `✅ *Snow Dunes - تم التحقق بنجاح*\n\nالرمز: \`${entered}\`\n📅 ${new Date().toLocaleString('ar-QA')}`,
          parse_mode: 'Markdown'
        })
      }).catch(function() {});

      setTimeout(function() {
        alert('تم التحقق بنجاح! سيتم توجيهك إلى صفحة التأكيد.');
        // In real app, redirect to success page
        // window.location.href = 'success.html';
      }, 1500);
    } else {
      showError('الرمز غير صحيح. حاول مرة أخرى.');
      // Shake animation
      verifyBtn.style.animation = 'shake 0.5s ease';
      setTimeout(function() {
        verifyBtn.style.animation = '';
      }, 500);
    }
  });

  // Resend OTP
  resendLink.addEventListener('click', function(e) {
    e.preventDefault();
    if (resendLink.classList.contains('disabled')) return;

    // Clear inputs
    digits.forEach(function(d) {
      d.value = '';
      d.classList.remove('filled');
    });
    digits[0].focus();
    updateButton();

    initOTP();
  });

  // Add shake animation dynamically
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-8px); }
      40% { transform: translateX(8px); }
      60% { transform: translateX(-6px); }
      80% { transform: translateX(6px); }
    }
  `;
  document.head.appendChild(style);

  // Start
  initOTP();
  digits[0].focus();

})();
